"use client";

import * as React from "react";
import { useT } from "@/i18n/useT";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useSwapMotion } from "@/hooks/useMotion";
import GemSelectionFrame from "@/components/calendar/parts/GemSelectionFrame";
import useThemeMotion from "@/hooks/useThemeMotion";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import TimeDial from "./TimeDial";
import { localDateKey, wallNow } from "@/lib/dateKey";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import * as CelestialS from "./celestial/CelestialDateTimePicker.styles";
import * as MapleS from "./maple/MapleDateTimePicker.styles";
import * as OceanS from './ocean/OceanDateTimePicker.styles';
import * as GemS from "./gem/GemDateTimePicker.styles";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const STYLES: ThemeImpls<typeof CelestialS> = { celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: GemS };

interface CelestialDateTimePickerProps {
    value: string;
    onChange: (value: string) => void;
    mode?: "datetime" | "date";
    range?: {
        start: string;
        end: string;
        edge: "start" | "end";
        onRangeChange: (start: string, end: string) => void;
        /** Moving the start past the end can move the whole event with its original duration. */
        onMoveStart?: (start: string) => void;
    };
    /** 좁은 자리(홈의 날짜 줄)에서는 해를 빼고 "9. 30 (수)" 로만 적는다 */
    short?: boolean;
    /** Separate calendar and clock controls for compact range editors. */
    splitControls?: boolean;
    displayLabel?: string;
    disabled?: boolean;
    showIcon?: boolean;
    ariaLabel?: string;
}


const pad = (n: number) => String(n).padStart(2, "0");

const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/* 값 글자는 고른 시간대의 시각이고(src/lib/localTime.ts), 고르개 안에서는 그 글자를 이 기기 Date 에 담아 칸·시각을 센다.
   비었을 때의 '지금'·오늘 표시도 고른 시간대로 — 예전엔 이 기기의 지금이라 시간대가 다르면 다른 날·시각이 섰다 */
function parseValue(value: string, mode: "datetime" | "date") {
    const d = value ? new Date(mode === "date" ? `${value.slice(0, 10)}T00:00` : value) : wallNow();
    return isNaN(d.getTime()) ? wallNow() : d;
}

function emit(date: Date, hour: number, minute: number, mode: "datetime" | "date") {
    const base = toKey(date);
    return mode === "date" ? base : `${base}T${pad(hour)}:${pad(minute)}`;
}

function buildGrid(view: Date) {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
    });
}

