/** Ocean's calendar shares its neon streaks, water drops and completed bars
 * between app and desktop. Widgets keep their own height and decoration rules. */
import styled, { css, keyframes } from "styled-components";
import * as C from "../celestial/CelestialMonthCalendar.styles";
import { surfDate } from '@/styles/ocean/calendarMarks';
import { calendarStreaks } from './OceanStreaks.styles';
import { MONO, R, focusRing, ink, seaButton, surface } from "@/styles/ocean/water";
import { withAlpha } from "@/styles/color";
import { MOBILE, NOT_WIDGET } from "@/styles/breakpoints";

export * from "../celestial/CelestialMonthCalendar.styles";

const dark = (p: { theme: { mode: string } }) => p.theme.mode === "dark";

/** 깎아 낸 듯한 두 겹 줄 — 위는 옅은 그늘, 아래는 빛 (밤에는 물빛 한 줄) */
const etched = css`
    border-bottom: 1px solid ${(p) => (dark(p) ? "rgba(160, 240, 230, 0.09)" : "rgba(6, 60, 66, 0.085)")};
    box-shadow: 0 1px 0 ${(p) => (dark(p) ? "rgba(0, 0, 0, 0.25)" : "rgba(255, 255, 255, 0.7)")};
`;

/** 달을 넘기면 물마루가 지나가는 쪽부터 칸이 차례로 살짝 들렸다 가라앉는다 — 내용은 그대로 보인다(투명도는 건드리지 않는다) */
const bob = keyframes`
    0%   { transform: none; }
    35%  { transform: translateY(-5px); }
    70%  { transform: translateY(1.5px); }
    100% { transform: none; }
`;

/** 막대에 마우스가 오면 물빛이 한 번 흘러간다 */
const shimmer = keyframes`
    from { background-position: 130% 0; }
    to   { background-position: -30% 0; }
`;

export const CelestialCalendarWrapper = styled(C.CelestialCalendarWrapper)`
    font-family: ${(p) => p.theme.fonts.body};
`;

/** ‹ 2026년 10월 › — 작은 날짜와 글씨만 있는 화살표 */
export const DateRangeDisplay = styled(C.DateRangeDisplay)`
    font-family: ${(p) => p.theme.fonts.body};
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: ${(p) => p.theme.colors.text};
    gap: 2px;
    margin-bottom:0;
    .nav-btn {
        width: 30px;
        height: 30px;
        padding: 0;
        border-radius: 8px;
        color: ${(p) => p.theme.colors.textSecondary};
        transition: background-color 0.15s ease, color 0.15s ease;
        &:hover { transform: none; color: ${(p) => p.theme.colors.text}; background-color: ${(p) => ink(p.theme, dark(p) ? 0.08 : 0.05)}; }
        ${focusRing}
        svg { width: 18px; height: 18px; }
    }
`;

export const TodayButton = styled(C.TodayButton)`
    ${seaButton("default")}
    height: 28px;
    margin-left: 8px;
    padding: 0 11px;
    font-size: 0.76rem;
    letter-spacing: 0;
    &:disabled { opacity: 0.4; }
`;

/** 요일 머리 — 상자 없이 작은 고정폭 대문자, 아래로 빛줄 하나 */
export const Header = styled(C.Header)`
    && { border-radius:0; background:transparent; padding:2px 0; }
    border: none;
    ${etched}
    margin-bottom: 0;
    &::after { display: none; }
    [data-widget] & { border: none; box-shadow: none; }
`;

export const DayNameBox = styled(C.DayNameBox)`
    && { height: 32px; }
    && .day-name { font-family: ${(p) => p.theme.fonts.body}; font-size: 0.73rem; font-weight: 650; letter-spacing: 0.04em; }
    ${MOBILE} { && { height: 28px; } && .day-name { font-size: 0.65rem; } }
    border: none !important;
    height: 30px;
    justify-content: flex-start;
    padding-left: 10px;
    .day-name {
        font-family: ${MONO};
        font-size: 0.64rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: ${(p) => p.theme.colors.textSecondary};
    }
    &:first-child .day-name { color: ${(p) => p.theme.colors.weekend}; }
    ${MOBILE} { height: 24px; justify-content: center; padding-left: 0; .day-name { font-size: 0.58rem; letter-spacing: 0.06em; } }
    @media (max-height: 480px) {
        [data-widget] && { height: 22px; }
    }
`;

