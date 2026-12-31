import styled from "styled-components";

export const Dial = styled.div`
    flex: none;
    width: clamp(58px, 9vh, 78px);
    aspect-ratio: 1;
    position: relative;
    display: grid;
    place-items: center;
    background: var(--gem-medallion);
    border-radius:50%;
    box-shadow: 0 2px 5px #1d132864;
    svg { position:absolute; inset:0; width:100%; height:100%; fill:none; stroke:#efc88c; }
    path { fill:#ffecd3; stroke-width:.5; }
    b { font: 500 clamp(.75rem,1.85vh,1rem)/1 Georgia,serif; color:#fff9f3; text-shadow:0 1px 3px #100817; }
    html[data-theme-motion="full"] & circle { transition:stroke-dasharray 380ms ease-out; }
    html[data-theme-motion="gentle"] & circle { transition:stroke-dasharray 150ms ease-out; }
    @media (prefers-reduced-motion:reduce) { &&& circle {transition:none;} }
`;
