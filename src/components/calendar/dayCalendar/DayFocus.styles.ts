import styled, { css } from "styled-components";

export const DateActions = styled.div`
    display: flex;
    flex: 0 1 auto;
    min-width: 0;
    align-items: stretch;
    gap: 8px;
    margin-inline-start: auto;

    > div > button[aria-expanded] { height: auto; align-self: stretch; }
    @media (pointer: coarse) { > div > button[aria-expanded] { min-width: 44px; } }
    @container day-pane (max-width: 32rem) { gap: 6px; }
`;

export const FocusPicker = styled.div`
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    white-space: nowrap;
    font: 500 .8rem/1.4 ${p => p.theme.fonts.body};
    color: ${p => p.theme.colors.textSecondary};
    > div { width: clamp(6.9rem, 25vw, 10rem); }
    @container day-pane (max-width: 32rem) {
        > span { display: none; }
        max-width: 11em;
    }
`;

export const focusedDay = css`
    &&[data-day-focus] {
        [data-focus-hidden] { display: none !important; }
        [data-day-content], [data-day-side] {
            display: flex;
            flex-flow: column;
            flex: 1 1 0 !important;
            min-height: 0;
            overflow: hidden;
            margin: 0;
            padding: 0;
        }
        [data-day-todo-card], [data-calendar-panel] {
            flex: 1 1 0 !important;
            min-height: 0;
            max-height: none;
            height: auto;
            margin: 0;
            padding-inline: 0;
            border-right: 0;
        }
        [data-calendar-panel] > button:first-child { display: none; }
        [data-day-todo-list], [data-day-challenge-list] {
            flex: 1 1 0;
            max-height: none;
            overflow-y: auto;
        }
        [data-day-todo-row] { flex-shrink: 0; }
        [data-day-todo-row] .title { display: block; white-space: normal; overflow-wrap: anywhere; }
    }
`;
