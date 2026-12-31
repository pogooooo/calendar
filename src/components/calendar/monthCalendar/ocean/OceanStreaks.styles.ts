import { css, keyframes } from 'styled-components';

const sink = keyframes`
    0% { opacity: 0; transform: translateY(-5px) scale(.45); }
    40% { opacity: 1; transform: translateY(-2px) scale(.84,1.1); }
    77% { opacity: 1; transform: translateY(1px) scale(1.14,.73); }
    100% { opacity: 0; transform: translateY(1px) scale(.45); }
`;
const draw = keyframes`
    0%, 55% { stroke-dashoffset: 18; }
    100% { stroke-dashoffset: 0; }
`;

/* One non-interactive layer across the row. The cells clip their own content. */
export const calendarStreaks = css`
    &&[data-ocean-week] {
        position: relative;
        --sea-date: #153c44;
        --sea-today: #91441b;
        --sea-coral: #c56140;
        --sea-check: #086862;
        --sea-done: linear-gradient(90deg, #f4fffbce 35%, #7fdbcd99);
        --sea-edge: #297f7c78;
        --sea-glow: #00beb6;
        --sea-tube: #008383;
        --sea-core: #dbfffb;
        ${p => p.theme.mode === 'dark' && css`
            --sea-date: #effcfa;
            --sea-today: #ffdda7;
            --sea-coral: #ff9479;
            --sea-check: #affff0;
            --sea-done: linear-gradient(90deg, #36595fcc 35%, #105456dd);
            --sea-edge: #94eee758;
            --sea-glow: #00f1da;
            --sea-tube: #00dac8;
            --sea-core: #dcfffc;
        `}

        [data-ocean-streaks] {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            position: absolute;
            top: 3px;
            left: 0;
            right: 0;
            height: 1px;
            pointer-events: none;
            z-index: 3;
            > span { position: relative; grid-row: 1; }
        }
        [data-filament] {
            position: absolute;
            z-index: 1;
            height: 1.2px;
            border-radius: 2px;
            background: var(--sea-core);
            box-shadow: 0 0 0 .48px var(--sea-tube), 0 0 2px 1px var(--sea-glow),
                        0 0 6px 2px color-mix(in srgb, var(--sea-glow) 67%, transparent);
            &[data-warm] {
                --sea-glow: #ffb33f;
                --sea-core: #fff8cb;
                --sea-tube: ${p => p.theme.mode === "dark" ? "#ffb94f" : "#a56614"};
            }
        }
        [data-dew], [data-ocean-check]::before {
            position: absolute;
            width: 5px;
            height: 3px;
            top: .5px;
            translate: -50% 0;
            transform-origin: top;
            border-radius: 12% 9% 50% 52% / 7% 8% 94% 93%;
            background:
                radial-gradient(ellipse 49% 38% at 68% 79%, #ecfffe 3%, #dcfffd77 39%, transparent 71%),
                radial-gradient(ellipse 23% 33% at 26% 35%, #fffffff5, transparent 87%),
                radial-gradient(ellipse 68% 117% at 52% 6%, #13595725 34%, #003b446e 64%, #b3f9ed61 81%);
            box-shadow: 0 .6px 1.3px #00394260;
        }
        [data-month-cell] .day-header {
            justify-content: center;
            padding: 5px 0 0;
            > :has(.day-number, .dn) { justify-content: center; }
            .today-label { display: none; }
            .day-number, .dn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                color: var(--sea-date);
                font: 400 clamp(15px, 1.04rem, 19px)/1 "Segoe UI", Roboto, sans-serif;
                font-variant-numeric: tabular-nums;
                letter-spacing: -.022em;
                text-decoration: none;
                text-shadow: none;
                padding: 0;
                height: 21px;
                &::after, &::before { display: none; }
            }
            @media (max-width: 768px) {
                [data-anniversary-crown] {
                    overflow: visible;
                    > :first-child {
                        position: relative;
                        overflow: visible;
                        &::after {
                            position: absolute;
                            right: -5px;
                            top: 4px;
                            width: 3.5px;
                            height: 3.5px;
                            background: var(--sea-coral);
                        }
                    }
                    > :last-child { display:none; }
                }
            }
        }
        [data-month-cell][aria-current="date"] .day-header :is(.dn,.day-number) {
            color: var(--sea-today);
            font: italic 400 clamp(19px,1.31rem,23px)/1 Georgia, "Noto Serif", serif;
            letter-spacing: -.06em;
            padding-right: 1px;
        }
        [data-month-cell][data-outside-month]:not([aria-current]) :is(.dn,.day-number) { opacity:.78; }
        [data-month-bar][data-done] {
            align-items: center;
            opacity: 1;
            background: var(--sea-done);
            border: 0;
            box-shadow: inset 0 0 0 .6px var(--sea-edge);
            text-decoration: none;
            .todo-title {
                min-width: 0;
                padding: 0 0 0 4px;
                @media (max-width: 359px) { padding-left: 2px; }
                flex: 1;
                opacity: .86;
                text-decoration: none;
                color: var(--sea-date);
            }
            > [data-ocean-check] {
                position: relative;
                display: grid;
                place-items: center;
                width: 10px;
                flex: none;
                margin: 0 4px 0 1px;
                color: var(--sea-check);
                svg { width: 100%; height: 10px; }
                @media(max-width:359px) { width: 8px; margin-right: 2px; margin-left: 0; }
            }
        }
    }
    html[data-theme-motion="full"] &&[data-ocean-week] [data-ocean-check][data-landing] {
        &::before {
            content: "";
            left: 50%;
            width: 6px;
            height: 6px;
            border-radius: 50%;
            animation: ${sink} 370ms ease-in both;
        }
        path { stroke-dasharray: 18; animation: ${draw} 530ms ease-out both; }
    }
`;
