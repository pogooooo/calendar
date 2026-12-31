import styled, { keyframes } from "styled-components";

const drift = keyframes`
    0%, 100% { transform: translate(-3px, 0); }
    32% { transform: translate(1px, -2px); }
    63% { transform: translate(4px, 1px); }
`;
export const Water = styled.span`
    display:inline-flex; align-items:center; flex:none; gap:1.5px;
    pointer-events:auto; position:relative; z-index:1;
    --size:clamp(10px, 1.5cqw, 14px);
    &[title] { cursor:help; }
    &[data-free] {
        position:absolute; bottom:6px; left:var(--anchor); --size:clamp(12px, 1.65cqw, 17px);
    }
    b { width:var(--size); aspect-ratio:1; position:relative; display:block; }
    b::before { content:""; position:absolute; inset:-24%; background:var(--lens) center/contain no-repeat; }
    b + b { width:calc(var(--size) * .52); top:var(--offset); }
    [data-month-cell]:is(:hover,:focus-within) &[data-free] { animation-play-state:paused !important; }
    @media(prefers-reduced-motion:no-preference) {
        html[data-theme-motion="full"] [data-month-cell] &[data-free] {
            animation: ${drift} var(--time) ease-in-out var(--phase) infinite;
        }
        html[data-theme-motion="gentle"] [data-month-cell] &[data-free] {
            animation: ${drift} calc(var(--time) * 1.6) ease-in-out var(--phase) infinite;
        }
    }
`;

export const DayGlass = styled.span`
    position:absolute; inset:0; pointer-events:none; border-radius:inherit;
    box-shadow:0 1px 2px #09364640, 0 2px 4px #0c384320, inset 0 1px 1px #d8fff947;
    &::before, &::after {
        content:""; position:absolute; inset:0; border-radius:inherit; padding:2px;
        mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); mask-composite:exclude;
        background:conic-gradient(from -31deg,#efffffbc,#eafcff1c 38deg,#07586c8c 70deg,#caffeac2 83deg,#c0fffc23 96deg,#09435083 122deg,#b4e6e029 155deg,#fcffffbe 168deg,#defffe12 214deg,#07586c8c 252deg,#f3ffffae 280deg,#f9ffff37 295deg,#09435083 314deg,#edffffe3 338deg,#efffffbc);
    }
    &::after { padding:1px; background:linear-gradient(139deg,#fff,#fff7 31%,#b6f9fada 42%,#0f647459 58%,#faffffed 80%,#fff); }
`;

export const Key = styled.footer`
    display:flex; align-items:center; flex-wrap:wrap; column-gap:10px;
    flex:none; padding:9px 6px 3px; font-size:.75rem; color:var(--lagoon-heading-ink);
    border-top:1px solid var(--entry-line);
    i { width:14px; height:12px; border-radius:4px; border:1px solid; background:var(--lagoon-selected); }
`;
