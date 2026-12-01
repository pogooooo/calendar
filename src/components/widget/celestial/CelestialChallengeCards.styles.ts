import styled from "styled-components";
import { inkOnFill } from "@/styles/color";
import { Pad } from "./CelestialWidgetPanels.styles";

export const Panel = styled(Pad)`
    container: challenge-arcana / inline-size;
    --arcana-ink: ${p => p.theme.colors.text};
    --arcana-muted: ${p => p.theme.colors.textSecondary};
    --arcana-gold: ${p => p.theme.baseColors?.primary ?? p.theme.colors.primary};
    --arcana-brass: color-mix(in srgb, var(--arcana-gold) 66%, var(--arcana-ink));
    --arcana-rule: color-mix(in srgb, var(--arcana-brass) 44%, transparent);
    --arcana-surface: color-mix(in srgb, var(--arcana-ink) 5%, transparent);
    padding: 8px var(--widget-pad, 10px) 12px;
`;

export const Heading = styled.header`
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 3px 8px;
    flex: none;
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--arcana-rule);

    h2 {
        margin: 0;
        font: 600 .9rem/1.3 ${p => p.theme.fonts.display};
        color: var(--arcana-ink);
    }
    time { display: block; margin-top: 2px; color: var(--arcana-muted); }
    time, [role="status"] { font-size: .69rem; line-height: 1.3; }
    [role="status"] { color: var(--arcana-ink); font-variant-numeric: tabular-nums; }
`;

export const Deck = styled.ul`
    display: grid;
    gap: 7px;
    list-style: none;
    margin: 0;
    padding: 0;

    @container challenge-arcana (min-width: 326px) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        > :only-child { grid-column: 2; }
        &:has(> :nth-child(2):last-child) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
`;

export const Card = styled.li`
    position: relative;
    min-width: 0;
    display: grid;
    grid-template-columns: 29px minmax(0, 1fr) auto;
    grid-template-areas: "emblem name action" "emblem tally action";
    gap: 4px 6px;
    align-items: center;
    padding: 8px;
    background: var(--arcana-surface);
    border: 1px solid var(--arcana-rule);

    &::before {
        content: "";
        position: absolute;
        inset: 3px;
        border: 1px solid var(--arcana-rule);
        opacity: calc(var(--widget-ornament-opacity, 1) * .58);
        pointer-events: none;
    }
    [data-widget-design="simple"] & {
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-areas: "name action" "tally action";
        &::before { display: none; }
    }

    @container challenge-arcana (min-width: 326px) {
        &, [data-widget-design="simple"] & {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: "emblem" "name" "tally" "action";
            grid-template-rows: auto minmax(2.6em, 1fr) auto auto;
            justify-items: center;
            text-align: center;
            gap: 7px;
            padding: 10px 8px;
        }
        [data-widget-design="simple"] & {
            grid-template-areas: "name" "tally" "action";
            grid-template-rows: minmax(2.6em, 1fr) auto auto;
        }
    }
`;

export const Emblem = styled.div`
    grid-area: emblem;
    display: grid;
    justify-items: center;
    gap: 2px;
    width: 100%;
    color: var(--arcana-brass);
    opacity: var(--widget-ornament-opacity, 1);
    pointer-events: none;

    span { font: .69rem/1.15 ${p => p.theme.fonts.display}; letter-spacing: .1em; }
    svg { width: min(100%, 54px); height: auto; }
    [data-widget-design="simple"] & { display: none; }
`;

export const Title = styled.h3`
    grid-area: name;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    margin: 0;
    max-width: 100%;
    overflow: hidden;
    overflow-wrap: anywhere;
    font-size: .82rem;
    font-weight: 600;
    line-height: 1.3;
    color: var(--arcana-ink);
`;

export const Tally = styled.span`
    grid-area: tally;
    min-width: 0;
    overflow-wrap: anywhere;
    color: var(--arcana-muted);
    font-size: .72rem;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
`;

export const Record = styled.button`
    grid-area: action;
    display: grid;
    place-items: center;
    min-width: 38px;
    min-height: 30px;
    padding: 2px 5px;
    border: 1px solid var(--arcana-rule);
    border-radius: 2px;
    background: transparent;
    color: var(--arcana-ink);
    font: 600 .72rem/1.15 ${p => p.theme.fonts.body};
    cursor: pointer;

    &[aria-pressed="true"] {
        background: var(--arcana-gold);
        border-color: var(--arcana-gold);
        color: ${p => inkOnFill(p.theme.baseColors?.primary ?? p.theme.colors.primary)};
    }
    &[aria-disabled="true"] { opacity: .62; cursor: default; }
    &:hover:not([aria-disabled="true"]) { border-color: var(--arcana-ink); }
    &:focus-visible { outline: 2px solid var(--arcana-ink); outline-offset: 2px; }
    @media (pointer: coarse) { min-height: 44px; min-width: 44px; }
`;

export const History = styled.details`
    margin-top: 8px;
    flex: none;
    color: var(--arcana-muted);
    font-size: .74rem;

    summary { color: var(--arcana-ink); cursor: pointer; }
    p { margin: 5px 0 0; overflow-wrap: anywhere; }
`;

export const Error = styled.p`
    margin: 0 0 8px;
    padding-inline-start: 7px;
    border-inline-start: 2px solid ${p => p.theme.colors.error};
    color: var(--arcana-ink);
    font-size: .74rem;
    overflow-wrap: anywhere;
`;
