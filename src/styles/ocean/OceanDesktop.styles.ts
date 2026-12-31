import { css } from "styled-components";

import { SERIF } from "./water";

const palette = css`
    --desk-task: ${p=>p.theme.mode === "dark" ? "linear-gradient(#2962667d,#21505556)" : "linear-gradient(#f5fffb60,#e7fff43d)"};
    --desk-done: ${p=>p.theme.mode === "dark" ? "linear-gradient(#2861685e,#19464d42)" : "linear-gradient(#d4f6ee45,#b4e3dc2e)"};
    --desk-band: ${p=>p.theme.mode === "dark" ? "#32687070" : "#e3fff64f"};
    --desk-rim: ${p=>p.theme.mode === "dark" ? "#c6fefe55" : "#f8fffe96"};
    --desk-ink: ${p=>p.theme.mode === "dark" ? "#e4ffff" : "#0c3440"};
    --desk-done-ink: ${p=>p.theme.mode === "dark" ? "#c3e5e1" : "#1c4850"};
    --desk-panel: ${p=>p.theme.mode === "dark" ? "#04273166" : "#dafffb42"};
    --desk-check: ${p=>p.theme.mode === "dark" ? "#a4efde" : "#075064"};
    --desk-face: ${p=>p.theme.mode === "dark" ? "#113139" : "#e8fff8"};
    --desk-edge: inset 0 1px 0 var(--desk-rim), 0 1px 2px #23434610, inset 0 -1px 1px #0e596b21;
    ${p=>Array.from({length:5},(_,i)=>`--dew${i}:url('/themes/ocean/dew/${p.theme.mode}-${i}.png');`).join("")}
`;

const buttons = css`
    [data-calendar-header] {
        display:flex; background:none; animation:none; box-shadow:none; padding:9px 18px;
        [data-calendar-decoration] { display:none; }
        [data-calendar-navigation] {
            display:grid; flex:1; grid-template-columns:minmax(0,1fr) auto auto auto minmax(0,1fr);
            > button:last-child { justify-self:end; }
            > .nav-btn { background:none; box-shadow:none; border:0; }
            svg { width:18px; height:18px; }
        }
        button { border-radius:24px; }
    }
    [data-desk-switch] {
        display:flex; width:max-content; padding:3px; border:1px solid var(--desk-rim); border-radius:22px;
        button {
            cursor:pointer; font:600 .79rem/1.3 ${p=>p.theme.fonts.body}; color:var(--desk-ink);
            padding:6px 13px; background:none; border:none;
            &[aria-pressed=true] { background:var(--desk-face); box-shadow:0 1px 4px #072f392b; }
            &:hover { box-shadow:inset 0 0 0 1px var(--desk-rim); }
        }
    }
    [data-desk-period] {
        font:italic clamp(29px, 5vh, 46px)/1 ${SERIF}; text-align:center;
        color:var(--desk-ink);
        small {display:block; font:600 11px/1.2 ${p=>p.theme.fonts.body}; letter-spacing:.2em}
    }
    @container month-pane (max-width: 570px) {
        [data-calendar-header] { flex-wrap:wrap; padding-inline:8px; }
        [data-desk-period] { font-size:24px; }
        [data-desk-switch] button { padding:6px; }
    }
`;

