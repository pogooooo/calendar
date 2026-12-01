import { menuFrame, optionRow, chartControl } from "@/styles/celestial/controls";
import styled, { css } from "styled-components";
import { celestialOnly, star4Mark } from "@/styles/celestial/ornaments";

export const SettingsContainer = styled.div`
    position: relative;
    display: inline-flex;
`;

export const SetCategoryButton = styled.button`
    border: none;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 36px;
    min-height: 36px;
    color: ${(props) => props.theme.colors.primary};
    padding: 3px;
    cursor: pointer;

    svg {
        transition: filter 0.25s ease;
    }

    &:hover svg {
        filter: drop-shadow(0 0 3px ${(props) => props.theme.colors.primary});
    }
    ${celestialOnly(css`
        && {
            ${chartControl}
            padding-inline: 6px;
            font-size: 0.72rem;
            white-space: nowrap;
            &[aria-expanded="true"] { box-shadow: inset 0 -1px var(--ce-brass); }
        }
        @media (pointer: coarse) { min-width: 44px; min-height: 44px; }
    `)}
`;

export const SettingsBackdrop = styled.div`
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    z-index: 99;
    cursor: default;
`;

export const SettingsPopover = styled.div<{ $openUp?: boolean }>`
    position: absolute;
    ${(props) => props.$openUp
        ? "bottom: calc(100% + 10px);"
        : "top: calc(100% + 10px);"}
    right: 0;
    width: 220px;
    max-width: calc(100vw - 24px);
    max-height: min(58vh, 420px);
    overflow-y: auto;
    box-sizing: border-box;

    background-color: ${(props) => props.theme.colors.surface};
    border: 1px solid ${(props) => props.theme.colors.primary};
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    font-family: ${(props) => props.theme.fonts.body};

    z-index: 100;
    padding: 0 0 8px;
    color: ${(props) => props.theme.colors.text};

    &::after {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 20px;
        height: 20px;
        background: linear-gradient(315deg, transparent 48%, ${(props) => props.theme.colors.primary} 50%, transparent 52%);
        pointer-events: none;
    }

    .popover-content {
        display: flex;
        flex-direction: column;
    }

    /* Celestial: 모서리의 사선 대신 네 갈래 별 */
    ${celestialOnly(css`
        &::after { top: 6px; left: 6px; ${star4Mark("9px")} color: ${(p) => p.theme.colors.primary}; }
    `)}
    ${menuFrame}
    ${celestialOnly(css`&::after { content: none; }`)}
`;

export const PopoverLabel = styled.div`
    font-family: ${(props) => props.theme.fonts.display};
    font-size: 0.66rem;
    letter-spacing: 2px;
    color: ${(props) => props.theme.colors.textSecondary};
    padding: 12px 14px 7px;
`;

export const MenuItem = styled.button<{ $isSelected: boolean }>`
    border: none;
    color: inherit;
    font-family: inherit;
    text-align: left;
    min-height: 44px;
    position: relative;
    display: flex;
    align-items: center;
    padding: 9px 14px 11px;
    font-size: 0.87rem;
    cursor: pointer;
    user-select: none;
    opacity: ${(props) => props.$isSelected ? 1 : 0.65};
    text-decoration: ${(props) => props.$isSelected ? 'none' : 'line-through'};

    background-color: transparent;
    background-image: linear-gradient(${(props) => props.theme.colors.primary}, ${(props) => props.theme.colors.primary});
    background-repeat: no-repeat;
    background-position: 14px calc(100% - 4px);
    background-size: 0 1px;
    transition: background-size 0.3s ease, opacity 0.25s ease;

    &:hover {
        background-size: calc(100% - 28px) 1px;
    }

    .item-name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    ${optionRow}
    ${celestialOnly(css`
        &::after { content: ""; margin-left: auto; flex: none; width: 9px; height: 9px; border: 1px solid currentColor; border-radius: 50%; }
        &[aria-pressed="true"]::after { background: currentColor; box-shadow: inset 0 0 0 2px var(--ce-night); }
    `)}
`;

export const CategoryColorDot = styled.div<{ $color: string, $isSelected: boolean }>`
    width: 9px;
    height: 9px;
    flex-shrink: 0;
    margin-right: 10px;
    transform: rotate(45deg);
    background-color: ${(props) => props.$isSelected ? props.$color : 'transparent'};
    border: 1px solid ${(props) => props.$isSelected ? props.$color : props.theme.colors.textSecondary};
    transition: background-color 0.25s ease, border-color 0.25s ease;

    /* Celestial: 마름모 대신 동그라미 — 고른 것은 찬 달, 안 고른 것은 빈 고리 */
    ${celestialOnly(css`
        border-radius: 50%;
        transform: none;
    `)}
`;

export const Divider = styled.hr`
    border: none;
    border-top: 1px dashed ${(props) => props.theme.colors.primary}55;
    margin: 6px 14px;
`;
