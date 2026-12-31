import styled, { css, keyframes } from "styled-components";
import * as Base from "../celestial/CelestialWidgetShell.styles";

const facets = css`
    clip-path: polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px),
        calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px);
`;

// Keep the stone seam and the day strip aligned even when the window grip is hidden.
export const Shell = styled(Base.Shell)`
    container-type: size;
    --grip: ${p => p.$locked ? 0 : 30}px;
    --band: clamp(73px, (100cqh - var(--grip)) * .47, 100px);
    --gutter: clamp(12px, 3cqw, 21px);
    &[data-gem-paper] {
        --upper: var(--widget-custom-text, #fff8f3);
        --lower: var(--widget-custom-text, #412746);
        --trim: var(--widget-custom-text, #ffdda7);
        --accent: var(--widget-custom-text, #693266);
    }
    && { border: none; }
    [data-widget-background] { ${facets} }
    &:not([data-gem-paper]) > * {
        --upper: var(--widget-ink);
        --lower: var(--widget-ink);
        --trim: var(--widget-ink);
        --accent: var(--widget-ink);
    }
`;

export const Content = styled(Base.Content)`
    --widget-ink: var(--widget-custom-text, ${p => p.theme.colors.text});
`;

export const TopBar = styled(Base.TopBar)`
    --widget-ink: var(--widget-custom-text, ${p => p.theme.colors.text});
    padding-inline: 16px;
    background: none;
    opacity: .72;
    color: var(--trim);
    & button { color: inherit; }
    & > span:first-child { border-color: currentColor; }
    & > span:nth-child(2) { background: currentColor; opacity: .32; }
`;

export const Stone = styled.div`
    position: absolute;
    inset: 0;
    background: var(--gem-medallion);
    [data-widget="weekly"] & {
        background:  #fcf4f2 url('/themes/amethyst/pearl.webp') center / 100% 100%;
        &::before {
            content: "";
            display: block;
            height: calc(var(--grip) + var(--band));
            background: linear-gradient(#1d0f2a30,#14082745), var(--gem-depth) center / cover, var(--gem-night);
        }
    }
`;

export const Frame = styled.div`
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: url('/themes/amethyst/setting.webp') center / 100% 100% no-repeat;
    [data-widget="weekly"] & { background-image: url('/themes/amethyst/bezel.webp'); }
`;

const sway = keyframes`
    0% { transform: rotate(-2.6deg); }
    42% { transform: rotate(1.4deg); }
    74% { transform: rotate(-.5deg); }
    100% { transform: rotate(0deg); }
`;
const polish = keyframes`
    0% { filter: brightness(1); }
    45% { filter: brightness(1.45) drop-shadow(0 0 4px #f9c58680); }
    100% { filter: brightness(1); }
`;
const control = css`
    border: 0;
    background: none;
    padding: 0;
    color: inherit;
    font: inherit;
    cursor: pointer;
    border-radius: 4px;
    &:hover { background: #efc08e25; }
    &:focus-visible { outline: 1px solid currentColor; outline-offset: -1px; }
`;
const truncate = css`
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export const Action = styled.button`
    ${control}
    height: 26px;
    min-width: 26px;
    display: grid;
    place-items: center;
    color: var(--trim);
    font: 500 21px/1 system-ui, sans-serif;
    &.today {
        color: var(--upper);
        border: 1px solid color-mix(in srgb, var(--trim) 72%, transparent);
        box-shadow: inset 0 0 0 2px #ffdea826;
        padding-inline: 10px;
        font-weight: 600;
        font-family: inherit;
        font-size: 12px;
    }
`;

export const Heading = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 15px;
    min-width: 0;
    color: var(--upper);
    strong { ${truncate} font-weight: 680; margin-right: auto; }
    > span { ${truncate} color: var(--trim); font-size: 13px; font-weight: 550; margin: 0 auto 0 6px; }
    && > div > button[aria-expanded] {
        width: 26px; height: 26px; padding: 0; min-width: 0; min-height: 0;
        color: var(--trim); border: none; background: none; box-shadow: none;
        svg { width: 17px; height: 17px; }
    }
    && [role=group] { top: 100%; bottom: auto; max-height: calc(100cqh - var(--grip) - 47px); }
    @container (width < 420px) {
        gap: 1px;
        > span { font-size: 11px; }
        .today { padding-inline: 5px; }
    }
`;

export const Anniversary = styled.section`
    height: 100%;
    display: grid;
    box-sizing: border-box;
    padding: clamp(3px, calc(13px - var(--grip)), 13px) 17px 14px;
    grid-template-rows: 26px minmax(0, 1fr);
    color: var(--upper);
    > div[aria-live] {
        min-height: 0;
        min-width: 0;
        display: grid;
        grid-template-rows: minmax(0, 1fr) auto auto;
        text-align: center;
        gap: 3px;
    }
    > div[aria-live] > strong {
        ${truncate}
        font-size: clamp(15px, 8.5cqw, 20px);
        line-height: 1.25;
        letter-spacing: -.025em;
    }
    time { font-size: 13px; line-height: 1.3; }
`;

