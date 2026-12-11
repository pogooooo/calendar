import styled from "styled-components";

export const Decor = styled.div`
    position: absolute;
    inset: 1px;
    overflow: hidden;
    border-radius: inherit;
    pointer-events: none;
    --lagoon-light: ${p => p.theme.mode === "dark" ? "#a7e6e7" : "#f2fffa"};

    .surface, canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .surface {
        opacity: ${p => p.theme.mode === "dark" ? .50 : .89};
        /* Leave a softer pool behind the labels, with sunlit shelves at opposite edges. */
        mask-image: radial-gradient(ellipse at 41% 42%, #0006 12%, #000a 65%, black 100%);
    }
    .caustics {
        position: absolute; inset: -4%; width: 108%; height: 108%;
        max-width: none; object-fit: cover;
    }
    canvas { visibility: hidden; }
    &[data-renderer="webgl"] canvas { visibility: visible; }
    &[data-renderer="webgl"] .caustics { visibility: hidden; }
    .air-pocket {
        position: absolute; right: -4px; top: 61%; width: clamp(15px, 6%, 30px); aspect-ratio: 1;
        border-radius: 50%;
        background: radial-gradient(ellipse 15% 8% at 31% 18%, var(--lagoon-light), transparent 95%),
            radial-gradient(ellipse 12% 5% at 67% 84%, #c6f0ebba, transparent),
            radial-gradient(closest-side, transparent 73%, #40758029 92%, transparent);
        box-shadow: inset .6px -.8px 1px #bae5e691;
    }
    .air-pocket.small { right: 2.2%; top: 58%; width: 8px; opacity: .77; }
    .meniscus {
        position: absolute; inset: 0; border-radius: inherit;
        background: linear-gradient(99deg, transparent 4%, var(--lagoon-light) 24%, transparent 57%) top / 100% 1px no-repeat,
            linear-gradient(90deg, transparent 48%, var(--lagoon-light) 83%, transparent) bottom / 100% 1px no-repeat;
        opacity: .65;
    }
    .surface-impact {
        position: absolute; border-radius: 50%; width: 68px; height: 59px;
        margin: -29.5px -34px; border: 1px solid var(--lagoon-light);
        box-shadow: inset 0 1px 2px #29838c66; pointer-events: none;
    }
`;
