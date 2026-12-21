/** Ocean 일정 편집기 */
import styled from "styled-components";
import * as C from "../celestial/CelestialTodoModal.styles";
import { hairline, ink, surface } from "@/styles/ocean/water";
import { MOBILE } from "@/styles/breakpoints";
import { SHEET_TALL, field, fieldLabel, footRule, ghostIcon, headRule, menuRow, sheetFill, sheetFootBg, switch36, titleType } from "../../baseModal/ocean/oceanLayer";

export * from "../celestial/CelestialTodoModal.styles";

/** 서식 — 시트 높이를 다 채운다 */
export const FormWrapper = styled(C.FormWrapper)`
    ${sheetFill}
    --editor-water: var(--lagoon-water-still, url('/themes/ocean/${p => p.theme.mode === "dark" ? "shore-dark" : "widget-lagoon"}.webp'));
    --editor-ink: ${p => p.theme.mode === "dark" ? "#effffd" : "#103e49"};
    --editor-muted: ${p => p.theme.mode === "dark" ? "#add1ce" : "#40666f"};
    --editor-tint: ${p => p.theme.mode === "dark" ? "#0c3239" : "#e0f7f6"};
    --editor-edge: ${p => p.theme.mode === "dark" ? "#a5efed38" : "#1b646e40"};
    --editor-current: ${p => p.theme.mode === "dark" ? "#68e4da" : "#00757c"};

    /* A single field treatment for typing, choosing an option and picking a time. */
    && :is(input.title-input, input[type="text"], input[type="number"], textarea, button[aria-haspopup="listbox"], button[data-lagoon-action="field"]) {
        box-sizing: border-box;
        min-height: 40px;
        border: 1px solid var(--editor-edge);
        border-radius: 12px;
        color: var(--editor-ink);
        background: linear-gradient(168deg, #ffffff14, transparent 56%),
            color-mix(in srgb, var(--editor-tint) 76%, transparent);
        box-shadow: inset 0 1px 0 #ffffff24;
        transition: background-color .16s, border-color .16s;
        &::placeholder { color: var(--editor-muted); opacity: 1; }
        &:hover { background-color: var(--editor-tint); }
        &:focus, &[aria-expanded="true"] {
            background-color: var(--editor-tint);
            background-image: linear-gradient(var(--editor-current),var(--editor-current));
            background-repeat: no-repeat;
            background-position: center bottom;
            background-size: calc(100% - 24px) 1px;
        }
    }
    && :is(textarea, input[type="text"]) { padding: 10px 12px; }
    && input[type="number"] { min-height: 36px; }
    &&[data-todo-form] textarea { min-height: 86px; }
    && :is(input, textarea)[aria-invalid="true"] { border-color: ${p => p.theme.colors.error}; }
    @media (forced-colors: none) {
        && :is(input, textarea):focus-visible { outline-color: transparent; }
    }
    @media (forced-colors: active) {
        && :is(input, textarea):focus { outline: 1px solid Highlight; }
    }
    && button[data-lagoon-action="field"] {
        font-variant-numeric: tabular-nums;
        justify-content: flex-start;
        white-space: normal;
        text-align: start;
        height: auto;
    }
    && .todo-footer > button[type="submit"] {
        color: #f5fffe;
        background: linear-gradient(102deg,#045362f0,#00666dc9), var(--editor-water) right 60%/cover;
        border: 1px solid #82ece65c;
        box-shadow: inset 0 1px 0 #d3ffff52, 0 2px 6px #062b351a;
        font-weight: 650;
        transition: filter .16s;
        &:enabled:hover { filter: brightness(1.09); }
        &:enabled:active { filter: brightness(.92); }
    }
    html[data-presentation="mobile-app"] && .todo-footer > button[type="submit"] {
        background: var(--lagoon-control) var(--lagoon-primary-glass);
        background-blend-mode: soft-light;
    }

    html[data-presentation="mobile-app"] && {
        .todo-extra summary:not([hidden]) {
            list-style: none;
            display: grid;
            align-items: center;
            grid-template-columns: minmax(0, 1fr) 24px;
            padding-inline: 4px;
            &::-webkit-details-marker { display: none; }
            &::after {
                content: "";
                grid-area: 1 / 2 / 3;
                justify-self: center;
                width: 7px;
                height: 7px;
                border: solid currentColor;
                border-width: 0 1.5px 1.5px 0;
                transform: rotate(45deg);
            }
        }
        .todo-extra[open] summary::after { transform: rotate(225deg); }
        .todo-extra summary span { grid-column: 1; margin-left: 0; }
    }

    /* In a widget keep both time edges above the fold. Let short windows
       scroll as a whole, reserving the bottom edge for the save action. */
    &[data-ocean-widget-editor] {
        scroll-padding-bottom: 72px;
        [data-todo-scroll] {
            padding: 10px 16px;
            gap: 8px;
            scroll-padding-block: 10px;
        }
        [data-todo-category] { min-width: 0; }
        .todo-extra > div { padding-inline: 0; }
        [data-todo-all-day] { padding: 0; }
        [data-todo-all-day] > label:first-child { min-width: 0; }
        [data-todo-scroll] > div:has(> button[data-lagoon-action="field"]) {
            padding: 0;
            @media (min-width: 318px) {
                flex-direction: row;
                align-items: center;
                label { min-width: 5.5em; }
                button { min-width: 0; flex: 1; }
            }
        }
        @media (min-width: 318px) {
            [data-todo-scroll] {
                display: grid;
                align-items: center;
                align-content: start;
                grid-template-columns: minmax(0, 1fr) auto;
                grid-auto-rows: max-content;
                column-gap: clamp(8px, 3vw, 16px);
            }
            [data-todo-scroll] > :not([data-todo-category], [data-todo-all-day]) { grid-column: 1 / -1; }
        }
        @media (max-height: 360px) {
            [data-lagoon-heading="editor"] { padding-block: 6px; }
            [data-todo-scroll] { padding-block: 6px; row-gap: 5px; }
            .todo-footer { padding-block: 6px; }
        }
        .todo-extra summary {
            padding: 10px 0;
            border-top: 1px solid var(--editor-edge);
            color: var(--editor-ink);
            cursor: pointer;
            font-weight: 600;
            line-height: 1.6;
        }
        .todo-extra summary::marker { color: var(--editor-current); }
        .todo-extra summary span {
            margin-left: 10px;
            display: inline-block;
            font-size: .8rem;
            color: var(--editor-muted);
            font-weight: 400;
        }
        @media (max-width: 317px) {
            [data-todo-scroll], .todo-footer { padding-inline: 10px; }
            .todo-extra > div, .repeat-header { flex-wrap: wrap; gap: 6px; padding-inline: 0; }
            .todo-extra > div > :is(input[type="text"],div) { flex-basis: 100% !important; }
        }
        @media (max-height: 260px) { .todo-footer { position: static; } }
    }
`;

