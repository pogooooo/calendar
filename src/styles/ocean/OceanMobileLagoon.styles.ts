import { createGlobalStyle, css, keyframes } from 'styled-components';

// The header wash fills its box, so only the oversized water texture drifts.
const tideDrift = keyframes`
    0%, 100% { background-position: 68% 48%; }
    36% { background-position: 78% 62%; }
    73% { background-position: 55% 38%; }
`;

/** Loaded only for the ocean family in the native mobile presentation, including its portalled menus. */
const OceanMobileLagoon = createGlobalStyle`
    html[data-presentation='mobile-app'] {
        --lagoon-paper: ${p => p.theme.mode === 'dark' ? '#132f36' : '#eef6f2'};
        --lagoon-input: ${p => p.theme.mode === 'dark' ? '#1b414b' : '#d4ebe6'};
        --lagoon-placeholder: ${p => p.theme.mode === 'dark' ? '#adcfcd' : '#40666a'};
        --lagoon-ink: ${p => p.theme.colors.text};
        --lagoon-edge: ${p => p.theme.mode === 'dark' ? '#416165' : '#9dbfba'};
        --lagoon-rim: ${p => p.theme.mode === 'dark' ? '#69b9b55c' : '#ffffffc2'};
        --lagoon-still: url('/themes/ocean/${p => p.theme.mode === 'dark' ? 'shore-dark' : 'widget-lagoon'}.webp');
        /* Use the same crests and timing on both palettes. Tint only the water
           layer, never the foreground, and keep full-screen scenery independent. */
        --lagoon-water-still: url('/themes/ocean/shore-dark.webp');
        --lagoon-water: var(--lagoon-water-still);
        --lagoon-water-base: ${p => p.theme.mode === 'dark' ? 'transparent' : '#93a493'};
        --lagoon-water-blend: ${p => p.theme.mode === 'dark' ? 'normal' : 'normal, color-dodge'};
        --lagoon-heading-ink: ${p => p.theme.mode === 'dark' ? '#ecfffc' : '#123f46'};
        --lagoon-shade: ${p => p.theme.mode === 'dark'
            ? 'linear-gradient(104deg,#09212e 2%,#0c3241ec 38%,#113a5188 72%,#142e4b66)'
            : 'linear-gradient(104deg,#e3f7ed 2%,#d8f4e8ec 38%,#c5eadc88 72%,#a0d8d366)'};
        --lagoon-bar: rgba(247,255,251,.83);
        --lagoon-bar-ink: #173e43;
        --lagoon-bar-secondary: var(--lagoon-bar-ink);
        --lagoon-bar-edge: inset 0 1px 0 #ffffffbf,inset 0 -1px 0 #27656345;
        --lagoon-home-bar: rgba(248,255,251,.52);
        --lagoon-home-edge: inset 0 1px 0 #ffffff75,inset 0 -1px 0 #21576433;
        ${p => p.theme.mode === 'dark' && css`
            --lagoon-bar: rgba(43,76,87,.90);
            --lagoon-bar-ink: #dfefed;
            --lagoon-bar-secondary: #bdd5d5;
            --lagoon-bar-edge: inset 0 1px 0 #92c8c33d,inset 0 -1px 0 #081e285c;
            --lagoon-home-bar: rgba(43,70,81,.78);
            --lagoon-home-edge: inset 0 1px 0 #92c8c330,inset 0 -1px 0 #081e284a;
            [data-app-shell] [data-home-row] [aria-pressed='false'] [data-motion-mark] {
                border-color:#8aadaf;
            }
        `}
        /* One edge-to-edge texture on small controls. Only the larger headers have a directional wash. */
        --lagoon-control: var(--lagoon-water) center / cover no-repeat;
        --lagoon-control-blend: ${p => p.theme.mode === 'dark' ? 'soft-light' : 'screen'};
        --lagoon-glass: ${p => p.theme.mode === 'dark' ? '#234e59' : '#b6ded1'};
        --lagoon-selected: ${p => p.theme.mode === 'dark' ? '#154f67' : '#92c6b8'};
        --lagoon-primary-glass: #127886;
        --lagoon-danger-glass: #a3423c;
        &[data-theme-motion='full']:not([data-page-hidden]), &[data-theme-motion='gentle']:not([data-page-hidden]) {
            --lagoon-water: url('/themes/ocean/lagoon-tide-dark.webp');
            &[data-mobile-appearance='rich'] {
                --lagoon-drift: ${tideDrift} var(--lagoon-period, 13s) ease-in-out infinite;
            }
        }
        &[data-theme-motion='gentle'] { --lagoon-period: 24s; }
        /* A full-viewport water surface also covers paused motion and unavailable WebGL. */
        background-image: linear-gradient(165deg,color-mix(in srgb,var(--lagoon-paper) 36%,transparent),transparent 58%),
            var(--lagoon-still) !important;
        background-size: cover !important;
        background-position: center !important;
        &[data-mobile-appearance='rich'] [data-ambient='ocean']::after {
            content:'';position:absolute;inset:0;pointer-events:none;
            background: var(--lagoon-still) center / cover;
            mix-blend-mode:${p => p.theme.mode === 'dark' ? 'screen' : 'soft-light'};
            opacity:${p => p.theme.mode === 'dark' ? .37 : .58};
        }
        &[data-mobile-appearance='simple'] [data-app-shell] {
            background: color-mix(in srgb,var(--lagoon-paper) 65%,transparent) !important;
        }
        [data-app-shell] [data-lagoon-heading], [role='dialog'] [data-lagoon-heading], [data-lagoon-heading='auth'] {
            min-width: 0;
            border: 1px solid var(--lagoon-edge);
            border-radius: 17px;
            padding: 13px 14px;
            color: var(--lagoon-heading-ink);
            background: var(--lagoon-shade), var(--lagoon-water) 68% 48% / cover var(--lagoon-water-base);
            background-blend-mode: var(--lagoon-water-blend);
            animation: var(--lagoon-drift, none);
            box-shadow: inset 0 1px 0 var(--lagoon-rim);
        }
        [data-app-shell] [data-lagoon-heading='calendar'] {padding:8px;gap:6px;}
        &[data-mobile-appearance] [data-app-shell] [data-mobile-calendar] > [data-lagoon-heading='calendar'] {
            background:var(--lagoon-shade),var(--lagoon-water) 72% 55% / cover var(--lagoon-water-base);
            background-blend-mode: var(--lagoon-water-blend);
        }
        [data-app-shell] [data-lagoon-heading='date'] {
            padding: 8px;
            [data-home-nav] > button {
                min-width: 44px;
                min-height: 44px;
                margin: 0;
                padding-inline: 5px;
            }
        }
        [data-lagoon-heading='page'] :is(h1,h2,h3), [data-lagoon-heading='page'] > :first-child:not(button),
        [data-lagoon-heading='page'] > :first-child > :first-child:not(button),
        [data-settings-heading][data-lagoon-heading] > :is(p,span),
        [data-lagoon-heading='auth'] > * {color:var(--lagoon-heading-ink);}
        [data-lagoon-heading='auth'] {width:100%; box-sizing:border-box; padding-block:20px;}
        [data-app-shell] [data-settings-heading] > svg {visibility:hidden;}
        [data-app-shell] [data-settings-heading][data-lagoon-heading] {
            padding: 16px 18px;
            word-break: keep-all;
            overflow-wrap: anywhere;
        }
        [data-lagoon-heading='page'] button:not([role='tab']), [data-home-nav] > button,
        [data-lagoon-heading='calendar'] button:not([role='tab']), [data-app-shell] [data-calendar-add] {
            color:var(--lagoon-ink); border-radius:11px;
            background:var(--lagoon-control) var(--lagoon-glass);
            background-blend-mode:var(--lagoon-control-blend);
            border:1px solid var(--lagoon-edge); box-shadow:inset 0 1px 0 var(--lagoon-rim);
        }
        [data-app-shell] [data-lagoon-heading] button:disabled {opacity:.75;}
        [data-app-shell] [data-lagoon-heading='date'] [data-home-nav] > div button {
            color:var(--lagoon-heading-ink); background:transparent; border:0; box-shadow:none;
            font-size:max(1.1rem,18px); font-weight:650; font-variant-numeric:tabular-nums;
            min-height: 44px;
            height: auto;
            padding: 2px 0;
            span { white-space: normal; text-wrap: balance; word-break: keep-all; }
            @media (max-width: 350px) { font-size: 1rem; letter-spacing: -.025em; }
        }
        [data-app-shell] [data-home-section-head] {
            background: transparent;
            .hr {
                height: 1px;
                background: color-mix(in srgb, var(--lagoon-edge) 65%, transparent);
            }
        }
        [data-timezone-control] {
            max-width: 100%;
            > div { min-width: 0; }
        }
        [data-timezone-control] > button, [data-anniversary-date] > button,
        :is([data-app-shell], [role='dialog']) button[aria-haspopup='listbox'],
        [data-app-shell] [data-mobile-calendar] [data-calendar-add], [data-mobile-calendar] [role='tab'][aria-selected='true'],
        [role='listbox'] [role='option'][aria-selected='true'] {
            border:1px solid var(--lagoon-edge); border-radius:12px;
            background: var(--lagoon-control) var(--lagoon-glass);
            background-blend-mode: var(--lagoon-control-blend);
            color:var(--lagoon-ink);box-shadow:inset 0 1px 0 var(--lagoon-rim),inset 0 -1px 0 var(--lagoon-edge);
        }
        [role='listbox'] {background:var(--lagoon-paper); border:1px solid var(--lagoon-edge); border-radius:14px;}
        [role='listbox'] [role='option'] {min-height:44px;}
        [role='dialog'][aria-modal='true'] {
            background:linear-gradient(145deg,var(--lagoon-paper) 35%,color-mix(in srgb,var(--lagoon-paper) 96%,transparent)),
                var(--lagoon-water-still) center/cover var(--lagoon-water-base); color:var(--lagoon-ink);
            background-blend-mode: var(--lagoon-water-blend);
        }
        [role='dialog'] [data-lagoon-heading='editor'] {border-radius:12px; padding:10px 12px;}
        /* Flush headers share their outer panel's clip. Inset titles keep their own outline. */
        [data-app-shell] [data-settings-heading][data-lagoon-heading],
        [role='dialog'] [data-lagoon-heading='editor']:first-child:not(h2) {
            border: 0;
            border-radius: 0;
            box-shadow: none;
        }
        [data-mobile-more][role='dialog'] > [data-lagoon-heading='editor'] {
            padding: 6px 10px 6px 20px;
            [data-more-close] {color: inherit;}
        }
        [data-app-shell] :is([data-home-row],[data-day-peek-row],[data-day-todo-row]) {
            background:var(--lagoon-bar);color:var(--lagoon-bar-ink);box-shadow:var(--lagoon-bar-edge);
            border-radius:10px;
        }
        [data-app-shell] :is([data-home-row],[data-day-peek-row],[data-day-todo-row]) :is(button,.title,.name,.time,em) {
            color:var(--lagoon-bar-ink);
        }
        [data-app-shell] :is([data-home-row],[data-day-todo-row]) :is(.time,em) {
            color:var(--lagoon-bar-secondary);
        }
        [data-app-shell] [data-home-row] {
            background:var(--lagoon-home-bar);
            border:0;box-shadow:var(--lagoon-home-edge);
        }
        [data-mobile-calendar] [data-day-peek-head] {
            background:transparent; min-height:48px; padding:0 4px; gap:8px; color:var(--lagoon-ink);
        }
        [data-mobile-calendar] [data-day-peek-head] :is(.title,.open,b) {color:inherit;}
        [data-mobile-calendar] [data-day-peek-list] {
            padding:0; margin:0; border-radius:12px;
            background:color-mix(in srgb,var(--lagoon-paper) 82%,transparent);
            box-shadow:inset 0 1px 0 var(--lagoon-rim);
        }
        [data-app-shell] [data-mobile-calendar] [data-day-peek-row] {
            display:grid;grid-template-columns:4.25em 6px minmax(0,1fr);align-items:center; column-gap:8px;
            width:100%; min-height:48px; margin:0; padding:9px 12px; box-sizing:border-box;
            border:0; border-bottom:1px solid color-mix(in srgb,var(--lagoon-edge) 54%,transparent);
            border-radius:0; box-shadow:none; background:transparent; color:var(--lagoon-ink);
        }
        [data-app-shell] [data-mobile-calendar] [data-day-peek-row]:last-child {border-bottom:0;}
        [data-app-shell] [data-mobile-calendar] [data-day-peek-row] em {grid-area:1 / 1;margin:0;color:inherit;font-variant-numeric:tabular-nums;}
        [data-app-shell] [data-mobile-calendar] [data-day-peek-row] .mark {grid-area:1 / 2;}
        [data-app-shell] [data-mobile-calendar] [data-day-peek-row] .name {grid-area:1 / 3;color:inherit;text-align:start;white-space:normal;overflow-wrap:anywhere;}
        /* Keep text quieter than actions. The same texture is visible across the whole field. */
        [role='dialog'][aria-modal='true'] :is(input:not([type]), input[type='text'], input[type='number'],
            input[type='search'], input[type='email'], input[type='password'], input[type='tel'], input[type='url'], textarea):not([role='combobox']),
        [data-app-shell] :is([data-home-quick], [data-ocean-field]) {
            box-sizing: border-box;
            min-width: 0;
            min-height: 44px;
            padding: 9px 12px;
            border-radius: 12px;
            border: 1px solid color-mix(in srgb, var(--lagoon-edge) 80%, transparent);
            color: var(--lagoon-ink);
            caret-color: currentColor;
            background: var(--lagoon-control) var(--lagoon-input);
            background-blend-mode: var(--lagoon-control-blend);
            box-shadow: inset 0 1px 0 var(--lagoon-rim);
            --field-focus-edge: ${p => p.theme.mode === 'dark' ? '#76cfc6' : '#287e80'};
            &::placeholder { color: var(--lagoon-placeholder); opacity: 1; }
            &:focus-within {
                border-color: var(--field-focus-edge);
                background-color: color-mix(in srgb, var(--lagoon-input) 72%, var(--lagoon-paper));
            }
            &[aria-invalid='true'], &:user-invalid { border-color: ${p => p.theme.colors.error}; }
            &[type='number'] { padding-inline: 7px; font-variant-numeric: tabular-nums; }
            &:is(textarea) {
                resize: none;
                overflow-y: auto;
                height: 5.5rem;
                @supports (field-sizing: content) {
                    field-sizing: content;
                    height: auto;
                    min-height: 5.5rem;
                    max-height: max(5.5rem, 28dvh);
                }
            }
        }
        [data-app-shell] form[data-home-quick] {
            display: flex;
            align-items: center;
            gap: 5px;
            height: auto;
            padding: 3px 3px 3px 11px;
            border-radius: 15px;
            input {
                min-width: 0;
                padding: 0 3px;
                height: 44px;
                background: transparent;
                &::placeholder { color:var(--lagoon-placeholder); opacity:1; }
            }
            button {
                flex: 0 0 44px;
                height: 44px;
                width: 44px;
                margin: 0;
                padding: 0;
                border-radius: 11px;
                color: var(--lagoon-heading-ink);
                background: var(--lagoon-control) var(--lagoon-glass);
                background-blend-mode: var(--lagoon-control-blend);
                box-shadow: var(--lagoon-bar-edge);
                svg { height: 18px; width: 18px; }
            }
            button[type='submit'] {
                background-color: var(--lagoon-primary-glass);
                background-blend-mode: soft-light;
                color: #f5fff9;
                &:disabled { opacity: .57; }
            }
        }
        [data-lagoon-heading='auth'] ~ * form button[type='submit']:not(:disabled) {
            border-radius:12px;color:#f7fffa;background:var(--lagoon-control) var(--lagoon-primary-glass);
            background-blend-mode:soft-light;
            box-shadow:inset 0 1px 0 var(--lagoon-rim);
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) :is([data-lagoon-action],.close-btn,button[type='submit'],button.ok) {
            position:relative; border:1px solid var(--lagoon-edge); border-radius:12px;
            color:var(--lagoon-ink);
            background:var(--lagoon-control) var(--lagoon-glass);
            background-blend-mode: var(--lagoon-control-blend);
            box-shadow:inset 0 1px 0 var(--lagoon-rim),inset 0 -1px 0 var(--lagoon-edge);
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) :is([data-lagoon-action='primary'],button[type='submit'],button.ok) {
            background-color:var(--lagoon-primary-glass);color:#f5fff9;
            background-blend-mode: soft-light;
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) button[data-lagoon-action='danger'] {
            background:var(--lagoon-control) var(--lagoon-danger-glass);color:#fff;
            background-blend-mode: soft-light;
            border-color:transparent;
            box-shadow:inset 0 1px 0 #ffffff52;
        }
        :is([role='alertdialog'], [data-anniversary-actions]) button[data-lagoon-action='default'] {
            background: color-mix(in srgb, var(--lagoon-input) 58%, transparent);
            color: var(--lagoon-ink);
            box-shadow: none;
            border: 1px solid var(--lagoon-edge);
            border-radius: 12px;
        }
        [role='dialog'] [data-anniversary-actions] {
            display: grid;
            grid-template-columns: 1fr 1.5fr;
            gap: 12px;
            button[data-lagoon-action] {
                min-height: 46px;
                font-size: .9rem;
                justify-content: center;
                align-items: center;
                text-align: center;
            }
        }
        [data-app-shell] [data-mobile-nav] {background-color:var(--lagoon-paper);border-top:1px solid var(--lagoon-edge);}
        :is([data-home-quick], [role='dialog']) button:focus-visible,
        [role='listbox'] [role='option']:focus-visible {
            outline:1px solid var(--control-ink,currentColor);outline-offset:1px;
        }
        :is(button[aria-haspopup='listbox'], [role='option'], [data-calendar-add], [role='dialog'] button[type='submit']) {
            position:relative;
        }
        [data-lagoon-ripple] {
            position:fixed; z-index:2147483646; overflow:hidden; pointer-events:none;
        }
        [data-lagoon-ripple] > i {
            position:absolute; box-sizing:border-box; width:32px; height:32px; border-radius:50%;
            color:${p => p.theme.mode === 'dark' ? '#9bdfd7' : '#38878c'};
            border:1px solid currentColor;
            background:radial-gradient(circle,transparent 48%,color-mix(in srgb,currentColor 24%,transparent) 84%,transparent);
        }
    }
`;
export default OceanMobileLagoon;
