/**
 * Maple 의 고르기 — 둥근 칸과 깨끗한 차림표 — 뼈대는 Celestial 과 같으므로 그쪽 것을 통째로 가져오고, 달라지는 것만 덮어쓴다.
 * (여기서 이름을 새로 정의하면 그것이 위의 재수출보다 앞선다 — ES 모듈 규칙)
 *
 * 얇은 금박 모서리의 고리, 펼치면 여백선과 줄이 있는 종이 목록.
 * 고른 항목은 색을 옅게 채우고 끝에 단풍잎 도장을 찍는다.
 */
import styled, { css } from "styled-components";
import * as C from "../celestial/CelestialSelect.styles";
import { MOBILE } from "@/styles/breakpoints";
import { withAlpha } from "@/styles/color";
import { bookControlTrim, crest } from "@/styles/maple/ink";
import { chevronMark, dropIn, fieldButton, menuRow, popCard, tint } from "@/components/modal/baseModal/maple/mapleLayer";

export * from "../celestial/CelestialSelect.styles";

export const Trigger = styled(C.Trigger)`
    ${fieldButton}
    gap: 8px;
    min-height: ${(p) => (p.$size === "sm" ? "34px" : "40px")};
    padding: ${(p) => (p.$size === "sm" ? "0 10px" : "0 12px")};
    font-size: ${(p) => (p.$size === "sm" ? "0.8125rem" : "0.875rem")};
    font-weight: 500;
    color: ${(p) => p.theme.colors.text};
    ${bookControlTrim}
    border-color: color-mix(in srgb, var(--maple-control-foil) 56%, transparent);
    border-radius: 6px;

    &:hover:not(:disabled) { border-color: ${(p) => withAlpha(p.theme.colors.text, 0.26)}; }
    &:disabled { opacity: 0.5; }

    &[aria-expanded="true"]:not(:disabled) {
        border-color: var(--field-focus-edge);
        background-color: var(--field-focus-fill);
        box-shadow: none;
    }

    ${MOBILE} { min-height: 44px; }
`;

/** 화살 — 옅은 아래 화살 하나. 열면 뒤집힌다(뼈대) */
export const Chev = styled(C.Chev)`
    ${chevronMark("16px")}
    margin-right: -2px;
    transition: transform 0.18s ease, background-color 0.15s ease;
    ${(p) => p.$open && css`background-color: ${p.theme.colors.primary};`}
`;

export const Menu = styled(C.Menu)`
    ${popCard("12px")}
    position: fixed;
    padding: 5px 6px 5px 12px;
    border-color: ${p => withAlpha(p.theme.colors.primary, .61)};
    border-radius: 6px;
    background-image: linear-gradient(90deg, transparent 7px, ${p => withAlpha(p.theme.colors.primary, .33)} 7px 8px, transparent 8px);
    max-height: 264px;
    animation: ${dropIn} 0.16s cubic-bezier(0.2, 0.8, 0.3, 1) both;
`;

export const Item = styled(C.Item)`
    ${menuRow}
    gap: 10px;
    font-weight: ${(p) => (p.$on ? 600 : 400)};
    color: ${(p) => (p.$on ? p.theme.colors.primary : p.theme.colors.text)};
    background-color: ${(p) => (p.$on ? tint(p.theme, 0.08, 0.14) : "transparent")};
    border-radius: 4px;
    ${p => p.$on && css`
        border-inline-start: 1px solid ${p.theme.colors.primary};
        color: ${p.theme.colors.text};
    `}

    & + & { border-block-start: 1px solid ${p => withAlpha(p.theme.colors.text, .10)}; }
    &:hover { background-color: ${(p) => (p.$on ? tint(p.theme, 0.12, 0.2) : withAlpha(p.theme.colors.text, p.theme.mode === "dark" ? 0.08 : 0.05))}; }
    &:focus-visible {
        outline: 1px solid ${p => p.theme.colors.primary};
        outline-offset: -2px;
        box-shadow: none;
    }

    ${MOBILE} { min-height: 44px; }
`;

/** 색 없는 항목에는 별도의 시작 표식을 두지 않는다. */
export const Diamond = styled(C.Diamond)`
    display: none;
`;

/** 카테고리 색 점 — 바탕과 떨어져 보이게 옅은 테 */
export const Dot = styled(C.Dot)`
    width: 10px;
    height: 10px;
    box-shadow: inset 0 0 0 1px ${(p) => withAlpha(p.theme.colors.text, 0.12)};
`;

/** 고른 줄의 단풍 도장 */
export const Tick = styled(C.Tick)`
    ${crest("14px")}
    font-size: 0;
    color: ${(p) => p.theme.colors.primary};
`;
