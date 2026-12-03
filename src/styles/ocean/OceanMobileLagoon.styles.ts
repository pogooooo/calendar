import { createGlobalStyle, css } from 'styled-components';
import { foamBand } from './shoreArt';

/** Loaded only for the ocean family in the native mobile presentation, including its portalled menus. */
const OceanMobileLagoon = createGlobalStyle`
    html[data-presentation='mobile-app'] {
        --lagoon-paper: ${p => p.theme.mode === 'dark' ? '#132f36' : '#eef6f2'};
        --lagoon-field: ${p => p.theme.mode === 'dark' ? '#18383d' : '#f6faf4'};
        --lagoon-ink: ${p => p.theme.colors.text};
        --lagoon-edge: ${p => p.theme.mode === 'dark' ? '#416165' : '#9dbfba'};
        --lagoon-rim: ${p => p.theme.mode === 'dark' ? '#69b9b55c' : '#ffffffc2'};
        --lagoon-still: url('/themes/ocean/${p => p.theme.mode === 'dark' ? 'shore-dark' : 'widget-lagoon'}.webp');
        --lagoon-water: var(--lagoon-still);
        --lagoon-foam: ${p => foamBand(p.theme.mode === 'dark')};
        --lagoon-heading-ink: ${p => p.theme.mode === 'dark' ? '#ecfffc' : '#123f46'};
        --lagoon-shade: ${p => p.theme.mode === 'dark'
            ? 'linear-gradient(104deg,#09212e 2%,#0c3241ec 38%,#113a5188 72%,#142e4b66)'
            : 'linear-gradient(104deg,#e3f7ed 2%,#d8f4e8e8 32%,#c5eadc88 69%,#a0d8d320)'};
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
        --lagoon-glass: linear-gradient(100deg,var(--lagoon-paper) 10%,color-mix(in srgb,var(--lagoon-paper) 92%,transparent) 49%,color-mix(in srgb,var(--lagoon-paper) 48%,transparent) 88%);
        --lagoon-primary-glass:linear-gradient(104deg,#104954 8%,#105661f0 56%,#1257669c);
        --lagoon-danger-glass:linear-gradient(104deg,#723d3a 8%,#884b46f5 62%,#95574ecc);
        &[data-theme-motion='full']:not([data-page-hidden]), &[data-theme-motion='gentle']:not([data-page-hidden]) {
            --lagoon-water: url('/themes/ocean/lagoon-tide-${p => p.theme.mode}.webp');
        }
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
            background: var(--lagoon-foam) right bottom / min(66%, 300px) 8px no-repeat,
                var(--lagoon-shade), var(--lagoon-water) 68% 48% / cover;
            box-shadow: inset 0 1px 0 var(--lagoon-rim);
        }
        [data-app-shell] [data-lagoon-heading='calendar'] {padding:8px;gap:6px;}
        [data-app-shell] [data-mobile-calendar] > [data-lagoon-heading='calendar'] {
            background:var(--lagoon-shade),var(--lagoon-water) 72% 55% / cover;
        }
        [data-app-shell] [data-lagoon-heading='date'] {padding:11px 10px;}
        [data-lagoon-heading='page'] :is(h1,h2,h3), [data-lagoon-heading='page'] > :first-child:not(button),
        [data-lagoon-heading='page'] > :first-child > :first-child:not(button),
        [data-settings-heading][data-lagoon-heading] > :is(p,span),
        [data-lagoon-heading='auth'] > * {color:var(--lagoon-heading-ink);}
        [data-lagoon-heading='auth'] {width:100%; box-sizing:border-box; padding-block:20px;}
        [data-app-shell] [data-settings-heading] > svg {visibility:hidden;}
        [data-lagoon-heading='page'] button:not([role='tab']), [data-home-nav] button,
        [data-lagoon-heading='calendar'] button, [data-app-shell] [data-calendar-add] {
            color:var(--lagoon-ink); background-color:var(--lagoon-paper); border-radius:11px;
            border:1px solid var(--lagoon-edge); box-shadow:inset 0 1px 0 var(--lagoon-rim);
        }
        [data-app-shell] [data-lagoon-heading] button:disabled {opacity:.75;}
        [data-app-shell] [data-lagoon-heading='date'] [data-home-nav] > div button {
            color:var(--lagoon-heading-ink); background:transparent; border:0; box-shadow:none;
            font-size:max(1.1rem,18px); font-weight:650; font-variant-numeric:tabular-nums;
        }
        [data-home-nav] > button {background:color-mix(in srgb,var(--lagoon-paper) 90%,transparent);}
        [data-home-section-head] {
            background:linear-gradient(90deg,var(--lagoon-paper) 32%,color-mix(in srgb,var(--lagoon-paper) 87%,transparent) 76%,var(--lagoon-paper)),
                var(--lagoon-still) right 42% / auto 160px;
            border-bottom:1px solid var(--lagoon-edge);
        }
        :is([data-app-shell], [role='dialog']) button[aria-haspopup='listbox'],
        [data-app-shell] [data-calendar-add], [data-mobile-calendar] [role='tab'][aria-selected='true'],
        [role='listbox'] [role='option'][aria-selected='true'] {
            border:1px solid var(--lagoon-edge); border-radius:12px;
            background: var(--lagoon-glass), var(--lagoon-water) 65% 58% / cover;
            color:var(--lagoon-ink);box-shadow:inset 0 1px 0 var(--lagoon-rim),inset 0 -1px 0 var(--lagoon-edge);
        }
        [role='listbox'] {background:var(--lagoon-paper); border:1px solid var(--lagoon-edge); border-radius:14px;}
        [role='listbox'] [role='option'] {min-height:44px;}
        [role='dialog'][aria-modal='true'] {
            background:linear-gradient(145deg,var(--lagoon-paper) 35%,color-mix(in srgb,var(--lagoon-paper) 96%,transparent)),
                var(--lagoon-still) center/cover; color:var(--lagoon-ink);
        }
        [role='dialog'] [data-lagoon-heading='editor'] {border-radius:12px; padding:10px 12px;}
        [role='dialog'] [data-lagoon-heading='editor'] input {
            color:var(--lagoon-heading-ink); caret-color:currentColor; background:transparent;box-shadow:none;
        }
        [role='dialog'] [data-lagoon-heading='editor'] input::placeholder {color:var(--lagoon-heading-ink);opacity:.84;}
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
        [role='dialog'] :is(input:not([type]),input[type='text'],input[type='email'],textarea):not([data-autofocus], [role='combobox']),
        [data-home-quick] {color:var(--lagoon-ink);background-color:var(--lagoon-field);}
        [data-lagoon-heading='auth'] ~ * form button[type='submit']:not(:disabled) {
            border-radius:12px;color:#f7fffa;background:var(--lagoon-primary-glass),var(--lagoon-still) right center/cover;
            box-shadow:inset 0 1px 0 var(--lagoon-rim);
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) :is([data-lagoon-action],.close-btn,button[type='submit'],button.ok) {
            position:relative; border:1px solid var(--lagoon-edge); border-radius:12px;
            color:var(--action-ink,var(--lagoon-ink));background:var(--action-film,var(--lagoon-glass)),var(--lagoon-water) 72% 53% / cover;
            box-shadow:inset 0 1px 0 var(--lagoon-rim),inset 0 -1px 0 var(--lagoon-edge);
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) :is([data-lagoon-action='primary'],button[type='submit'],button.ok) {
            --action-film:var(--lagoon-primary-glass);--action-ink:#f5fff9;
        }
        :is([role='dialog'],[role='alertdialog'],[data-theme-layout='ocean-challenge']) [data-lagoon-action='danger'] {
            --action-film:var(--lagoon-danger-glass);--action-ink:#fff7f4;
        }
        [data-app-shell] [data-mobile-nav] {background-color:var(--lagoon-paper);border-top:1px solid var(--lagoon-edge);}
        [data-app-shell] [data-mobile-nav] button:is([aria-current='page'],[aria-expanded='true']) {
            color:var(--lagoon-ink);border-radius:14px;
            background:var(--lagoon-glass),var(--lagoon-still) center/cover;
            box-shadow:inset 0 -2px 0 var(--lagoon-edge);
        }
        :is([data-home-quick], [role='dialog']) :is(button, input, textarea):focus-visible,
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
