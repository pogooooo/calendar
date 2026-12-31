import styled, { css } from "styled-components";
import { MOBILE } from "@/styles/breakpoints";

const onStone = css`
    --gem-ink: var(--gem-on-stone);
    --gem-muted: #eed8ca;
    --gem-gold: var(--gem-binding);
    color: var(--gem-ink);
    .mt { margin-top: 0; }
    .idx { display:none; }
    .rule { background: linear-gradient(90deg,#ddb786, #e8c48536); }
    em { color: var(--gem-muted); }
    > div[role=button] { color: var(--gem-ink); border-color:#f5cb9f3b; }
    button:focus-visible, [role=button]:focus-visible { outline-color:var(--gem-binding); }
`;

export const Home = styled.div`
    width: min(100%, 1350px);
    margin-inline: auto;
    display: grid;
    grid-template-columns: minmax(385px, 1fr) 1.48fr;
    grid-template-areas: "date extra" "book book" "projects projects";
    gap: 22px 30px;
    padding-block-end: 24px;
    color: var(--gem-ink);
    font-family: ${({ theme }) => theme.fonts.body};
    @media (max-width: 1120px) {
        grid-template-columns: minmax(0,1fr);
        grid-template-areas: "date" "book" "extra" "projects";
        gap: 16px;
    }
`;

export const Header = styled.header`
    grid-area: date;
    min-width:0;
    align-self:center;
`;

export const Almanac = styled.div`
    --dial: clamp(98px, 9.1vw, 136px);
    display:grid;
    grid-template-columns: var(--dial) minmax(0,1fr);
    grid-template-areas: "dial title" "dial nav" "dial foot" "ribbon ribbon";
    align-items:center;
    gap: 6px 22px;
    color:var(--gem-on-stone);
    padding:6px 0 0 6px;
    nav { grid-area:nav; }
    [data-home-nav] { flex-wrap:wrap; }
    [data-home-nav] > button, [data-home-nav] > div > button {
        background:var(--gem-medallion); border:1px solid #d6b28099;
        color:var(--gem-on-stone); border-radius:8px;
    }
    [data-home-nav] > button:has(svg) { background:none; border:0; color:var(--gem-binding); box-shadow:none; }
    @media (max-width: 1120px) {
        grid-template-columns:var(--dial) 1fr auto;
        grid-template-areas:"dial title nav" "dial foot nav" "dial ribbon ribbon";
    }
    ${MOBILE} {
        --dial:clamp(70px,20vw,94px);
        gap:8px 14px; padding:6px;
        grid-template-columns:var(--dial) minmax(0,1fr);
        grid-template-areas:"dial title" "dial foot" "nav nav" "ribbon ribbon";
        [data-home-nav] {justify-content:center;}
    }
`;

export const DateTitle = styled.div`
    display:contents;
    > span {
        position:relative; grid-area:dial; width:var(--dial); aspect-ratio:1; border-radius:50%;
        display:grid; align-content:center; justify-items:center; gap:2px;
        border:1px solid var(--gem-binding);
        outline:1px solid #dcb887b3; outline-offset:4px;
        box-shadow:inset 0 0 0 5px #25142d, inset 0 0 0 6px var(--gem-binding), 0 3px 16px #140e29;
        background:var(--gem-leaf) center / cover, #fff3eb;
        color:#341d39;
    }
    > span::before {
        content:""; position:absolute; inset:-8px; pointer-events:none;
        background: url('/themes/amethyst/bead.webp') center top / 23% auto no-repeat,
            url('/themes/amethyst/pin.webp') center bottom / 14% auto no-repeat;
    }
    strong {font: 500 calc(var(--dial) * .35)/1 Georgia, serif;}
    small {font:600 clamp(.65rem,.8vw,.78rem)/1.4 ${p=>p.theme.fonts.body};}
    > div {grid-area:title; font-weight:600;}
    em {font:italic clamp(24px,2vw,33px)/1.25 Georgia,serif; color:var(--gem-binding); margin-inline-start:12px;}
    ${MOBILE} { em { display:block; margin:3px 0 0; } }
`;

export const MonthRibbon = styled.div`
    grid-area: ribbon;
    position: relative;
    min-width: 0;
`;