/** 칸 바탕 — 손이 가도 흰 면 그대로 (뼈대가 거는 금빛 물을 지운다) */
const fieldBg = (p: { theme: { mode: string } }) => (p.theme.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "rgba(255, 255, 255, 0.9)");

export const Header = styled(C.Header)`
    padding: 14px 12px 12px 20px;
    background: linear-gradient(100deg, color-mix(in srgb, var(--editor-tint) 96%, transparent),
        color-mix(in srgb, var(--editor-tint) 72%, transparent)), var(--editor-water) center 46%/cover;
    border-radius: 0;
    ${headRule}

    .title-input {
        ${titleType("1rem")}
        margin-right: 8px;
        padding: 8px 12px;
        caret-color: var(--editor-current);
    }

    .close-btn {
        ${ghostIcon("28px")}
        ${MOBILE} { width: 44px; height: 44px; }
    }

    ${MOBILE} { padding: 10px 6px 10px 16px; }
`;

/* 화면이 맨 위 카테고리 칸에 양옆 8px 를 인라인으로 주므로, 줄들도 8px 안쪽에서 시작해 한 줄로 맞춘다 */
export const ScrollBody = styled(C.ScrollBody)`
    gap: 4px;
    padding: 12px 12px 16px;
    background: transparent;

    ${MOBILE} { padding: 10px 8px 14px; }
    ${SHEET_TALL} { flex: 1 1 auto; min-height: 0; }
`;

