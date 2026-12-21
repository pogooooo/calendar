"use client";

import * as React from "react";
import { fx, rectOf } from '@/lib/fx';
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WeekStripThemeProps } from "./WeekStrip";
import { usePickTheme, useThemeFamily, type ThemeImpls } from "@/styles/themed";
import * as GemS from "./gem/GemWeekStrip.styles";
import * as CelestialS from "./celestial/CelestialWeekStrip.styles";
import * as MapleS from "./maple/MapleWeekStrip.styles";
import { leafShapeOf } from "@/styles/maple/ink";
import { useSwapMotion } from "@/hooks/useMotion";
import GemSelectionFrame from "../parts/GemSelectionFrame";
import * as OceanS from './ocean/OceanWeekStrip.styles';
import useMobilePresentation from "@/hooks/useMobilePresentation";
import { useT } from "@/i18n/useT";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const STYLES: ThemeImpls<typeof CelestialS> = { celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: GemS };

export default function WeekStripView({
    days, dayNames, title, isTodayShown,
    onPrevWeek, onNextWeek, onToday, onSelect, swipe, labels,
}: WeekStripThemeProps) {
    const S = usePickTheme(STYLES);
    const family = useThemeFamily();
    const gem = family === "gem";
    const mobileApp = useMobilePresentation();
    const oceanMobile = mobileApp && family === "ocean";
    const localWeekdays = mobileApp && (family === "celestial" || family === "ocean");
    const t = useT();
    // 주를 넘기면(‹ ›·쓸기·오늘) 일곱 칸이 오는 쪽에서 들어온다 — 다음 주면 오른쪽에서
    const daysRef = React.useRef<HTMLDivElement>(null);
    useSwapMotion(days[0]?.key, daysRef);
    return (
        <S.Strip data-week-strip {...swipe}>
            <S.Head data-week-navigation>
                <button type="button" onClick={onPrevWeek} aria-label={labels.prevWeek}>
                    <ChevronLeft size={16} />
                </button>
                {/* key 를 붙여야 주가 바뀔 때 들어오는 몸짓이 다시 재생된다 */}
                <span className="title" key={title}>{title}</span>
                {!isTodayShown && (
                    <button type="button" className="today" onClick={onToday}>{labels.today}</button>
                )}
                <button type="button" onClick={onNextWeek} aria-label={labels.nextWeek}>
                    <ChevronRight size={16} />
                </button>
            </S.Head>

            <S.Days role="tablist" ref={daysRef} onKeyDown={(event)=>{
                if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
                event.preventDefault();event.stopPropagation();
                const selected=Math.max(0,days.findIndex(d=>d.isSelected));
                const index=event.key==='Home'?0:event.key==='End'?days.length-1:(selected+(event.key==='ArrowRight'?1:-1)+days.length)%days.length;
                onSelect(days[index].date);
                daysRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
            }}>
                {days.map((d, i) => (
                    <S.Day
                        key={d.key}
                        type="button"
                        role="tab"
                        aria-selected={d.isSelected}
                        data-gem-frame-anchor={gem && d.isSelected ? "" : undefined}
                        tabIndex={d.isSelected?0:-1}
                        aria-current={d.isToday ? 'date' : undefined}
                        aria-label={`${d.date.getMonth() + 1}/${d.date.getDate()} ${localWeekdays ? t.form.weekdays[i] : dayNames[i]}${oceanMobile ? ", " + t.popup.itemCount(d.count) : ""}`}
                        $selected={d.isSelected}
                        $today={d.isToday}
                        $weekend={d.isWeekend}
                        onClick={(event) => { fx.emit('calendar-pick',{rect:rectOf(event.currentTarget)}); onSelect(d.date); }}
                    >
                        {gem && d.isToday && <i className="gem-today-inlay" aria-hidden="true" />}
                        <span className="name">{d.isToday && !gem ? labels.today : localWeekdays ? t.form.weekdays[i] : dayNames[i]}</span>
                        <span className="num">{d.date.getDate()}</span>
                        <span className="dots" aria-hidden>
                            {oceanMobile ? (d.count > 0 && <em>{d.count}</em>) : <>
                                {d.dots.map((c, j) => <i key={j} style={{ background: c }} data-leaf={leafShapeOf(c)} />)}
                                {d.count > d.dots.length && <em>+{d.count - d.dots.length}</em>}
                            </>}
                        </span>
                    </S.Day>
                ))}
                {gem && <GemSelectionFrame period={days[0]?.key ?? ""} selected={days.find(day => day.isSelected)?.key} />}
            </S.Days>
        </S.Strip>
    );
}
