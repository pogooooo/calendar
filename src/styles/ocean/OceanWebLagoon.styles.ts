import { css } from 'styled-components';
import { control, entryPalette, glass, primary } from './OceanEntryGlass.styles';
import { lagoonMaterials } from './lagoonMaterials';

/* Keep the large WebGL scene visible through the workspace. The material on
   controls uses the same water map as the phone, without moving the text. */
const action = css`
    ${primary}
    background: var(--lagoon-water-still) 64% 52% / cover #086978;
    background-blend-mode: soft-light;
    &:enabled:hover { background-color: #007682; }
`;

const illuminated = css`
    background: var(--lagoon-shade), var(--lagoon-water) 68% 48% / cover var(--lagoon-water-base);
    background-blend-mode: var(--lagoon-water-blend);
    animation: var(--lagoon-drift, none);
    color: var(--lagoon-heading-ink);
    box-shadow: inset 0 1px 0 var(--lagoon-rim), inset 0 -1px 0 var(--entry-line);
`;

export const webLagoon = css`
    ${lagoonMaterials}
    ${entryPalette}
    --ocean-today: ${p => p.theme.mode === 'dark' ? '#ffdda7' : '#91441b'};
    [data-app-shell] [data-workspace-heading] {
        min-height: 38px;
        padding: 0 10px 9px;
        gap: clamp(12px, 2vw, 28px);
        .eyebrow { display: none; }
        h1 { margin: 0; font: 700 1.35rem/1.25 ${p => p.theme.fonts.body}; letter-spacing: -.025em; }
        .key { color: var(--lagoon-heading-ink); font-size: .78rem; font-weight: 550; }
        .key .today { font: italic 19px/1 Georgia,serif; width: auto; height: auto; color: var(--ocean-today); border: none; }
        .key .selected { border-radius: 5px; background: var(--lagoon-selected); box-shadow: inset 0 0 0 1px var(--control-ink); }
        .key .streak { height: 2px; width: 21px; background: #d0fffb; box-shadow: 0 0 0 1px #098b8b, 0 0 6px #00fff0; border-radius: 4px; }
        > button { ${action} min-height: 36px; padding: 6px 16px; border-radius: 13px; }
    }

    [data-app-shell] :is([data-lagoon-heading="page"],[data-lagoon-heading="date"]) {
        ${illuminated}
        border-radius: 16px;
        padding: 10px 14px;
        box-sizing: border-box;
    }
    [data-app-shell] :is([data-calendar-navigation] > button, [data-home-nav] > button,
        [data-lagoon-heading='page'] button:not([role='tab'],[data-lagoon-action='primary'],[data-create-action],[data-lagoon-action='danger']),
        [data-calendar-header] button[aria-expanded], [data-day-actions] button[aria-expanded],
        [data-mobile-calendar] [data-calendar-add]),
    :is([data-app-shell],[role='dialog']) button[aria-haspopup='listbox'],
    [role='listbox'] [role='option'][aria-selected='true'],
    [data-timezone-control] > button,
    :is([role='dialog'], [role='alertdialog'], [data-theme-layout='ocean-challenge']) button:is([data-lagoon-action='field'], [data-lagoon-action='default']),
    [data-anniversary-date] > button {
        ${control}
        transition: background-color .2s, box-shadow .2s;
        &:enabled:hover, &[aria-expanded="true"] {
            background-color: var(--lagoon-selected);
            box-shadow: inset 0 1px 0 var(--lagoon-rim), inset 0 0 0 1px var(--lagoon-edge), 0 2px 7px #05434b20;
        }
    }
    [data-app-shell] [data-calendar-navigation] > button {
        min-height: 34px;
        border-radius: 12px;
        &.nav-btn { display: grid; place-items: center; min-width: 34px; padding: 0; }
        &:disabled { opacity: .66; }
    }
    [role='listbox'] { background-color: var(--lagoon-paper); border-color: var(--lagoon-edge); }
    [role='dialog'] [data-lagoon-heading='editor'] {
        ${illuminated}
    }
    [data-app-shell] [data-ocean-field],
    [role="dialog"] :is(input:not([type]),input[type="text"],input[type="search"],input[type="number"],input[type="email"],input[type="password"],textarea):not([role="combobox"]) {
        background: var(--entry-input);
        color: var(--lagoon-heading-ink);
        box-shadow: inset 0 0 0 1px var(--entry-line);
        border-radius: 11px;
        &::placeholder { color: var(--lagoon-placeholder); }
        &:focus { box-shadow: inset 0 0 0 1px var(--control-ink); }
    }
    :is([role="dialog"],[role="alertdialog"],[data-theme-layout="ocean-challenge"]) button[data-lagoon-action="primary"],
    [role="dialog"] button[type="submit"]:not([data-lagoon-action="danger"]),
    [data-app-shell] [data-lagoon-heading='page'] button:is([data-lagoon-action='primary'],[data-create-action]) {
        ${action}
    }
    [data-app-shell] [data-theme-layout="ocean-home"] > section,
    [data-app-shell] [data-theme-layout="ocean-home"] > div > section {
        background: color-mix(in srgb, var(--lagoon-paper) 66%, transparent);
        backdrop-filter: blur(10px) saturate(1.12);
    }
    [data-app-shell] button[data-home-row] { padding-inline: 11px; }
    [data-app-shell] [data-home-row] + [data-home-row] { margin-top: 6px; }
    [data-app-shell] [data-lagoon-heading='date'] {
        padding: 5px 8px;
        [data-home-nav] {
            height: auto;
            min-height: 34px;
            > button, > div button { min-height: 34px; height: 34px; }
            > div button {
                color: var(--lagoon-heading-ink);
                border: none; box-shadow: none; background: transparent;
                font-size: .95rem; font-weight: 650;
            }
        }
    }
    [data-app-shell] [data-settings-heading] {
        border-bottom-left-radius: 0; border-bottom-right-radius: 0;
        padding-inline: 24px;
        p { overflow-wrap: break-word; word-break: keep-all; }
    }
    [data-app-shell] :is([data-home-row],[data-day-todo-row]) {
        background: var(--lagoon-home-bar);
        color: var(--lagoon-bar-ink);
        box-shadow: var(--lagoon-home-edge);
        border-radius: 12px;
        transition: background-color .18s, box-shadow .18s;
        &:hover, &:focus-within { background-color: var(--lagoon-bar); box-shadow: var(--lagoon-bar-edge); }
    }
    [data-app-shell] :is(form[data-home-quick],[data-calendar-panel="task"] form) {
        ${glass}
        display: flex;
        align-items: center;
        padding: 4px 4px 4px 14px;
        gap: 5px;
        border-radius: 16px;
        .dot { display:none; }
        input {
            min-width: 0; flex: 1; height: 36px; padding: 0;
            background: transparent; box-shadow: none; color: inherit; border: 0;
            &::placeholder {color:var(--lagoon-placeholder);}
        }
        &:focus-within { box-shadow: inset 0 0 0 1px var(--control-ink); }
        button {
            ${control}
            margin: 0; width: 36px; height: 36px; flex: 0 0 36px; padding: 0;
            display: grid; place-items: center;
        }
        button[type='submit'] { ${action} }
    }
    [data-app-shell] [data-calendar-panel='memo'] {
        ${glass}
        border-radius: 14px;
        textarea {
            --leading: 1.85em;
            margin: 0 12px; width: calc(100% - 24px);
            padding: 0; border: 0; border-radius: 0; box-shadow: none;
            color: var(--lagoon-ink); line-height: var(--leading);
            background: linear-gradient(to top, var(--entry-line) 1px, transparent 1px) 0 0 / 100% var(--leading) local;
        }
        &:focus-within { box-shadow: inset 0 0 0 1px var(--control-ink); }
        [data-memo-status] { color: var(--lagoon-placeholder); }
    }
    @media (max-width:768px) {
        [data-app-shell] [data-lagoon-heading="calendar"] { ${illuminated} padding: 6px; border-radius: 16px; }
        [data-app-shell] [data-calendar-navigation] > button { min-height: 40px; }
        [data-app-shell] [data-calendar-header] { min-height: 0; padding: 0; display: flex; gap: 4px; align-items: center; }
        [data-app-shell] [data-mobile-calendar] [role='tablist']::before {
            background: var(--lagoon-control) var(--lagoon-glass);
            background-blend-mode: var(--lagoon-control-blend);
        }
        [data-calendar-header] [data-calendar-decoration] {display: none;}
        [data-calendar-header] [data-calendar-navigation] { flex: 1; gap: 2px; }
        [data-calendar-header] [data-calendar-navigation] > button:last-child { margin-left: auto; }
        [data-day-peek-list] { background: color-mix(in srgb,var(--lagoon-paper) 76%,transparent); border-radius: 16px; }
    }
    @media (hover:hover) {
        :is([data-workspace-heading],[data-home-quick],[role='dialog']) button:enabled:hover { filter: brightness(1.06); }
    }
`;
