import styled, { css } from "styled-components";
import * as Base from "../celestial/CelestialWidgetPanels.styles";

export * from "../celestial/CelestialWidgetPanels.styles";

export const DayNav = styled(Base.DayNav)`
    .label {
        font-family: ${p => p.theme.fonts.display};
        letter-spacing: 0;
    }
`;

export const SectionHead = styled(Base.SectionHead)`
    font-family: ${p => p.theme.fonts.display};
    font-weight: 700;
    letter-spacing: .015em;
    border-bottom-color: var(--gem-line);
    [data-gem-paper][data-widget-design="ornate"]:is([data-widget=projects],[data-widget=challenge]) & { color:var(--widget-custom-text, #ffe1ae); }
`;

export const Mark = styled(Base.Mark)`
    transform: none;
    border-radius: 50%;
`;

export const Star = styled(Base.Star)`
    font-size: 0;
    width: 8px;
    height: 8px;
    border: 1px solid var(--gem-gold);
    border-radius: 50%;
`;

export const Name = styled(Base.Name)`transition: none;`;

export const Box = styled(Base.Box)`
    border-radius: 50%;
    border-color: var(--gem-gold);
    background-image: ${p => p.$done ? "var(--gem-gold-vein-map)" : "none"};
    background-position: 45% center;
    background-size: cover;
    color: #fff6fb;
    &:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;

export const QuickInput = styled(Base.QuickInput)`
    min-width: 0;
    padding-inline: 12px;
    border-radius: var(--gem-radius);
    border-color: var(--gem-line);
    &:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
`;

export const AddBtn = styled(Base.AddBtn)`
    border: 1px solid transparent;
    border-radius: var(--gem-radius);
    color: var(--gem-action-ink);
    background: var(--gem-action);
    &:hover:not(:disabled) { border-color: transparent; filter: brightness(1.05); }
    &:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`;

export const DelBtn = styled(Base.DelBtn)`
    border-radius: 50%;
    &:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
`;

// A wide face can keep the dial next to the title. Small widgets keep seven
// date targets and scroll complete records instead of dropping challenges.
const recordColors = css`
    --record-text: ${p=>p.theme.colors.text};
    [data-gem-paper][data-widget-design="ornate"] & {
        --record-text: var(--widget-custom-text, #fff5ec);
    }
    color:var(--record-text);
    & > * { min-width:0; }
    & :is(span,em) {color:inherit;}
`;

export const Record = styled.div`
    ${recordColors}
    padding:6px 0 12px;
    & + & {border-top:1px solid #c792735e;}
    header {display:flex; align-items:center; gap:10px; min-height:40px;}
    header span {overflow-wrap:anywhere;}
    @container (height > 205px) {
        header > :last-child { display:none; }
    }
    @container (max-height: 205px) {
        header [role="img"] {display:none;}
    }
`;
export const SevenDays = styled.div`
    margin-top:8px;
    display:grid;
    grid-template-columns:repeat(7,minmax(0,1fr));
`;
export const Stamp = styled.button<{ $on: boolean; $today: boolean }>`
    display:grid;
    justify-items:center;
    align-items:center;
    gap:6px;
    border:0;
    background:transparent;
    padding:6px 0;
    min-height:44px;
    color:inherit;
    border-bottom:1px solid ${p=>p.$today?"currentColor":"transparent"};
    cursor:pointer;
    &:disabled {opacity:.48; cursor:default;}
    i {display:block; height:14px;aspect-ratio:1;transform:rotate(45deg);border:1px solid currentColor; border-radius:3px;}
    &[aria-pressed="true"] i { background:var(--gem-leaf) center / cover; border-color:#ecc17d; box-shadow:0 0 0 2px #b48a5d8a,inset 0 0 0 2px #815992; }
    &:hover:enabled i {outline:1px solid; outline-offset:2px;}
    &:focus-visible {outline:1px solid; outline-offset:-1px;}
`;

export const ProjRow = styled(Base.ProjRow)`
    ${recordColors}
    display:grid;
    grid-template-columns:auto minmax(0,1fr);
    align-items:center;
    gap:4px 12px;
    > [role=img] {grid-row:1/3;}
    > div:not([role=img]) {grid-column:2;}
    @container (width < 250px) {
        grid-template-columns:minmax(0,1fr);
        > [role=img] {display:none;}
        > div:not([role=img]) {grid-column:1;}
    }
`;
export const Fill = styled(Base.Fill)`
    background:var(--gem-leaf) center / cover;
    box-shadow:inset 0 0 0 1px #bf926b;
`;

export const Thin = styled(Base.Thin)`
    [data-gem-paper][data-widget-design="ornate"]:is([data-widget=projects],[data-widget=challenge]) & {
        color:var(--widget-custom-text, #fff5ec);
    }
`;
