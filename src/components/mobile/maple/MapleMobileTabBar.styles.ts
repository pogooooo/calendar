/**
 * Maple 의 폰 탭바 — 카드색 띠. 뼈대는 Celestial 과 같으므로 그쪽 것을 통째로 가져오고, 달라지는 것만 덮어쓴다.
 * (여기서 이름을 새로 정의하면 그것이 위의 재수출보다 앞선다 — ES 모듈 규칙)
 *
 * 고른 탭은 공책의 금박 책갈피처럼 테두리를 두른다.
 * 2026-10-15 다시 그리며 위를 찢은 종이 시트·명조 탭 이름을 걷었다 — 작은 명조 글씨가 흐렸다.
 */
import styled, { css } from "styled-components";
import { MOBILE_BREAKPOINT } from "@/styles/breakpoints";
import * as C from "../celestial/CelestialMobileTabBar.styles";
import { withAlpha } from "@/styles/color";
import { bookControlTrim, crest, hair } from "@/styles/maple/ink";

export * from "../celestial/CelestialMobileTabBar.styles";

const dark = (p: { theme: { mode: string } }) => p.theme.mode === "dark";

export const Bar = styled(C.Bar)`
    @media (max-width: ${MOBILE_BREAKPOINT}px) {
        background: ${(p) => p.theme.colors.surface};
        border-top: 1px solid ${(p) => hair(p.theme, dark(p) ? 0.1 : 0.08)};
        box-shadow: 0 -6px 18px -12px ${(p) => withAlpha("#000000", dark(p) ? 0.6 : 0.18)};
    }
`;

export const Tab = styled(C.Tab)`
    gap: 4px;

    span {
        font-size: 0.68rem;
        font-weight: ${(p) => (p.$on ? 600 : 500)};
        letter-spacing: 0;
    }

    svg {
        box-sizing: border-box;
        flex: none;
    }

    &:active { background-color: ${(p) => hair(p.theme, 0.05)}; }
    &::before { display: none; }
    ${p => p.$on && css`
        ${bookControlTrim}
        &::before {
            content: "";
            display: block;
            position: absolute;
            inset: 5px 3px;
            width: auto;
            height: auto;
            margin: 0;
            border: 1px solid ${withAlpha(p.theme.colors.primary, .56)};
            border-radius: 6px;
            background: ${withAlpha(p.theme.colors.primary, dark(p) ? .18 : .09)};
            transform: none;
            pointer-events: none;
        }
        &::after { inset: 8px 6px; opacity: .65; }
        > span, > svg { position: relative; }
    `}

    html[data-presentation="mobile-app"]:not([data-mobile-appearance="rich"]) && {
        &::before { border: 0; }
        &::after { display: none; }
    }
`;

export const SheetBody = styled(C.SheetBody)`
    border-top: none;
    border-radius: 18px 18px 0 0;
    background: ${(p) => p.theme.colors.surface};
    box-shadow: 0 -10px 30px -12px ${(p) => withAlpha("#000000", dark(p) ? 0.6 : 0.22)};
`;

export const SheetHead = styled(C.SheetHead)`
    padding: 16px 18px 12px;
    border-bottom-color: ${(p) => hair(p.theme, dark(p) ? 0.1 : 0.08)};
    font-size: 1rem;
    font-weight: 700;
    letter-spacing: 0;
    color: ${(p) => p.theme.colors.text};

    i {
        ${crest("13px")}
        border: none;
        transform: rotate(-12deg);
        color: ${(p) => p.theme.colors.primary};
    }
`;

export const SheetRow = styled(C.SheetRow)`
    border-bottom-color: ${(p) => hair(p.theme, dark(p) ? 0.08 : 0.06)};
    font-weight: ${(p) => (p.$on ? 600 : 400)};

    &:active { background-color: ${(p) => hair(p.theme, 0.05)}; }
`;
