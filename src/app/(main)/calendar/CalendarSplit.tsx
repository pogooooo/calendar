"use client";

import { useEffect, useSyncExternalStore, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useT } from "@/i18n/useT";
import useIsMobile from "@/hooks/useIsMobile";
import type { CalendarLayoutProps } from "./CalendarLayout.types";
import { Split, Divider } from "./CalendarSplit.styles";

const DEFAULT = 65;

function readShare(key: string) {
    try {
      const raw = localStorage.getItem(key);
      const saved = raw === null
        ? (localStorage.getItem("cronos-day-collapsed") === "1" ? 100 : DEFAULT)
        : Number(raw);
      return Number.isFinite(saved) ? Math.min(100, Math.max(0, saved)) : DEFAULT;
    } catch { return DEFAULT; }
}

function watchShare(refresh: () => void) {
    window.addEventListener("storage", refresh);
    window.addEventListener("cronos:calendar-resize", refresh);
    return () => {
        window.removeEventListener("storage", refresh);
        window.removeEventListener("cronos:calendar-resize", refresh);
    };
}

export default function CalendarSplit({ month, day, dayFirst = false, stacked = false, stackAt = 1250 }: CalendarLayoutProps & { stackAt?: number; dayFirst?: boolean; stacked?: boolean }) {
    const narrow = useIsMobile(stackAt);
    const verticalStack = stacked || narrow;
    const t = useT().calendar;
    const monthId = useId();
    const key = "cronos-calendar-month-share-" + (verticalStack ? "stack" : "row");
    const savedShare = useSyncExternalStore(watchShare, () => readShare(key), () => DEFAULT);
    const [draft, setDraft] = useState<{key: string; value: number} | null>(null);
    const share = draft?.key === key ? draft.value : savedShare;
    const grid = useRef<HTMLDivElement>(null);
    const drag = useRef<{ id: number; offset: number; value: number } | null>(null);

    useEffect(() => {
        drag.current = null;
    }, [key]);

    function save(value: number) {
        try {
            localStorage.setItem(key, String(value));
            setDraft(null);
            // A local write has no storage event in the originating window.
            window.dispatchEvent(new Event("cronos:calendar-resize"));
        } catch { setDraft({ key, value }); }
    }

    function move(event: PointerEvent<HTMLDivElement>) {
        const current = drag.current;
        if (!current || current.id !== event.pointerId || !grid.current) return;
        const box = grid.current.getBoundingClientRect();
        const handle = event.currentTarget.getBoundingClientRect();
        const size = verticalStack ? box.height - handle.height : box.width - handle.width;
        if (size <= 0) return;
        const pos = verticalStack ? event.clientY - box.top : event.clientX - box.left;
        const first = Math.max(0, Math.min(100, Math.round((pos - current.offset) / size * 100)));
        current.value = dayFirst ? 100 - first : first;
        setDraft({ key, value: current.value });
    }

    const separator = <Divider role="separator" tabIndex={0} aria-orientation={verticalStack ? "horizontal" : "vertical"}
        aria-label={t.resizeCalendars} aria-controls={monthId} title={t.resizeCalendars}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={share}
        aria-valuetext={t.monthView + " " + share + "% · " + t.dayView + " " + (100-share) + "%"}
        onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            const box = event.currentTarget.getBoundingClientRect();
            const offset = verticalStack ? event.clientY - box.top : event.clientX - box.left;
            drag.current = { id: event.pointerId, offset, value: share };
            event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={move}
        onLostPointerCapture={() => {
            if (drag.current) save(drag.current.value);
            drag.current = null;
        }}
        onDoubleClick={() => save(DEFAULT)}
        onKeyDown={event => {
            const less = verticalStack ? "ArrowUp" : "ArrowLeft";
            const more = verticalStack ? "ArrowDown" : "ArrowRight";
            const step = dayFirst ? -5 : 5;
            const values: Record<string, number> = { [less]: share-step, [more]: share+step, Home: 0, End: 100 };
            if (!(event.key in values)) return;
            event.preventDefault();
            save(Math.min(100, Math.max(0, values[event.key])));
        }}
    />;
    const monthRegion = <div id={monthId} data-calendar-region="month" hidden={share === 0}>{month}</div>;
    const dayRegion = <div data-calendar-region="day" hidden={share === 100}>{day}</div>;
    const first = dayFirst ? 100-share : share;
    return <Split ref={grid} data-stack={verticalStack || undefined} data-day-first={dayFirst || undefined}
        style={{ "--first": first+"fr", "--last": (100-first)+"fr" } as CSSProperties}>
        {dayFirst ? dayRegion : monthRegion}
        {separator}
        {dayFirst ? monthRegion : dayRegion}
    </Split>;
}