export const GridContainer = styled(C.GridContainer)`
    border: none;
    gap: 0;
    grid-template-rows: repeat(6, minmax(32px, 1fr));
`;

/** 주 한 줄 — 칸 사이에는 아무것도 없고, 줄 아래로 빛줄 하나 */
export const WeekRowContainer = styled(C.WeekRowContainer)`
    ${calendarStreaks}
    @media (min-width:769px) {
        &&[data-ocean-week] {
            [data-filament] {
                box-shadow: 0 0 0 .6px var(--sea-tube), 0 0 3px 1px color-mix(in srgb,var(--sea-glow) 82%,transparent),
                    0 0 9px 2px color-mix(in srgb, var(--sea-glow) 34%, transparent);
            }
            [data-dew] { transform: scale(1.15); }
            [data-month-cell] {
                border-right: 0;
                &::before { border-radius: 11px; inset: 2px 2px 1px; }
            }
            /* Opacity on a whole day traps the title beneath the next cell
               when a multi-day event starts in the previous month. */
            [data-month-cell][data-outside-month] {
                opacity: 1;
                &:not([aria-current]):not([data-selected]) {
                    background-color: color-mix(in srgb, var(--sea-date) 4%, transparent);
                    [data-month-bar]:not([data-month-period]) { opacity: .77; }
                }
            }
            [data-month-cell][data-selected]::before {
                background: color-mix(in srgb, var(--lagoon-selected) 57%, transparent);
                box-shadow: inset 0 0 0 1px var(--control-ink), inset 0 2px 0 var(--lagoon-rim);
            }
            [data-month-cell]:not([data-selected]):hover::before {
                background-color: color-mix(in srgb, var(--lagoon-paper) 38%, transparent);
            }
            [data-month-cell] .day-header {
                height: var(--month-date-row);
                flex-basis: var(--month-date-row);
                padding: 4px 7px 0 10px;
                gap: 4px;
                > :has(.day-number,.dn) { justify-content: flex-start; }
                .add-btn:focus-visible { opacity: 1; pointer-events: auto; }
                .day-number,.dn { font-size: .92rem; font-weight: 550; }
                [data-month-more] {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    flex: none;
                    height: 19px;
                    min-width: 26px;
                    padding: 0 5px;
                    font: 650 .73rem/1 ${p => p.theme.fonts.body};
                    font-variant-numeric: tabular-nums;
                    border-radius: 9px;
                    color: var(--sea-date);
                    background: var(--lagoon-bar);
                    box-shadow: var(--lagoon-bar-edge);
                    cursor: pointer;
                    &:hover { background: var(--lagoon-selected); }
                }
            }
            [data-month-cell][aria-current='date'] .day-header :is(.day-number,.dn) {
                font-size: 1.22rem; font-weight: 600;
            }
            [data-month-cell] :is([data-month-bar], [data-month-bar-spacer]) {
                height: var(--month-bar-height);
                flex-shrink: 0;
            }
            [data-month-cell] [data-month-bar] {
                &::before { display: none; }
                @media (hover:hover) {
                    > button:not(:focus-visible) { opacity: 0; transition: opacity .15s; }
                    &:hover > button { opacity: .75; }
                    > button:hover { opacity: 1; }
                }
                .todo-title { padding-inline: 11px; font: 550 .76rem/1.25 ${p => p.theme.fonts.body}; }
                [data-ocean-check] { width: 13px; margin-right: 8px; }
                &[data-track-hover], &:focus-visible {
                    box-shadow: inset 0 0 0 1px var(--control-ink), 0 2px 6px #003e481c;
                }
            }
            [data-month-bars]:has([data-ocean-span]) { z-index: 2; }
            [data-month-cell] [data-month-period][data-done]:not([data-track-hover]):not(:focus-visible) {
                background: color-mix(in srgb, var(--lagoon-bar) 80%, var(--sea-glow));
                box-shadow: inset 0 1px var(--sea-edge), inset 0 -1px var(--sea-edge);
            }
            [data-month-cell] [data-month-bar][data-ocean-span] {
                overflow: visible;
                z-index: 2;
                .todo-title {
                    position: absolute;
                    left: 0;
                    width: calc(var(--ocean-span) * 100cqw / 7 - 12px);
                    box-sizing: border-box;
                    pointer-events: none;
                }
                &[data-done] .todo-title { padding-right: 26px; }
                [data-ocean-check] { position: absolute; right: calc(100% + 12px - var(--ocean-span) * 100cqw / 7); pointer-events: none; }
            }
        }
    }
    border-bottom: none;
    gap: 0;
    min-height: 0;
    ${etched}
    &:last-child { border-bottom: none; box-shadow: none; }
    [data-widget] & { border-bottom: none; box-shadow: none; }
`;

