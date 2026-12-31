import { css } from 'styled-components';

/* Shared material recipes. The still caustics belong to the glass, not the text.
   Motion and press feedback stay with the existing lagoon layer. */
export const glass = css`
    background: linear-gradient(var(--entry-wash), var(--entry-wash)),
        var(--lagoon-water-still) center / cover var(--entry-base);
    background-blend-mode: normal, luminosity;
    border: none;
    border-radius: 20px;
    box-shadow: inset 0 1px 0 var(--entry-light), inset 0 0 0 1px var(--entry-rim),
        inset 0 -1px 1px #12353a35, 0 4px 12px #002d371c;
    color: var(--lagoon-heading-ink);
`;

export const control = css`
    border: 1px solid transparent;
    border-radius: 13px;
    color: var(--lagoon-heading-ink);
    background: var(--lagoon-water-still) center / cover var(--entry-control);
    background-blend-mode: var(--lagoon-control-blend);
    box-shadow: inset 0 1px 0 var(--entry-light), inset 0 0 0 1px var(--entry-rim), 0 1px 2px #0c57532e;
    &[aria-expanded="true"]:not(:focus-visible) { border-color: var(--editor-current, var(--lagoon-edge)); }
    &:focus-visible { outline: 1px solid currentColor; outline-offset: 0; }
`;

export const primary = css`
    background: var(--lagoon-water-still) 54% 52% / 142% auto #087680;
    background-blend-mode: luminosity;
    color: #f4ffff;
    border: none;
    border-radius: 14px;
    box-shadow: inset 0 0 0 1px #96fbf766, inset 0 1.5px 2px #d6fffcad, inset 0 -2px 1px #00283148, 0 2px 6px #00364019;
    font-weight: 680;
    &:disabled { opacity: .57; }
`;

export const entryPalette = css`
    --entry-base: ${p => p.theme.mode === 'dark' ? '#103c48' : '#adede1'};
    --entry-wash: ${p => p.theme.mode === 'dark' ? '#0d3340cf' : '#e0fff4dd'};
    --entry-control: ${p => p.theme.mode === 'dark' ? '#275568' : '#b3dfd9'};
    --entry-input: ${p => p.theme.mode === 'dark' ? '#173e49ca' : '#def8eff0'};
    --entry-light: ${p => p.theme.mode === 'dark' ? '#d6fffda6' : '#fff'};
    --entry-rim: ${p => p.theme.mode === 'dark' ? '#c8faf836' : '#f5fffeae'};
    --entry-line: ${p => p.theme.mode === 'dark' ? '#b3f6f537' : '#15596132'};

`;