const grid = css`
    [data-month-grid][data-week-count="1"] { grid-template-rows:minmax(var(--week-min),1fr); }
    [data-month-weekdays] > div { justify-content:flex-start; padding-left:9px; height:32px; }
    [data-month-cell][data-month-cell] {
        border-radius:15px;
        .day-header { padding:0 7px; gap:4px; justify-content:flex-start; align-items:center; position:static; }
        .day-header > :has(.dn,.day-number) { flex:0 0 auto; width:auto; }
        .day-header :is(.dn,.day-number) { color:var(--desk-ink); font:580 .96rem/1 ${p=>p.theme.fonts.body}; }
        .today-label { display:inline; position:static; order:1; color:var(--desk-check); font:650 .72rem/1 ${p=>p.theme.fonts.body}; }
        [data-desk-dew] { order:2; }
        .add-btn, [data-month-more] { position:absolute; right:5px; top:calc(var(--month-date-row) / 2); translate:0 -50%; transform:none; }
        [data-month-more] { background:none; box-shadow:none; min-width:0; padding-inline:1px; }
        [data-month-more] + .add-btn { right:34px; }
        &:has([data-month-more]):is(:hover,:focus-within) :is(.today-label,[data-desk-dew]:not([data-free])) { visibility:hidden; }
        &[aria-current='date'] {
            &::before { background:none; box-shadow:none; }
            &[data-selected]::before { background:var(--desk-panel); }
            .day-header :is(.dn,.day-number) { color:var(--desk-ink); font:700 1.06rem/1 ${p=>p.theme.fonts.body}; }
        }
        @container month-pane (max-width: 784px) {
            .day-header { gap:2px; padding-inline:5px; }
            .today-label { display:none; }
            .add-btn { width:18px; height:18px; }
        }
        @container month-pane (max-width: 535px) {
            [data-month-more] + .add-btn { right:22px; }
            [data-month-more] {right:2px; font-size:.63rem;}
            [data-desk-dew]:not([data-free]) { --size:8px; gap:0; }
            &:is(:hover,:focus-within,:has([data-month-more])) [data-desk-dew]:not([data-free]) { visibility:hidden; }
        }
    }
    [data-month-cell] [data-month-bar][data-month-bar] {
        background:var(--desk-task); box-shadow:var(--desk-edge);color:var(--desk-ink);
        &[data-month-period] { background:var(--desk-band); }
        &[data-done] { background:var(--desk-done);color:var(--desk-done-ink); }
        &[data-done] .todo-title { text-decoration:line-through; color:inherit; opacity:1; }
        &[data-done] [data-ocean-check] {
            order:-1; position:relative; right:auto; height:13px; width:13px; flex:none; margin:0 2px 0 5px;
            background:var(--desk-check); color:var(--desk-face);border-radius:50%;padding:2px;
        }
        &:not([data-ocean-span])[data-done] .todo-title { padding-left:3px; }
        &[data-ocean-span][data-done] .todo-title { padding-left:23px; }
        &[data-track-hover], &:focus-visible { box-shadow:inset 0 0 0 1px var(--desk-check); }
    }
`;

export const desktopLagoon = css`
    ${palette}
    [data-app-shell] :is([data-home-row],[data-day-todo-row],[data-timed-event],[data-project-task][data-timeline-row]) {
        background:var(--desk-task); box-shadow:var(--desk-edge); color:var(--desk-ink);
        &[data-done] { background:var(--desk-done); color:var(--desk-done-ink); }
    }
    [data-app-shell] [data-workspace-heading]:has(+[data-theme-layout=ocean-calendar]) {
        .key { display:none; }
        > button { margin-left:auto; border-radius:24px; }
    }
    [data-app-shell] [data-theme-layout=ocean-calendar][data-theme-layout] {
        padding:0; min-height:0;
        [data-calendar-region] {
            background:var(--desk-panel); backdrop-filter:none; border-radius:24px;
            border:1px solid var(--desk-rim); box-shadow:0 9px 22px #04273119;
        }
        [data-calendar-region=month] {
            --month-date-row:clamp(29px,3.9vh,37px);
            --month-bar-height:max(20px,1.17rem);
            ${buttons}
            ${grid}
        }
        [data-calendar-region=day] {
            [data-day-date-heading] { background:none; flex-wrap:wrap; gap:4px; padding:10px 13px; }
            [data-day-actions] { margin-left:auto; }
            [data-day-todo-row] {border-radius:22px; min-height:39px; padding:7px 12px;}
        }
        @media(min-width:961px) {
            [data-calendar-region=day] [data-day-calendar]:not([data-day-focus]) {
                [data-day-content] {
                    display:flex; flex-direction:column; overflow:auto; gap:6px; min-height:0;
                    > * { min-width:0; width:100%; border:0; }
                    > [data-calendar-panel=todos]:not([data-collapsed]) { flex:1 0 135px; min-height:135px; }
                    > [data-calendar-panel=timeline]:has(> button[aria-expanded=true]) { min-height:180px; flex-basis:180px !important; flex-shrink:0 !important; }
                    > [data-calendar-panel]:has(> button[aria-expanded=false]) { flex:0 0 auto; min-height:30px; }
                    [data-day-side] { flex:1 0 138px !important; }
                }
            }
        }
    }
`;