/**
 * 물빛 위의 날짜. 오늘은 숫자 밑의 빛줄, 선택은 칸 아래의 수평선으로 구분한다.
 */
export const DayCell = styled(C.DayCell)`
    && .day-header { height:36px; flex:0 0 36px; padding:5px 9px; }
    ${MOBILE} { && .day-header { height:28px; flex-basis:28px; padding:2px 4px; } }
    && { opacity: ${(p) => p.$isCurrentMonth ? 1 : 0.68}; border-right:1px solid ${(p) => withAlpha(p.theme.colors.primary, .08)}; border-bottom:0; }
    && .day-header .day-number { font-family:${(p) => p.theme.fonts.body}; font-size:.88rem; font-weight:${p => p.$isToday || p.$isSelected ? 700 : 500}; font-variant-numeric:tabular-nums; }
    ${(p) => p.$isToday && css`
        && .day-header .day-number {
            ${surfDate}
            color:${p.theme.colors.text}; font-size:.95rem; font-weight:800; line-height:22px;
            &::after {
                content:""; display:block; position:absolute; left:1px; right:1px; bottom:0; height:2px;
                background:linear-gradient(90deg,${p.theme.colors.primary},${p.theme.colors.accent});
                box-shadow:0 2px 5px ${withAlpha(p.theme.colors.primary,.18)};
            }
        }
    `}
    ${MOBILE} { && .day-header .day-number { font-size:${p => p.$isToday ? '.86rem' : '.78rem'}; line-height:20px; } }
    border-right: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    /* 날짜 전환은 기존 물결 움직임을 유지한다. */
    :where(html:not([data-theme-motion="off"])) [data-entering] & { animation: ${bob} 0.8s cubic-bezier(0.3, 0.6, 0.3, 1) both; }
    :where(html:not([data-theme-motion="off"])) [data-entering][data-dir="next"] & { animation-delay: calc((6 - var(--col, 0)) * 55ms + 160ms); }
    :where(html:not([data-theme-motion="off"])) [data-entering][data-dir="prev"] & { animation-delay: calc(var(--col, 0) * 55ms + 160ms); }
    [data-widget] & { animation: none; }
    [data-widget] && {
        border-inline-end: 0;
        opacity: 1;
        overflow: visible;
    }
    [data-widget] &&[data-outside-month] .day-header { opacity: .68; }

    &::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        border-radius: 0;
        pointer-events: none;
        transition: background-color 0.2s ease, box-shadow 0.2s ease;
        ${(p) => (p.$dropTarget
            ? css`box-shadow: inset 0 0 0 2px ${p.theme.colors.primary}; background: ${withAlpha(p.theme.colors.primary, 0.12)};`
            : p.$isSelected
                ? css`
                    background-color: ${withAlpha(p.theme.colors.primary, .10)};
                `
                : css``)}
    }
    &::after { display:none; }

    &:hover { box-shadow: none; }
    &:hover::before {
        ${(p) => !p.$isSelected && !p.$dropTarget && css`background: ${withAlpha(p.theme.colors.primary, .045)};`}
    }

    .day-header {
        padding: 7px 9px 1px;
        .day-number {
            font-family: ${(p) => p.theme.fonts.numeral};
            font-size: 0.82rem;
            font-weight: ${(p) => (p.$isToday || p.$isSelected ? 700 : 500)};
            font-variant-numeric: tabular-nums;
            line-height: 20px;
            color: ${(p) => p.theme.colors.text};
        }
    }
    ${MOBILE} {
        .day-header { padding: 4px 4px 0; .day-number { font-size: 0.74rem; line-height: 18px; } }
    }
`;