/** 한 줄 — 상자 없이 이름 + 칸 */
export const FieldRow = styled(C.FieldRow)`
    min-height: 40px;
    /* 굴러가는 몸통(세로 flex)에서 줄어들지 않게 — min-height 를 주면 기본의 "내용보다 작아지지 않음" 이 풀려, 키 작은 화면(폰 자판이 올라온 때)에서 두 줄짜리 칸이 40px 로 눌려 다음 줄과 겹쳤다 */
    flex-shrink: 0;
    padding: 4px 8px;
    border-bottom: none;

    label { ${fieldLabel} min-width: 96px; }

    input[type="text"], input[type="date"], input[type="datetime-local"] {
        ${field}
        padding: 7px 10px;
        text-align: left;
        cursor: text;
        &:hover, &:focus { background-color: ${fieldBg}; }
    }

    ${MOBILE} {
        gap: 6px;
        label { min-width: 76px; }
    }
`;

/** 반복 — "N 일마다" 작은 숫자 칸, 켜면 아래로 조건 카드 */
export const RepeatRow = styled(C.RepeatRow)`
    gap: 8px;
    padding: 4px 8px;
    border-bottom: none;

    label { ${fieldLabel} }

    .repeat-header .repeat-input-group {
        gap: 8px;

        input[type="number"] {
            ${field}
            width: 56px;
            height: 32px;
            padding: 0 6px;
            font-weight: 600;
            font-variant-numeric: tabular-nums;
            color: ${(p) => p.theme.colors.text};
            &:hover, &:focus { background-color: ${fieldBg}; border-bottom: 1px solid ${(p) => ink(p.theme, 0.2)}; }
            &:focus { border-color: ${(p) => p.theme.colors.primary}; }
        }

        span { font-size: 0.8125rem; color: ${(p) => p.theme.colors.textSecondary}; }
    }
`;

/** 반복 조건 — 판 안의 작은 카드 */
export const RepeatConditionBox = styled(C.RepeatConditionBox)`
    ${surface("card")}
    gap: 8px;
    padding: 12px;
    border-radius: 12px;

    .condition-title { font-size: 0.75rem; font-weight: 600; color: ${(p) => p.theme.colors.textSecondary}; }

    input[type="date"], input[type="number"] {
        ${field}
        padding: 8px 10px;
        font-variant-numeric: tabular-nums;
        &:hover, &:focus { background-color: ${fieldBg}; }
        &:focus { border-color: ${(p) => p.theme.colors.primary}; }
    }

    .count-input-group span { font-size: 0.8125rem; }
`;

export const MemoRow = styled(C.MemoRow)`
    gap: 6px;
    padding: 8px 8px 0;

    label { ${fieldLabel} }

    textarea {
        ${field}
        min-height: 84px;
        padding: 9px 10px;
        &:focus { background-color: ${fieldBg}; }
    }
`;

/* 옛 고르기 조각 — 지금 창은 Select 를 쓰지만 이름은 남아 있다. 남는 동안에도 같은 결로 */
export const DropdownHeader = styled(C.DropdownHeader)`
    ${field}
    padding: 8px 10px;
    &:hover { border-color: ${(p) => ink(p.theme, 0.2)}; }
`;

export const DropdownList = styled(C.DropdownList)`
    ${surface("float")}
    position: absolute;
    padding: 4px;
    border-radius: 12px;
`;

export const DropdownItem = styled(C.DropdownItem)`
    ${menuRow}
    border-bottom: none;
`;

export const ColorDot = styled(C.ColorDot)`
    width: 8px;
    height: 8px;
    box-shadow: none;
`;

export const ToggleSwitch = styled(C.ToggleSwitch)`${switch36}`;

/** 바닥 — 위에 머리카락 선, 단추는 오른쪽. 붙은 바닥(키 작은 창)에서 뒤가 비치지 않게 판과 같은 색 */
export const Footer = styled(C.Footer)`
    ${footRule}
    padding: 12px 16px;
    background-color: ${(p) => p.theme.colors.surface};
    ${sheetFootBg}

    ${MOBILE} { padding: 10px 16px; }

    /* 붙은 바닥은 위 칸과 겹쳐 보이므로 선을 조금 더 */
    @media (max-height: 520px) { border-top-color: ${(p) => hairline(p.theme, true)}; }
`;