export const Pendant = styled.div`
    display: grid;
    place-items: center;
    min-height: 0;
    margin: -2px -15px;
    container-type: size;
    position: relative;
    transform-origin: center top;
    &::before {
        content: "";
        position: absolute;
        inset: -9% 0 -7%;
        background: url('/themes/amethyst/pendant.webp') center / contain no-repeat;
        opacity: var(--widget-ornament-opacity);
    }
    span {
        position: relative;
        font: 500 min(11cqw, 22cqh)/1 Georgia, serif;
        letter-spacing: -.035em;
        color: var(--upper);
        [data-widget-design="ornate"] & { color: color-mix(in srgb, #fff5df calc(100% * var(--widget-ornament-opacity)), var(--upper)); }
        text-shadow: 0 1px 2px #210e26;
        &[data-length="4"] { font-size: min(9cqw, 17cqh); }
        &[data-length="5"] { font-size: min(7cqw, 13cqh); }
    }
    [data-widget]:not([data-widget-design="ornate"]) &::before { content:none; }
    [data-widget]:not([data-widget-design="ornate"]) & span {
        color: inherit; font-size: min(26cqw, 55cqh); text-shadow: none;
    }
    @media (prefers-reduced-motion: no-preference) {
        [data-widget-motion="full"][data-widget-design="ornate"] & { animation: ${sway} .72s ease-out; }
        [data-widget-motion="gentle"] &::before { animation: ${polish} .18s ease-out; }
    }
`;

export const Week = styled.section`
    display: grid;
    height: 100%;
    grid-template-rows: var(--band) minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    padding-inline: var(--gutter);
    color: var(--upper);
    box-sizing: border-box;
    ${Heading} {
        grid-area: 1/1;
        align-self: start;
        margin-top: clamp(0px, var(--band) - 76px, 13px);
        > strong { flex-shrink: 0; margin-right: 0; }
    }
`;

export const Necklace = styled.div`
    grid-area: 1/1;
    align-self: end;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    position: relative;
    margin-bottom: 4px;
    &::before {
        content: "";
        position: absolute;
        inset: auto calc(100% / 14) 11px;
        height: 1px;
        background: var(--trim);
        opacity: calc(.75 * var(--widget-ornament-opacity));
    }
    button {
        ${control}
        position: relative;
        display: grid;
        place-items: center;
        padding: 1px 0;
        font-size: 17px;
        line-height: 20px;
        font-weight: 620;
        font-variant-numeric: tabular-nums;
        small { font-size: 13px; font-weight: 500; }
        &[aria-current] span { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
        &[aria-pressed=true] { color: var(--trim); font-weight: 760; }
        i {
            width: 24px; height: 21px;
            display: grid; place-items: center;
            &::before { content: ""; width: 5px; height: 5px; border: 1px solid var(--trim); border-radius: 50%; }
        }
        [data-widget-design="ornate"] & i { opacity: max(.36, var(--widget-ornament-opacity)); }
        i[data-filled=true]::before { background: var(--trim); }
        &[aria-pressed=true] i::before { border-radius: 0; transform: rotate(45deg); background: var(--trim); }
        [data-widget-design="ornate"] & i[data-filled=true] {
            background: url('/themes/amethyst/bead.webp') center / contain no-repeat;
            &::before { display: none; }
        }
        [data-widget-design="ornate"] &[aria-pressed=true] i {
            background: url('/themes/amethyst/pin.webp') center / contain no-repeat;
            filter: drop-shadow(0 0 4px #ffda9e78);
            &::before { display: none; }
        }
        @media (prefers-reduced-motion: no-preference) {
            [data-widget-motion="full"] &[aria-pressed=true] i { animation: ${polish} .4s ease-out; }
            [data-widget-motion="gentle"] &[aria-pressed=true] i { animation: ${polish} .18s ease-out; }
        }
    }
    @container (width < 430px) {
        button { font-size: 15px; }
        button small { font-size: 11px; }
    }
`;

export const Detail = styled.div`
    display: grid;
    grid-template-columns: clamp(68px, 12cqw, 110px) minmax(0, 1fr);
    padding: 5px 0 8px;
    color: var(--lower);
    gap: clamp(8px, 2cqw, 18px);
    min-height: 0;
    > div:first-child {
        display: grid;
        gap: 5px;
        place-content: center;
        align-self: center;
        text-align: center;
        border-right: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
        min-height: 50px;
        strong { color: var(--accent); font: 500 27px/1 Georgia, serif; }
        small { font: 550 14px/1.1 system-ui, sans-serif; }
        span { font-size: 12px; }
    }
`;

export const Empty = styled.div`
    align-self: center;
    font-size: 13px;
    text-align: center;
`;

export const Schedule = styled.div<{ $count: number }>`
    display: grid;
    grid-auto-flow: column;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(${p => Math.max(3, Math.ceil(p.$count / 3))}, minmax(19px, 1fr));
    column-gap: 14px;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    font-size: 13px;
    font-weight: 550;
    &:focus-visible { outline: 1px solid currentColor; outline-offset: 1px; }
    > button { ${control} }
    > button, > div {
        display: flex;
        min-width: 0;
        align-items: center;
        text-align: left;
        gap: 7px;
        span { font-size: 12px; min-width: 36px; flex-shrink: 0; font-variant-numeric: tabular-nums; opacity: .86; }
        b { ${truncate} font-weight: inherit; }
        &[data-done=true] { opacity: .72; }
        &[data-done=true] > * { text-decoration: line-through; }
    }
    @container (width < 680px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: repeat(${p => Math.max(3, Math.ceil(p.$count / 2))}, minmax(19px, 1fr));
    }
    @container (width < 500px) {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: repeat(${p => Math.max(3, p.$count)}, minmax(23px, 1fr));
    }
`;