export const AddTodoButton = styled(C.AddTodoButton)`
    width: 20px;
    height: 20px;
    border-radius: 6px;
    border: none;
    color: ${(p) => p.theme.colors.textSecondary};
    background: ${(p) => withAlpha(p.theme.colors.primary,.06)};
    &:hover { transform: none; color: ${(p) => p.theme.colors.primary}; background: ${(p) => withAlpha(p.theme.colors.primary,.12)}; }
`;

export const TodoBarList = styled(C.TodoBarList)`
    margin-top: 3px;
    margin-bottom: 4px;
    gap: 2px;
    /* 표시 개수는 기존 높이 측정을 따른다. */
    ${NOT_WIDGET} & { @media (min-width: 769px) { overflow: visible; } }
    [data-widget] && { overflow: visible; z-index: auto; margin: 2px 0; }
`;

/**
 * 일정 막대 — 옅게 물든 면에 앞쪽 색 띠, 글씨는 진하게. 여러 날이면 칸을 건너 끊김 없이 이어진다 (칸 사이 틈이 없으니).
 * 폰에서는 마름모(Celestial) 대신 작은 동그라미 점으로 늘어놓는다.
 */
export const TodoBarItem = styled(C.TodoBarItem)`
    @media (min-width: 769px) {
        && { height: 20px; font-size: 0.75rem; color: ${(p) => p.theme.colors.text}; background-color: ${(p) => `color-mix(in srgb, ${p.$color ?? p.theme.colors.primary} ${dark(p) ? 24 : 16}%, ${p.theme.colors.background})`}; }
        && .todo-title { font-weight: 550; }
    }
    &&::after { background-image: linear-gradient(100deg, transparent 35%, ${(p) => dark(p) ? "rgba(190,255,245,0.18)" : "rgba(225,241,230,0.24)"} 50%, transparent 65%); }
    border: none;
    height: 18px;
    font-size: 0.7rem;
    font-weight: 500;
    /* 물방울 캡슐 — 물든 면 위에 윗가장자리의 윤, 아래 가장자리의 깊이. 끝은 둥글게(여러 날이면 시작·끝만) */
    background-color: ${(p) => withAlpha(p.$color ?? p.theme.colors.primary, p.$isDone ? 0.08 : dark(p) ? 0.24 : 0.16)};
    background-image: linear-gradient(180deg, ${(p) => (dark(p) ? "rgba(255, 255, 255, 0.06)" : "rgba(255, 255, 255, 0.16)")} 0%, rgba(255, 255, 255, 0) 58%);
    color: ${(p) => p.theme.colors.text};
    border-radius: ${(p) => `${p.$isStart ? 4 : 0}px ${p.$isEnd ? 4 : 0}px ${p.$isEnd ? 4 : 0}px ${p.$isStart ? 4 : 0}px`};
    margin-left: ${(p) => (p.$isStart ? "6px" : "0")};
    margin-right: ${(p) => (p.$isEnd ? "6px" : "0")};
    box-shadow: inset 0 -1px 0 ${(p) => withAlpha(p.$color ?? p.theme.colors.primary, dark(p) ? 0.3 : 0.22)};
    overflow: hidden;
    &:hover { background-color: ${(p) => withAlpha(p.$color ?? p.theme.colors.primary, dark(p) ? 0.32 : 0.24)}; }
    .todo-title { padding-left: ${(p) => (p.$isStart ? 11 : 7)}px; ${(p) => p.$isDone && css`text-decoration: line-through; opacity:1;`} }

    /* 시작 칸의 가는 색 표식 — 물빛은 막대의 윤으로만 표현한다. */
    ${(p) => p.$isStart && css`
        &::before {
            content: "";
            position: absolute;
            left: 4px;
            top: 50%;
            width: 2px;
            height: 10px;
            margin-top: -5px;
            border-radius: 1px;
            background: ${p.$color ?? p.theme.colors.primary};
            pointer-events: none;
        }
    `}
    /* 마우스가 오면 물빛이 한 번 흘러간다 */
    &::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: linear-gradient(100deg, transparent 35%, ${(p) => (dark(p) ? "rgba(190, 255, 245, 0.22)" : "rgba(255, 255, 255, 0.75)")} 50%, transparent 65%) 130% 0 / 260% 100% no-repeat;
        opacity: 0;
    }
    :where(html:not([data-theme-motion="off"])) &:hover::after { opacity: 1; animation: ${shimmer} 0.9s ease-out both; }

    ${MOBILE} {
        ${NOT_WIDGET} &:not([data-widget] *) {
            width: 6px;
            height: 6px;
            margin: 0;
            border: none;
            border-radius: 50%;
            transform: none;
            box-shadow: none;
            /* 물방울 — 빛 한 점이 맺힌 작은 방울 */
            width: 7px;
            height: 7px;
            background: ${(p) => `radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.9) 0 20%, ${p.$isDone ? withAlpha(p.$color ?? p.theme.colors.primary, 0.35) : p.$color ?? p.theme.colors.primary} 62%)`};
            &::before, &::after { display: none; }
        }
    }
    [data-widget] &&[data-widget-title-span] {
        overflow: visible;
        z-index: 2;
        > .todo-title {
            position: absolute;
            display: block;
            inset-inline-start: 0;
            width: calc(var(--widget-title-span) * 100cqw / 7 - 2 * var(--bar-inset));
            box-sizing: border-box;
            pointer-events: none;
        }
    }
    [data-widget] && {
        --bar-inset: 6px;
        @container month-pane (max-width: 32rem) {
            --bar-inset: 3px;
            margin-left: ${p => p.$isStart ? 'var(--bar-inset)' : '0'};
            margin-right: ${p => p.$isEnd ? 'var(--bar-inset)' : '0'};
            > .todo-title { padding-inline: 5px; }
        }
        border-radius:${p=>`${p.$isStart ? "10px" : "0"} ${p.$isEnd ? "10px" : "0"} ${p.$isEnd ? "10px" : "0"} ${p.$isStart ? "10px" : "0"}`};
        background: ${p=>p.theme.mode==="dark"?"rgba(36,82,80,.45)":"rgba(238,251,235,.32)"};
        box-shadow:inset 0 1px 0 #f4ffe980,inset 0 -1px 0 #27656342;
        color: var(--widget-custom-text, ${p=>p.theme.mode==="dark"?"#f0fff5":"#153c40"});
        &::before{display:none}
    }
    ${p=>p.theme.mode==="dark" && css`[data-widget] [data-selected] &&:not([data-month-period]) { background: rgb(10 46 55 / .52); }`}
    [data-ocean-week] &&[data-month-bar] {
        &:not([data-done]) {
            background: var(--lagoon-bar);
            color: var(--lagoon-bar-ink);
            box-shadow: var(--lagoon-bar-edge);
        }
        border-radius: ${p => `${p.$isStart ? 10 : 0}px ${p.$isEnd ? 10 : 0}px ${p.$isEnd ? 10 : 0}px ${p.$isStart ? 10 : 0}px`};
        &::before { display:none; }
        .todo-title { color:inherit; }
    }

`;