export default function DateTimePicker({ value, onChange, mode = "datetime", range, short = false, splitControls = false, showIcon = true, ariaLabel, displayLabel, disabled }: CelestialDateTimePickerProps) {
    const S = usePickTheme(STYLES);
    const gem = S === GemS;
    const motionLevel = useThemeMotion();
    const t = useT();
    const f = t.form;
    const WEEKDAYS = f.weekdays;
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const clockRef = React.useRef<HTMLButtonElement>(null);
    const popRef = React.useRef<HTMLDivElement>(null);
    const gridRef = React.useRef<HTMLDivElement>(null);
    const monthLabelRef = React.useRef<HTMLElement>(null);

    const [panel, setPanel] = React.useState<"date" | "time" | null>(null);
    const open = panel !== null;
    const anchor = panel === "time" ? clockRef : triggerRef;
    const [pos, setPos] = React.useState<{ top: number; left: number; up: boolean } | null>(null);

    const selected = parseValue(value, mode);
    const [view, setView] = React.useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
    const monthKey = view.getFullYear() * 12 + view.getMonth();
    useSwapMotion(monthKey, gridRef, { disabled: !open });
    useSwapMotion(monthKey, monthLabelRef, { size: 'line', disabled: !open });

    const hour = selected.getHours();
    const minute = selected.getMinutes();

    const [edge, setEdge] = React.useState<"start" | "end">(range?.edge ?? "start");
    const closeToTrigger = React.useCallback(() => {
        setPanel(null);
        anchor.current?.focus({ preventScroll: true });
    }, [anchor]);

    const togglePanel = (part: "date" | "time") => {
        if (panel === part) return setPanel(null);
        const rect = (part === "time" ? clockRef : triggerRef).current?.getBoundingClientRect();
        if (!rect) return;

        const left = Math.max(8, Math.min(rect.left, window.innerWidth - S.POP_WIDTH - 8));

        setView(new Date(selected.getFullYear(), selected.getMonth(), 1));
        setEdge(range?.edge ?? "start");
        setPos({ top: rect.bottom + 6, left, up: false });
        setPanel(part);
    };

    React.useLayoutEffect(() => {
        if (!open) return;
        const el = popRef.current;
        const rect = anchor.current?.getBoundingClientRect();
        if (!el || !rect) return;

        el.focus({ preventScroll: true });
        const h = el.offsetHeight;
        let top = rect.bottom + 6;
        let up = false;

        if (top + h > window.innerHeight - 8) {
            if (rect.top - h - 6 > 8) {
                top = rect.top - h - 6;
                up = true;
            } else {
                top = Math.max(8, window.innerHeight - h - 8);
            }
        }

        setPos(p => (p && p.top === top && p.up === up ? p : p ? { ...p, top, up } : p));
    }, [open, anchor]);

    React.useEffect(() => {
        if (!open) return;

        const onDown = (e: MouseEvent) => {
            const t = e.target as Node;
            if (popRef.current?.contains(t) || triggerRef.current?.contains(t) || clockRef.current?.contains(t)) return;
            setPanel(null);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopImmediatePropagation();
                e.stopPropagation();
                closeToTrigger();
            }
        };

        window.addEventListener("mousedown", onDown);
        window.addEventListener("keydown", onKey, true);
        return () => {
            window.removeEventListener("mousedown", onDown);
            window.removeEventListener("keydown", onKey, true);
        };
    }, [open, closeToTrigger]);

    const rangeStart = range ? parseValue(range.start, mode) : null;
    const rangeEnd = range ? parseValue(range.end, mode) : null;
    const startKey = rangeStart ? toKey(rangeStart) : "";
    const endKey = rangeEnd ? toKey(rangeEnd) : "";

    const pickDay = (d: Date, advance = true) => {
        if (!range) {
            onChange(emit(d, hour, minute, mode));
            if (advance && mode === "date") closeToTrigger();
            return;
        }

        // 고르는 쪽 끝의 시각을 지킨다. 예전엔 이 고르개의 시각을 붙여서, 시작 고르개에서 끝 날짜를 고르면 끝 시각이 시작 시각으로 바뀌었다
        const own = parseValue(edge === "start" ? range.start : range.end, mode);
        const picked = emit(d, own.getHours(), own.getMinutes(), mode);
        const otherRaw = edge === "start" ? range.end : range.start;
        const other = parseValue(otherRaw, mode);
        const inverted = edge === "start"
            ? toKey(d) > toKey(other)
            : toKey(d) < toKey(other);

        if (edge === "start") {
            if (range.onMoveStart && (inverted || (toKey(d) === endKey && picked > range.end))) {
                range.onMoveStart(picked);
            } else {
                range.onRangeChange(picked, inverted ? picked : range.end);
            }
            if (advance) setEdge("end");
        } else {
            const movedStart = emit(d, other.getHours(), other.getMinutes(), mode);
            const earlierStart = splitControls && movedStart < picked ? movedStart : picked;
            range.onRangeChange(inverted ? earlierStart : range.start, picked);
            if (advance) setEdge("start");
        }
    };

    const pickNow = () => {
        const now = wallNow();
        if (splitControls && panel === "date") {
            setView(new Date(now.getFullYear(), now.getMonth(), 1));
            pickDay(now);
            return;
        }
        now.setMinutes(Math.round(now.getMinutes() / 5) * 5, 0, 0);
        if (splitControls) {
            onChange(emit(selected, now.getHours(), now.getMinutes(), mode));
            return;
        }
        setView(new Date(now.getFullYear(), now.getMonth(), 1));
        onChange(emit(now, now.getHours(), now.getMinutes(), mode));
        if (mode === "date") closeToTrigger();
    };

    const shiftActive = (delta: number) => {
        const base = range ? parseValue(edge === "start" ? range.start : range.end, mode) : selected;
        const next = new Date(base);
        next.setDate(next.getDate() + delta);
        setView(new Date(next.getFullYear(), next.getMonth(), 1));

        pickDay(next, false);
    };

    const shiftRef = React.useRef(shiftActive);
    React.useLayoutEffect(() => { shiftRef.current = shiftActive; });

    React.useEffect(() => {
        const el = gridRef.current;
        if (panel !== "date" || !el) return;

        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            shiftRef.current(e.deltaY > 0 ? 1 : -1);
        };

        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [panel]);

    const onGridKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
        const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        // 시·분 칸에 적는 중의 ←·→ 는 글자 사이를 오가는 것이다 — 예전엔 여기까지 올라와 날짜가 하루씩 옮겨졌다
        const inField = (e.target as HTMLElement).tagName === "INPUT";
        if (panel === "date" && map[e.key] !== undefined && !inField) {
            e.preventDefault();
            e.currentTarget.focus({ preventScroll: true });
            shiftActive(map[e.key]);
        } else if (e.key === "Enter" && (e.target === e.currentTarget || inField)) {
            e.preventDefault();
            closeToTrigger();
        }
    };

    const grid = buildGrid(view);
    const todayKey = localDateKey(new Date());
    const selectedKey = toKey(selected);

    const label = (short ? "" : `${selected.getFullYear()}. `)
        + `${selected.getMonth() + 1}. ${selected.getDate()} (${WEEKDAYS[selected.getDay()]})`
        + (mode === "datetime" ? ` · ${pad(hour)}:${pad(minute)}` : "");

    const showTime = mode === "datetime" && (!splitControls || panel === "time");
    const dateLabel = selected.getFullYear() === Number(todayKey?.slice(0, 4))
        ? t.calendar.dayLabelShort(selected.getMonth() + 1, selected.getDate()) + " (" + WEEKDAYS[selected.getDay()] + ")"
        : selectedKey.replaceAll("-", ".");
    const timeLabel = `${pad(hour)}:${pad(minute)}`;
    const clockTitle = splitControls && range ? (range.edge === "start" ? t.todo.startTime : t.todo.endTime) : f.time;
    const weekdays = panel === "date" && <S.WeekHead>{WEEKDAYS.map(w => <span key={w}>{w}</span>)}</S.WeekHead>;

    return (
        <>
            <S.Trigger ref={triggerRef} data-lagoon-action={S === OceanS ? 'field' : undefined} type="button" disabled={disabled}
                $open={panel === "date"} aria-label={splitControls ? `${ariaLabel ?? ""} ${dateLabel}` : ariaLabel}
                aria-haspopup={splitControls ? "dialog" : undefined} aria-expanded={panel === "date"} onClick={() => togglePanel("date")}>
                {showIcon && S !== CelestialS && <CalendarDays size={14} aria-hidden="true" />}
                <span>{displayLabel ?? (splitControls ? dateLabel : label)}</span>
                {splitControls && <ChevronDown size={14} aria-hidden="true" />}
            </S.Trigger>
            {splitControls && mode === "datetime" && (
                <S.Trigger ref={clockRef} data-lagoon-action="field" data-clock-trigger type="button" disabled={disabled}
                    $open={panel === "time"} aria-label={`${clockTitle} ${timeLabel}`}
                    aria-haspopup="dialog" aria-expanded={panel === "time"} onClick={() => togglePanel("time")}>
                    <span>{timeLabel}</span><ChevronDown size={14} aria-hidden="true" />
                </S.Trigger>
            )}

            {typeof document !== "undefined" && createPortal(
                <AnimatePresence initial={false}>
                {open && pos && <S.Popover as={motion.div} role="dialog" aria-label={panel === "time" ? clockTitle : ariaLabel ?? label} key="date-picker" ref={popRef} $up={pos.up}
                    data-entry-panel={splitControls ? panel : undefined}
                    initial={gem && motionLevel !== 'off' ? { opacity: 1, y: motionLevel === 'full' ? (pos.up ? 4 : -4) : 0 } : false}
                    animate={gem ? { opacity: 1, y: 0, pointerEvents: 'auto' } : undefined}
                    exit={gem ? { opacity: 0, transition: { duration: motionLevel === 'off' ? 0 : .08 }, pointerEvents: 'none' } : undefined}
                    transition={{ duration: motionLevel === 'off' ? 0 : motionLevel === 'gentle' ? .12 : .2, ease: [.22, 1, .36, 1] }}
                    style={{ top: pos.top, left: pos.left, ...(gem ? { animation: 'none' } : {}) }} onKeyDown={onGridKey} tabIndex={-1}>
                    {panel === "date" && <>
                    <S.MonthNav>
                        <button type="button" data-lagoon-action="default" aria-label={t.calendar.prevMonth} onClick={() => setView(v => new Date(v.getFullYear(), v.getMonth() - 1, 1))}>
                            <ChevronLeft size={15} />
                        </button>
                        <strong ref={monthLabelRef}>{view.getFullYear()}. {view.getMonth() + 1}</strong>
                        <button type="button" data-lagoon-action="default" aria-label={t.calendar.nextMonth} onClick={() => setView(v => new Date(v.getFullYear(), v.getMonth() + 1, 1))}>
                            <ChevronRight size={15} />
                        </button>
                    </S.MonthNav>

                    {!splitControls && weekdays}

                    {range && (
                        <S.EdgeTabs role="group" aria-label={f.pickedEdge}>
                            <button type="button" data-on={edge === "start" ? "1" : "0"} onClick={() => setEdge("start")}>
                                {f.start} · {startKey.slice(5).replace("-", ".")}
                            </button>
                            <button type="button" data-on={edge === "end" ? "1" : "0"} onClick={() => setEdge("end")}>
                                {f.end} · {endKey.slice(5).replace("-", ".")}
                            </button>
                        </S.EdgeTabs>
                    )}

                    {splitControls && weekdays}
                    <S.Grid ref={gridRef}>
                        {grid.map((d, i) => {
                            const key = toKey(d);
                            const isStart = !!range && key === startKey;
                            const isEnd = !!range && key === endKey;
                            const between = !!range && startKey < endKey && key > startKey && key < endKey;
                            return (
                                <S.Day
                                    key={i}
                                    type="button"
                                    $out={d.getMonth() !== view.getMonth()}
                                    $today={key === todayKey}
                                    aria-current={key === todayKey ? "date" : undefined}
                                    aria-pressed={range ? (isStart || isEnd) : key === selectedKey}
                                    $selected={range ? (isStart || isEnd) : key === selectedKey}
                                    data-gem-static-frame={gem && range && (isStart || isEnd) ? "" : undefined}
                                    data-gem-frame-anchor={gem && !range && key === selectedKey ? "" : undefined}
                                    $inRange={between}
                                    $edgeStart={isStart && startKey < endKey}
                                    $edgeEnd={isEnd && startKey < endKey}
                                    onClick={() => pickDay(d)}
                                >
                                    {gem && key === todayKey && <i className="gem-today-inlay" aria-hidden="true" />}
                                    <span>{d.getDate()}</span>
                                </S.Day>
                            );
                        })}
                        {gem && !range && <GemSelectionFrame period={monthKey} selected={selectedKey} />}
                    </S.Grid>
                    </>}

                    {showTime && (
                        <S.TimeArea>
                            <S.TimeLabel>
                                <Clock size={12} /> {clockTitle}
                                <b>{pad(hour)}:{pad(minute)}</b>
                            </S.TimeLabel>
                            <TimeDial
                                hour={hour}
                                minute={minute}
                                onChange={(h, m) => onChange(emit(selected, h, m, mode))}
                            />
                        </S.TimeArea>
                    )}

                    <S.Foot>
                        <button type="button" data-lagoon-action="default" onClick={pickNow}>{showTime ? f.now : f.today}</button>
                        <button type="button" className="ok" onClick={closeToTrigger}>{f.done}</button>
                    </S.Foot>
                </S.Popover>}
                </AnimatePresence>,
                document.body,
            )}
        </>
    );
}