export const RibbonTrack = styled.div`
    min-width: 0;
    display: flex;
    gap: clamp(2px, .38vw, 5px);
    height: 15px;
    align-items: end;
    --ribbon-duration: 300ms;
    html[data-theme-motion="gentle"] & { --ribbon-duration: 160ms; }

    i {
        position: relative;
        flex: 1;
        min-width: 0;
        height: calc(5px + 2px * var(--load, 0));
        border-radius: var(--gem-radius);
        background: #e5c4b86b;
        transition: height var(--ribbon-duration) ease-out;
    }
    i::after {
        content: "";
        position: absolute;
        inset: auto 0 0;
        box-sizing: border-box;
        height: max(16px, 100%);
        border: 1px solid transparent;
        border-radius: 4px;
        background: var(--gem-action);
        opacity: 0;
        transform: scaleY(.35);
        transform-origin: bottom;
        transition: opacity var(--ribbon-duration) ease, transform var(--ribbon-duration) cubic-bezier(.22, .82, .25, 1);
    }
    [data-active]::after {
        opacity: 1;
        transform: scaleY(1);
    }
    [data-marked] { box-shadow: 0 -2px var(--gem-gold); }
    [data-today]::before {
        content: "";
        position: absolute;
        inset: auto 23% -4px;
        height: 2px;
        border-radius: 999px;
        background: var(--gem-gold);
    }
    html[data-theme-mode="dark"] & i {
        background: color-mix(in srgb, var(--gem-ink) 27%, var(--gem-surface));
    }
`;

export const ReadingGrid = styled.div`
    grid-area: book;
    position: relative;
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    border:1px solid var(--gem-binding);
    border-radius: 20px 8px 20px 8px;
    background: var(--gem-vellum);
    box-shadow: 0 6px 20px #0e091c52, inset 0 0 0 4px #b78f6224;
    &::before {
        content:""; pointer-events:none; position:absolute; inset:0; z-index:1;
        background:url('/themes/amethyst/bezel.webp') center / 100% 100% no-repeat;
    }
    &::after {
        content:""; position:absolute; z-index:2; top:0; bottom:0; left:50%; width:22px;
        translate:-50%; pointer-events:none;
        background:url('/themes/amethyst/pin.webp') center / contain no-repeat,
            linear-gradient(90deg,transparent,#6b4f5925 30%,#f5d9ae 45%,#9a7354 50%,#ffe1b3 55%,#8c676632 70%,transparent);
    }
    > * {
        min-width:0;
        min-height:0;
        padding:clamp(18px,2vw,30px);
        display:flex; flex-direction:column;
    }
    [data-home-section-head] {border-bottom:1px solid #b89a765e;padding-bottom:10px;}
    [data-home-section-head] .hr { height:1px; background:linear-gradient(90deg,#cbad7ea3,transparent); }
    [data-home-section-head] .hr::before {content:""; display:block; width:44px; height:19px; translate:0 -9px; background:url('/themes/amethyst/bead.webp') center/contain no-repeat;}
    [data-home-row] { min-height:42px; }
    [data-home-quick] {border-radius:9px;}
    @media (min-width: 761px) {
        > * {min-height: clamp(320px,46vh,490px);}
        > * > div:last-child { max-height:clamp(265px,41vh,530px); overflow:auto; }
    }
    ${MOBILE} {
        grid-template-columns:minmax(0,1fr); gap:16px; background:none; border:0; box-shadow:none;
        &::before, &::after { content:none; }
        > * {background:var(--gem-vellum);border:1px solid var(--gem-binding);border-radius:15px 6px; padding:16px;}
        [data-home-row] {min-height:46px;}
    }
`;

export const Collections = styled.aside`
    grid-area:extra;
    display:grid;
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap:clamp(18px,2.5vw,38px);
    > section {
        ${onStone}
        min-width:0;
        max-height:188px;
        overflow:auto;
        padding:4px 6px;
    }
    > section > div:first-child {margin:0 0 6px;}
    > section > div:first-child > button:last-child {
        color:var(--gem-binding); border:1px solid #f4d6a577; background:var(--gem-medallion);
    }
    > section > div:not(:first-child) {color:var(--gem-on-stone); border-color:#ffecd629;}
    > section > div:not(:first-child) :is(span,em) {color:inherit;}
    > section:last-child [role=button] > span:first-child {
        background:url('/themes/amethyst/pin.webp') center/contain no-repeat;
        width:22px;height:29px;flex:none;
        svg {display:none;}
    }
    [data-motion-mark] {border:1px solid #d9b47f9c;}
    [data-motion-mark][data-done] {background:var(--gem-leaf) center/cover;}
    ${MOBILE} {
        grid-template-columns:minmax(0,1fr);
        > section {max-height:none; border-top:1px solid #d6b88f55;padding:12px 2px;}
    }
`;

export const Projects = styled.section`
    ${onStone}
    grid-area: projects;
    display:grid; gap:8px 28px; align-items:center;
    grid-template-columns:auto repeat(2,minmax(0,1fr));
    > button {margin:0;}
    > [role=button] {margin:0;min-height:48px; padding-inline-start:42px; position:relative;}
    > [role=button]::before {
        content:""; position:absolute; left:0; top:50%; translate:0 -50%; width:34px; height:30px;
        background:url('/themes/amethyst/bead.webp') center/contain no-repeat;
    }
    > [role=button] :is(span,em) { color:var(--gem-on-stone); }
    > [role=button] i { height:7px; border:1px solid #deb98385; background:#180e2766; border-radius:5px; }
    > [role=button] i b {background:var(--gem-leaf) center/cover;}
    @media(max-width:940px){grid-template-columns:minmax(0,1fr);}
`;
