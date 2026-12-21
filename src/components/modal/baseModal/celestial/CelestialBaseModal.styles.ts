import { field } from "@/styles/celestial/controls";
import { celestialOnly, star4Mark } from "@/styles/celestial/ornaments";
import { withAlpha } from "@/styles/color";
import styled, { css } from 'styled-components';
import { motion } from 'framer-motion';
import { SAFE_B, SAFE_T } from '@/styles/breakpoints';

export const Masthead = styled.div`
    flex: none;
    margin: 9px 20px 0;
    pointer-events: none;
    color: var(--control-ink, ${p => p.theme.colors.primary});

    .ce-crown {
        display: flex;
        align-items: center;
        gap: 9px;
    }
    .ce-crown::before, .ce-crown::after {
        content: "";
        flex: 1;
        height: 1px;
        background: currentColor;
        opacity: .34;
    }
    @media (max-height: 520px) {
        margin-top: 5px;
        .ce-crown svg { height: 16px; }
    }
`;

export const Overlay = styled(motion.div)`
    position: fixed;
    top: 0; left: 0; width: 100vw; height: 100vh;
    /* 폰 주소창·자판만큼 줄어드는 높이. 지원하지 않는 곳은 윗줄이 받친다 */
    height: 100dvh;
    background-color: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(6px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;

    /* 폰에서는 아래에서 올라오는 시트로 띄운다. 손가락이 닿는 자리에 단추가 오고,
       짧은 내용일 때 텅 빈 화면 하나를 통째로 쓰지 않는다. */
    @media (max-width: 768px) {
        align-items: flex-end;
        justify-content: stretch;
    }
`;

export const Container = styled(motion.div)<{ $maxWidth: string }>`
    /* 위젯 창에서도 읽히도록 불투명 배경.
       위젯은 surface를 transparent로 덮어쓰지만, 모달은 baseColors를 복원해 쓰므로 여기선 surface로 충분하다 */
    background-color: ${(props) => props.theme.colors.surface} !important;
    backdrop-filter: blur(14px);
    width: 90%;
    max-width: ${(props) => props.$maxWidth};
    max-height: 85vh;
    border: 1px solid ${(props) => props.theme.colors.primary};
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    &:focus { outline: none; }

    @media (max-width: 768px) {
        width: 100%;
        max-width: none;
        /* 내용만큼만 자라고, 길면 이 선에서 멈춰 안에서 굴린다.
           위를 조금 남겨 뒤 화면이 비쳐야 시트라는 게 읽힌다. 상태 표시줄(시계) 밑으로는 들어가지 않는다. */
        max-height: min(92%, calc(100% - ${SAFE_T} - 12px));
        height: auto;
        border: none;
        border-top: 1px solid ${(props) => props.theme.colors.primary};
        box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.45);
        padding-bottom: ${SAFE_B};
    }

    /* 키 작은 창(데스크톱 위젯 등)에서는 창 높이를 다 쓴다 — 85vh 로 두면 320px 위젯에서 시트가 더 작아진다 */
    @media (max-height: 520px) {
        max-height: calc(100% - 8px);
    }
    && input[type="date"] {
        ${field}
    }

    /* Keep the paper continuous through text fields. A small inset mark tracks focus. */
    &&&& :is(input:not([type]), input:is([type="text"], [type="search"], [type="email"], [type="password"], [type="tel"], [type="url"], [type="number"]), textarea):not(:where([data-ocean-todo] *, html[data-presentation="mobile-app"] [data-ocean-sheet] *)) {
        border: 0 !important;
        box-shadow: none !important;
        outline: none !important;
        background: transparent !important;
        caret-color: ${p => p.theme.colors.text};
        &:focus {
            background: linear-gradient(var(--field-focus-edge), var(--field-focus-edge)) left 2px center / 1px 56% no-repeat !important;
        }
        &[aria-invalid="true"] {
            background: linear-gradient(${p => p.theme.colors.error}, ${p => p.theme.colors.error}) left 2px center / 1px 56% no-repeat !important;
        }
        &[data-autofocus]:is(:focus, [aria-invalid="true"]) {
            background-position: left bottom !important;
            background-size: 2rem 1px !important;
        }
        @media (forced-colors: active) {
            outline: 1px solid GrayText !important;
            &:focus { outline-color: Highlight !important; }
        }
    }

    ${celestialOnly(css`
        --modal-divider: ${p => withAlpha(p.theme.colors.primary, .28)};
        border-color: var(--modal-divider);
        box-shadow: 0 8px 22px rgb(0 0 0 / 22%);

        @media (max-width: 768px) {
            border-top-color: var(--modal-divider);
            box-shadow: none;
        }

        && :is([data-text-button], .close-btn) {
            border-color: var(--modal-divider);
            box-shadow: none;
            &:hover:not(:disabled) { border-color: var(--modal-divider); box-shadow: none; }
            &:focus-visible { outline-width: 1px; outline-offset: 2px; }
            @media (hover: hover) {
                &[type="submit"]:hover:not(:disabled) { filter: brightness(1.06); }
            }
        }

        [data-modal-actions] {
            position: relative;
            border-top-color: var(--modal-divider);
            &::before {
                content: "";
                position: absolute;
                inset: -5px auto auto calc(50% - 4px);
                pointer-events: none;
                ${star4Mark("8px")}
                color: var(--control-ink, ${p => p.theme.colors.primary});
            }
        }
    `)}
`;
