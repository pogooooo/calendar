import styled from "styled-components";
import { withAlpha } from "@/styles/color";

export const Sticker = styled.svg<{ $filled: boolean }>`
    display: block;
    pointer-events: none;

    .paper {
        fill: ${({ theme, $filled }) => $filled
            ? `color-mix(in srgb, ${theme.colors.primary} ${theme.mode === "dark" ? 46 : 87}%, ${theme.colors.background})`
            : theme.colors.surface};
        stroke: ${({ theme, $filled }) => $filled ? theme.colors.primary : withAlpha(theme.colors.textSecondary, 0.67)};
        stroke-width: 1.25;
    }

    .print-line {
        fill: none;
        stroke: ${({ theme, $filled }) => withAlpha($filled ? theme.colors.accent : theme.colors.primary, $filled ? 0.75 : 0.48)};
        stroke-width: 0.9;
        stroke-linecap: round;
    }

    .turn {
        fill: ${({ theme }) => theme.colors.text};
        font-family: ${({ theme }) => theme.fonts.body};
        font-weight: 650;
        font-variant-numeric: tabular-nums;
    }

    .leaf-impression {
        fill: none;
        stroke: ${({ theme }) => theme.colors.primary};
        stroke-width: 2.15;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    .filled-leaf {
        fill: ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 44%, #fff2dc)`};
        stroke: ${({ theme }) => theme.colors.accent};
        stroke-width: 0.9;
        stroke-linejoin: round;
    }

    .leaf-shade { fill: #a2502c2b; }

    .veins {
        fill: none;
        stroke: #743c2b;
        stroke-width: 1;
        stroke-linecap: round;
        stroke-linejoin: round;
    }

    @media (hover: hover) and (pointer: fine) {
        .record-slot:hover:enabled & .paper { stroke: ${({ theme }) => theme.colors.primary}; }
        .record-slot:hover:enabled & .print-line { stroke-width: 1.35; }
    }
`;
