import styled from 'styled-components';
import { PageWrapper } from './OceanCalendarPage.styles';
import { surface } from '@/styles/ocean/water';

export const Frame = styled(PageWrapper)`
    && { padding: 0 8px 6px; }
    [data-calendar-region='month'] {
        ${surface('panel')}
        border-radius: 22px 22px 12px 12px;
        padding: 0 14px 8px;
        background: color-mix(in srgb, var(--lagoon-paper) 58%, transparent);
        backdrop-filter: blur(9px) saturate(1.1);
        --month-date-row: max(26px, 1.45rem);
        --month-bar-height: max(20px, 1.1rem);
    }
    [data-calendar-region='month'] [data-calendar-header] {
        flex: none;
        width: calc(100% + 28px);
        margin: 0 -14px;
        padding: 7px 16px;
        align-items: center;
        grid-template-columns: minmax(0,1fr) auto auto;
        gap: 8px;
        min-height: 50px;
        border: 0;
        box-shadow: inset 0 1px 0 var(--lagoon-rim), inset 0 -1px 0 var(--entry-line);
        background: var(--lagoon-shade), var(--lagoon-water) 68% 48% / cover var(--lagoon-water-base);
        background-blend-mode: var(--lagoon-water-blend);
        animation: var(--lagoon-drift, none);
        color: var(--lagoon-heading-ink);
        &::before, .eyebrow { display: none; }
        [data-calendar-decoration] { font-size: clamp(1.7rem, 3.5vh, 2.35rem); line-height: 1; }
        [data-calendar-navigation] { grid-area: 1 / 2; gap: 6px; }
        > :last-child { grid-area: 1 / 3; }
    }
    [data-month-weekdays] {
        flex-shrink: 0;
        padding: 0;
        > div { height: 25px; }
    }
    /* Reserve one readable event lane even when the user drags the split very
       high. Only the month grid then scrolls, keeping navigation in place. */
    [data-calendar-region='month'] [data-month-grid] {
        --week-min: calc(var(--month-date-row) + var(--month-bar-height) + 6px);
        grid-template-rows: repeat(6, minmax(var(--week-min), 1fr));
        &[data-week-count="5"] { grid-template-rows: repeat(5, minmax(var(--week-min), 1fr)); }
        background: transparent;
    }
    /* Six-week months keep the same type and event height in a short window. */
    @media (max-height: 810px) {
        [data-calendar-region='month']:has([data-week-count="6"]) {
            --month-date-row: max(23px, 1.35rem);
            padding-bottom: 4px;
            [data-calendar-header] { min-height: 40px; padding-block: 3px; }
            [data-month-weekdays] > div { height: 22px; }
            [data-month-grid] { --week-min: calc(var(--month-date-row) + var(--month-bar-height) + 3px); }
            [data-month-grid] [data-month-bars] { margin-block: 1px !important; }
        }
    }
    [data-calendar-region='day'] {
        ${surface('card')}
        border-radius: 12px 12px 20px 20px;
        background: color-mix(in srgb, var(--lagoon-paper) 69%, transparent);
        padding: 0 10px 6px;
    }
    [data-calendar-region='day'] [data-day-calendar] {
        min-height: 126px;
        --ocean-hour-height: 34px;
        [data-day-date-heading] {
            margin: 0 -10px 4px;
            width: calc(100% + 20px);
            padding: 4px 12px;
            min-height: 40px;
            font-family: ${p=>p.theme.fonts.body};
            font-size: .96rem;
            color: var(--lagoon-heading-ink);
            background: color-mix(in srgb, var(--lagoon-input) 48%, transparent);
        }
        [data-day-date-stamp] { display: none; }
        [data-day-actions] button[aria-expanded] { min-height: 32px; border-radius: 11px; }
        [data-calendar-panel] > button[aria-expanded] {
            min-height: 29px;
            padding: 5px 10px;
            background: color-mix(in srgb, var(--lagoon-input) 60%, transparent);
            border-radius: 10px 10px 0 0;
            color: var(--lagoon-heading-ink);
            .label { font-weight: 650; }
        }
        [data-day-todo-list] { gap: 4px; padding: 4px 0; }
        [data-day-todo-row] { flex-shrink: 0; min-height: 32px; padding: 6px 9px; gap: 8px; }
        [data-day-todo-row] .title { white-space: normal; word-break: keep-all; overflow-wrap: anywhere; }
        [data-day-todo-row] .time { white-space: nowrap; }
        [data-planner-scale] { line-height: 20px; }
        [data-day-slot]:hover { background-color: color-mix(in srgb, var(--lagoon-selected) 45%, transparent); }
        [data-timed-event] { cursor: grab; }
        [data-timed-event]:hover { background-color: var(--lagoon-input); }
        [data-day-side][data-tabbed] {
            flex: 0 0 clamp(15rem, 27%, 390px) !important;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            [role="tablist"] {
                display: flex;
                align-items: stretch;
                position: sticky; top: 0; z-index: 3;
                gap: 2px;
                border-radius: 10px;
                padding: 2px;
                background: var(--lagoon-input);
            }
            [role="tab"] {
                flex: 1 1 auto; min-width: 0; padding: 3px 4px; min-height: 26px;
                overflow-wrap: anywhere; white-space: normal; word-break: keep-all;
                border: 0; border-radius: 9px;
                background: transparent; color: var(--lagoon-placeholder);
                cursor: pointer; font: 580 .77rem/1.3 ${p=>p.theme.fonts.body};
                small { margin-inline-start: 5px; font-size: .69rem; }
                &:hover { color: var(--lagoon-heading-ink); }
                &[aria-selected="true"] {
                    background: var(--lagoon-control) var(--lagoon-glass);
                    background-blend-mode: var(--lagoon-control-blend);
                    color: var(--lagoon-heading-ink);
                    box-shadow: inset 0 1px 0 var(--lagoon-rim), 0 1px 4px #07394321;
                }
                &:focus-visible { outline: 1px solid currentColor; outline-offset: -1px; }
            }
            [role="tabpanel"] {
                flex: 1 0 auto !important;
                min-height: 0;
                border: 0;
                margin-top: 3px;
                &[hidden], > button[aria-expanded] { display: none; }
            }
            [data-calendar-panel="memo"] { min-height: 105px; }
            [data-calendar-panel="memo"] textarea { padding-top: 5px; min-height: 48px; }
            [data-day-challenge-list] { gap: 2px; padding: 0; max-height: none; }
            [data-day-challenge-list] > label { padding: 5px 9px; }
            [data-calendar-panel="task"] form { margin-inline: 0; }
        }
        [data-time-hint] { padding-block: 2px; font-size: .72rem; }
        &:not([data-day-focus]) {
            [data-day-todo-card] { flex-basis: clamp(180px, 27%, 420px); }
            [data-resize-panel] { flex-basis: 10px; }
            [data-day-side]:not([data-tabbed]) { flex-basis: clamp(200px, 24%, 345px) !important; }
            [data-time-hint] { display: none; }
        }
    }
    @media(max-width: 1000px) {
        && { padding-inline: 0; }
        [data-calendar-region='month'] [data-calendar-header] [data-calendar-navigation] { gap: 3px; }
        [data-calendar-region='day'] [data-day-calendar] [data-day-side][data-tabbed] {
            flex-basis: clamp(221px, 32%, 264px) !important;
            [role="tab"] small:not([role=alert]) { display: none; }
        }
    }
`;
