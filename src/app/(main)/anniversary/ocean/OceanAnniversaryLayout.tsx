"use client";

import * as React from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useT } from "@/i18n/useT";
import AnniversaryIcon from "@/assets/AnniversaryIcon";
import EmptyArt from "@/components/empty/EmptyArt";
import { useLeaveMotion, useListMotion, useSwapMotion } from "@/hooks/useMotion";
import type { AnniversaryLayoutProps } from "../AnniversaryLayout.types";
import type { AnniversaryType } from "@/store/useAnniversaryStore";
import * as O from "./OceanAnniversary.styles";

/* 꼬리표는 장식 글씨라 라틴 이름으로 (홈의 "Today · Wednesday" 와 같은 손) */
const LATIN_LONG = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" });
const LATIN_SHORT = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/** 앞 정거장과 며칠 떨어졌나에 따라 벌어지는 간격 — 가까우면 붙고, 멀면 조금 더 (제곱근이라 몇 달이 나도 지나치지 않게) */
const spacing = (days: number) => 12 + Math.min(56, Math.round(Math.sqrt(Math.max(0, days)) * 3.2));

/**
 * 바다의 기념일 — 가장 가까운 날의 큰 숫자, 그 아래 남은 날들의 물때 줄.
 * 머리줄: 제목·개수 | + 새 기념일 추가 (누르면 바로 아래 유리 서식이 펼쳐지고, Esc·× 로 접힌다).
 * 큰 판: 꼬리표(NEXT · FRI, OCT 17)·아이콘·이름·매년 날짜 | 아주 큰 D 숫자.
 * 물때 줄: 가로 선 위의 정거장 — 날짜 꼬리표, 점, 카드. 날 사이가 멀수록 간격이 조금 벌어진다. 폰은 세로 줄.
 * (Celestial·Maple: 위의 서식 판과 아래 가운데 정렬 카드 격자)
 */
