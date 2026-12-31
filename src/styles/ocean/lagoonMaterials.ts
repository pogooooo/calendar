import { css, keyframes } from 'styled-components';

// The header wash fills its box, so only the oversized water texture drifts.
const tideDrift = keyframes`
    0%, 100% { background-position: 68% 48%; }
    36% { background-position: 78% 62%; }
    73% { background-position: 55% 38%; }
`;

/** One optical palette for the app and browser. Layout and background rendering stay platform specific. */
export const lagoonMaterials = css`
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
        &[data-mobile-appearance='rich'], &:is([data-presentation='web'],[data-presentation='desktop-app']) {
            --lagoon-drift: ${tideDrift} var(--lagoon-period, 13s) ease-in-out infinite;
        }
    }
    &[data-theme-motion='gentle'] { --lagoon-period: 24s; }
`;