/**
 * "+N" occupies its own measured row below events so it cannot cover an anniversary caption.
 */
export const MoreButton = styled(C.MoreButton)`
    align-self: flex-start;
    margin-left: 6px;
    padding: 1px 6px;
    border-radius: 6px;
    border: none;
    font-family: ${MONO};
    font-size: 0.64rem;
    font-weight: 500;
    color: ${(p) => p.theme.colors.textSecondary};
    background: transparent;

    ${NOT_WIDGET} & {
        @media (min-width: 769px) {
            position:static;
            align-self:flex-end;
            height:18px;
            min-height:18px;
            padding:0 4px;
            margin:0;
            background: none;
            overflow: visible;
            .full { display: none; }
            .short {
                display: inline-block;
                transform:none;
                padding: 0 4px;
                border-radius: 5px;
                line-height: 17px;
                color: ${(p) => p.theme.colors.textSecondary};
            }
            &:hover { background: none; .short { color: ${(p) => p.theme.colors.primary}; background: ${(p) => withAlpha(p.theme.colors.primary, 0.1)}; } }
        }
    }
`;

export const CompactTaskCount = styled(C.CompactTaskCount)`
    border-radius: 6px;
    border: none;
    font-family: ${MONO};
    background: ${(p) => ink(p.theme, 0.08)};
    color: ${(p) => p.theme.colors.text};
`;

export const MoveNotice = styled(C.MoveNotice)`
    ${surface("float")}
    border-radius: ${R.md};
    margin-bottom: 8px;
    button { font-weight: 600; }
`;