export default function OceanAnniversaryLayout({ items, onEdit, onDelete, onSubmit, fields }: AnniversaryLayoutProps) {
    const t = useT();
    const tp = t.anniversaryPage;
    const actions = (item: AnniversaryType) => (
        <O.ActionGroup>
            <O.Action $edit type="button" onClick={() => onEdit(item)} title={t.menu.edit} aria-label={`${t.menu.edit}: ${item.title}`}>
                <Pencil />
            </O.Action>
            <O.Action type="button" onClick={() => onDelete(item)} title={t.menu.delete} aria-label={`${t.menu.delete}: ${item.title}`}>
                <Trash2 />
            </O.Action>
        </O.ActionGroup>
    );
    const [open, setOpen] = React.useState(false);
    const composerRef = React.useRef<HTMLFormElement>(null);
    // 접을 때는 서식이 위로 걷히며 나간 뒤에 닫는다 (열 때는 서식의 drop 몸짓)
    const leave = useLeaveMotion();
    const closeComposer = React.useCallback(() => {
        leave(composerRef.current, () => setOpen(false));
    }, [leave]);

    /* 서식을 열면 이름 칸에 바로 적게 하고, Esc 로 접는다 (고르개 목록·창이 떠 있으면 그쪽이 먼저) */
    React.useEffect(() => {
        if (!open) return;
        composerRef.current?.querySelector<HTMLInputElement>("input")?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
            closeComposer();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, closeComposer]);

    const [first, ...rest] = items;

    /* 맨 앞 날이 바뀌면(지움·더 가까운 날을 넣음) 큰 판이 물때 줄 쪽에서 떠오르듯 갈린다. 물때 줄에서 지운 정거장은 제자리에서 흐려지며 빠진다
       (새 정거장은 제 arrive 몸짓이 있다) */
    const heroRef = React.useRef<HTMLElement>(null);
    const stopsRef = React.useRef<HTMLOListElement>(null);
    useSwapMotion(first?.anniversary.id ?? null, heroRef, { dir: 1, axis: "y" });
    useListMotion(stopsRef, { enter: false, exit: "auto" });

    /* 물때 줄이 넘치면 마우스 바퀴(세로)로도 옆으로 민다 — 끝에 닿으면 손을 떼고 화면이 굴러가게 둔다.
       폰에서는 줄이 세로로 서서 넘치지 않으니 아무 일도 하지 않는다 */
    const trackRef = React.useRef<HTMLDivElement>(null);
    const hasTide = rest.length > 0;
    React.useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
            const max = el.scrollWidth - el.clientWidth;
            const next = Math.max(0, Math.min(max, el.scrollLeft + e.deltaY));
            if (next === el.scrollLeft) return;
            e.preventDefault();
            el.scrollLeft = next;
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [hasTide]);

    const compose = (
        <O.Compose data-create-action type="button" $open={open} aria-expanded={open} onClick={() => (open ? closeComposer() : setOpen(true))}>
            <Plus />{t.home.addAnniversary}
        </O.Compose>
    );

    return (
        <O.Frame data-theme-layout="ocean-anniversary">
            <O.Bar data-lagoon-heading="page">
                <O.Heading>
                    <O.Title>{tp.title}</O.Title>
                    <O.Count>{items.length}</O.Count>
                </O.Heading>
                {items.length > 0 && compose}
            </O.Bar>

            {open && (
                <O.Composer ref={composerRef} onSubmit={onSubmit}>
                    <div className="head">
                        <span className="cap">{tp.formCaption}</span>
                        <O.Close type="button" onClick={closeComposer} aria-label={t.widget.close} title={t.widget.close}>
                            <X />
                        </O.Close>
                    </div>
                    {fields}
                </O.Composer>
            )}

            {!first ? (
                <O.Nothing>
                    <EmptyArt kind="anniversaries" />
                    <p>{tp.empty}<br />{tp.emptyHint}</p>
                    {!open && compose}
                </O.Nothing>
            ) : (
                <>
                    <O.Hero ref={heroRef} $today={first.isToday} data-fx-anchor={first.isToday ? "anniversary-today" : undefined}>
                        <div className="lead">
                            <span className="eyebrow" aria-hidden="true">
                                {first.isToday ? "Today" : "Next"} · {LATIN_LONG.format(first.date)}
                            </span>
                            <span className="icon" aria-hidden="true"><AnniversaryIcon name={first.anniversary.icon} size={22} /></span>
                            <h2 className="name">{first.anniversary.title}</h2>
                            <span className="date">{tp.everyYear(first.anniversary.month, first.anniversary.day)}</span>
                        </div>
                        <div className="count">
                            {first.isToday ? (
                                <b>{t.homeWidget.dToday}</b>
                            ) : (
                                <><span className="d">D-</span><b>{first.diff}</b></>
                            )}
                        </div>
                        {actions(first.anniversary)}
                    </O.Hero>

                    {rest.length > 0 && (
                        <O.Tide>
                            <O.TideHead aria-hidden="true">Upcoming<b>{rest.length}</b></O.TideHead>
                            <O.Track ref={trackRef}>
                                <O.Stops ref={stopsRef}>
                                    {rest.map((it, i) => {
                                        const a = it.anniversary;
                                        const before = i === 0 ? 0 : spacing(it.diff - rest[i - 1].diff);
                                        return (
                                            <O.Stop
                                                key={a.id}
                                                $first={i === 0}
                                                style={{ marginLeft: before, animationDelay: `${0.08 + Math.min(i, 10) * 0.04}s` }}
                                            >
                                                <span className="when" aria-hidden="true">{LATIN_SHORT.format(it.date)}</span>
                                                <i className="node" aria-hidden="true" />
                                                <O.StopCard>
                                                    <span className="icon" aria-hidden="true"><AnniversaryIcon name={a.icon} size={18} /></span>
                                                    <span className="text">
                                                        <span className="name">{a.title}</span>
                                                        <span className="date">{tp.everyYear(a.month, a.day)}</span>
                                                    </span>
                                                    <span className="dday">{it.isToday ? tp.todayMark : `D-${it.diff}`}</span>
                                                    {actions(a)}
                                                </O.StopCard>
                                            </O.Stop>
                                        );
                                    })}
                                </O.Stops>
                            </O.Track>
                        </O.Tide>
                    )}
                </>
            )}
        </O.Frame>
    );
}