export const entryGlass = css`
    ${entryPalette}
    [data-app-shell] [data-mobile-calendar] [data-calendar-add] {
        ${control}
    }
    [data-app-shell] :is(form[data-home-quick], [data-calendar-panel="task"] form) {
        ${glass}
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 5px 5px 5px 16px;
        height: auto;
        border-radius: 18px;
        .dot { display: none; }
        input {
            border: 0;
            box-shadow: none;
            color: inherit;
            background: transparent;
            padding: 0;
            min-width: 0;
            flex: 1;
            height: 44px;
            font: inherit;
            font-size: max(1rem, 16px);
            &::placeholder { color: var(--lagoon-placeholder); opacity: 1; }
            @media (forced-colors: none) { &:focus-visible { outline-style: none; } }
        }
        &:focus-within { box-shadow: inset 0 0 0 1px var(--lagoon-placeholder), 0 4px 12px #002d371c; }
        button {
            ${control}
            display: grid;
            place-items: center;
            flex: 0 0 44px;
            height: 44px;
            width: 44px;
            margin: 0;
            padding: 0;
            svg { width: 19px; height: 19px; }
        }
        button[type="submit"] {
            ${primary}
            background-size: 250% auto;
            background-position: 82% 37%;
            svg { width: 22px; height: 22px; }
        }
    }
    [data-app-shell] [data-calendar-panel="task"] {
        form { margin: 0 8px; }
        > button[aria-expanded] { color: var(--lagoon-heading-ink); }
    }

    [data-app-shell] [data-calendar-panel="memo"] {
        ${glass}
        > button[aria-expanded] {
            padding: 0 16px;
            min-height: 46px;
            gap: 10px;
            font: inherit;
            font-weight: 700;
            background: transparent;
            border: 0;
            color: inherit;
            .chev { order: 2; color: var(--lagoon-placeholder); }
            .label { font-size: 1rem; }
        }
        [data-memo-status] {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: .8rem;
            font-weight: 520;
            color: var(--lagoon-placeholder);
        }
        textarea {
            --leading: 1.85em;
            width: calc(100% - 32px);
            min-height: 0;
            box-sizing: border-box;
            margin: 0 16px;
            padding: 0;
            border: 0;
            border-radius: 0;
            box-shadow: none;
            font-size: max(1rem,16px);
            line-height: var(--leading);
            color: inherit;
            background: linear-gradient(to top, var(--entry-line) 1px, transparent 1px)
                0 0 / 100% var(--leading) local;
            &::placeholder { color: var(--lagoon-placeholder); }
            @media (forced-colors: none) { &:focus { box-shadow: none; outline: none; } }
        }
        &:focus-within { box-shadow: inset 0 0 0 1px var(--lagoon-placeholder); }
        &:has([role="alert"]) { min-height: 210px; }
        [role="alert"] {
            color: ${p => p.theme.mode === "dark" ? "#ffc6bc" : "#922e23"};
            line-height: 1.4;
            font-size: .8rem;
            button { min-height: 44px; font-size: inherit; color: inherit; border-color: currentColor; }
        }
    }

    [role="dialog"][data-entry-panel] {
        ${glass}
        border-radius: 20px 20px 0 0;
        [role="group"] button[data-on="1"], button.ok { ${primary} }
        &[data-entry-panel="time"] {
            > :first-child { margin-top: 0; padding-top: 0; border-top: none; }
            input[inputmode="numeric"] { ${control} min-height: 44px; }
            [role="group"] button[data-on="0"] { ${control} }
            svg[role="slider"] {
                width: min(216px, 100%);
                height: auto;
                .num { font-size: 5.2px; fill: var(--lagoon-heading-ink); }
                .mnum { font-size: 4.2px; fill: var(--lagoon-placeholder); opacity: 1; }
                .num.on { font-weight: 800; font-size: 6px; }
            }
        }
    }
    [role="dialog"][data-ocean-sheet]:has(> [data-mobile-todo]) {
        ${glass}
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;
        overflow: hidden;
    }
    [data-ocean-sheet] form[data-mobile-todo] {
        --gutter: clamp(12px, 4.4vw, 18px);
        [data-lagoon-heading="editor"]:first-child {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 44px;
            padding: 2px var(--gutter) 0;
            background: none;
            border: none;
            box-shadow: none;
            animation: none;
            strong { font-size: 1.125rem; font-weight: 710; }
            .close-btn {
                grid-area: 1 / 2;
                justify-self: end;
                margin-right: -10px;
                background: none;
                border: none;
                box-shadow: none;
                color: var(--editor-muted);
                svg { width: 19px; height: 19px; }
            }
            input.title-input {
                grid-area: 2 / 1 / 3 / -1;
                width: 100%;
                margin: 0;
                padding: 0 13px;
                background: var(--entry-input);
                border: 1px solid var(--entry-rim);
                border-radius: 13px;
                font: 620 max(1.06rem,16px)/1.35 ${p => p.theme.fonts.body};
                &:focus { border-color: var(--editor-current); }
                @media (forced-colors: none) { &:focus-visible { outline: none; } }
            }
        }
        [data-todo-scroll] {
            display: grid;
            grid-template-columns: minmax(0,1fr) auto;
            align-items: center;
            align-content: start;
            gap: 8px 10px;
            padding: 8px var(--gutter) 0;
            > :not([data-todo-category], [data-todo-all-day]) { grid-column: 1 / -1; }
        }
        [data-todo-category] {
            min-width: 0;
            width: fit-content;
            min-inline-size: min(100%, 102px);
            max-width: 100%;
            button[aria-haspopup] { border-radius: 22px; padding-inline: 13px; }
        }
        [data-todo-all-day], [data-todo-edge] {
            flex-direction: row;
            flex-wrap: nowrap;
            align-items: center;
            padding: 0;
            gap: 8px;
            label { min-width: 0; font-size: .875rem; white-space: nowrap; color: var(--editor-muted); }
        }
        [data-todo-all-day] { gap: 6px; }
        [data-todo-edge] {
            display: grid;
            grid-template-columns: auto minmax(0,1fr) auto;
            &:not(:has([data-clock-trigger])) { grid-template-columns: auto minmax(0,1fr); }
            > label { flex: none; min-width: 2.25em; }
            button[data-lagoon-action] {
                width: auto;
                min-width: 0;
                align-self: stretch;
                justify-content: space-between;
                gap: 4px;
                padding: 6px clamp(6px, 2.6vw, 12px);
                font-size: .875rem;
                font-weight: 560;
                svg { flex: none; }
                span { white-space: normal; overflow: visible; overflow-wrap: anywhere; }
            }
            button[data-clock-trigger] {
                min-width: clamp(78px, 26vw, 103px);
                font-size: 1rem;
            }
            @media (max-width: 350px) {
                gap: 6px;
                > label { min-width: 2em; }
                button[data-lagoon-action] { padding-inline: 6px; }
                button[data-lagoon-action] > svg:first-child { display: none; }
                button[data-lagoon-action] span { text-align: center; flex: 1; }
            }
        }
        [data-todo-scroll] button:is([aria-haspopup="listbox"],[data-lagoon-action="field"]) {
            ${control}
        }
        [data-todo-scroll] .todo-extra {
            border: none;
            margin: 0;
            summary:not([hidden]) {
                display: flex;
                flex-wrap: wrap;
                padding-inline: 0;
                align-items: center;
                gap: 4px 9px;
                font-size: .875rem;
                span { margin: 0; font-size: .8rem; color: var(--editor-muted); }
                &::after { transform: rotate(-45deg); margin: 0 4px 0 auto; color: var(--editor-muted); }
            }
            &[open] summary::after { transform: rotate(45deg); }
        }
        .todo-footer {
            padding: 4px var(--gutter) 12px;
            border: 0;
            background: transparent;
            [role="alert"] { color: ${p => p.theme.mode === 'dark' ? '#ffc6bc' : '#922e23'}; }
            button[type="submit"] { ${primary} flex: 1; width: auto; font-size: 1rem; }
        }
    }
`;
