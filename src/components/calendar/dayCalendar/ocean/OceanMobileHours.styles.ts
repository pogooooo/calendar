import styled, {css} from 'styled-components';

const hourColumn = '2.9rem';
const line = 'color-mix(in srgb,var(--lagoon-ink) 16%,transparent)';
const subdivision = 'color-mix(in srgb,var(--lagoon-ink) 7%,transparent)';
const axis = 'var(--lagoon-input)';
const numerals = css`font-variant-numeric:tabular-nums; letter-spacing:0;`;

export const Scale = styled.div`
    position:sticky; top:0; z-index:3; display:grid;
    grid-template-columns:${hourColumn} repeat(6,minmax(0,1fr));
    background:var(--lagoon-control) ${axis}; background-blend-mode:var(--lagoon-control-blend);
    color:var(--lagoon-ink); border-block:1px solid ${line};
    text-align:center; font-size:.72rem; line-height:26px; font-weight:600; ${numerals}
    span {border-inline-start:1px solid ${subdivision};}
    span:last-child {border-inline-end:1px solid ${line};}
`;

export const Hour = styled.div`
    display:grid; grid-template-columns:${hourColumn} minmax(0,1fr); align-items:stretch;
    background:color-mix(in srgb,var(--lagoon-paper) 56%,transparent); border-bottom:1px solid ${line}; color:var(--lagoon-ink);
    .hour-label {display:grid;place-items:center;background:${axis};border-inline-start:1px solid ${line};font-size:.76rem;font-weight:650;${numerals}}
    .hour-track {display:grid;grid-template-columns:repeat(6,minmax(0,1fr));min-width:0;isolation:isolate;border-inline-end:1px solid ${line};}
    [data-day-slot] {min-width:0; min-height:0; padding:0; border:0; border-left:1px solid ${subdivision}; background:transparent; border-radius:0;}
    [data-day-slot]:first-child {border-left-color:${line};}
    .lane-divider {grid-column:1/-1;align-self:end;border-bottom:1px solid ${line};z-index:2;pointer-events:none;}
    [data-time-drop], [data-day-slot]:focus-visible {z-index:3;background:color-mix(in srgb,var(--lagoon-edge) 35%,transparent);outline:1px solid currentColor;outline-offset:-2px;}
    [data-timed-event] {
        z-index:1; display:flex;align-items:stretch; min-width:0; margin:0; padding:0;
        text-align:start; border:0; border-inline-start:1px solid ${line}; border-radius:0;
        background:var(--lagoon-bar); box-shadow:var(--lagoon-bar-edge); color:var(--lagoon-bar-ink); font:inherit;
    }
    [data-timed-event]:focus-visible {outline:1px solid currentColor;outline-offset:-2px;}
    strong {align-self:center;flex:1;min-width:0;margin:4px 0 4px 5px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;font-size:.78rem;line-height:1.35;font-weight:600;}
    [data-done] strong {text-decoration:line-through;}
    [data-day-time-handle] {display:grid;place-items:center;width:24px;flex:none;touch-action:none;cursor:grab;color:var(--lagoon-ink);opacity:.68;}
    [data-compact] {flex-direction:column;}
    [data-compact] strong {align-self:stretch;flex:none;margin:5px 3px 0;}
    [data-compact] [data-day-time-handle] {align-self:stretch;width:auto;min-height:20px;flex:1;}
    html[data-drag-active] & [data-timed-event] {pointer-events:none;}
`;
