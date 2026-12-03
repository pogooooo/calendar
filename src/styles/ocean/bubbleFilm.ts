import { css } from "styled-components";
import { EASE, hairline } from "./filmTokens";

/** The film grows inward, so buttons keep their hit area and never move their neighbors. */
export const bubbleFilm = (prominent = false, radius = "999px") => css`
    html:not([data-presentation="mobile-app"]) & {
        position: relative;
        border-radius: ${radius};
        color: ${(p) => p.theme.colors.text};
        background: transparent;
        box-shadow: inset 0 0 0 1px ${(p) => hairline(p.theme, true)};

        &:is(:hover, :focus-visible, [aria-expanded="true"]):not(:disabled) {
            background: transparent;
            color: ${(p) => p.theme.colors.text};
        }
        &:disabled {
            background: transparent;
            box-shadow: inset 0 0 0 1px ${(p) => hairline(p.theme)};
        }

        @supports (mask-composite: exclude) {
            &::before {
                content: "";
                display: block;
                position: absolute;
                inset: 0;
                width: auto;
                height: auto;
                margin: 0;
                padding: ${prominent ? "1.45px" : "1px"};
                border-radius: inherit;
                clip-path: none;
                transform: none;
                pointer-events: none;
                background: conic-gradient(from -16deg,
                    ${(p) => p.theme.mode === "dark" ? "#d4fcf0" : "#fffdf0"},
                    ${(p) => p.theme.mode === "dark" ? "#9de6d9" : "#64b5ad"} 17%,
                    transparent 33%,
                    ${(p) => p.theme.mode === "dark" ? "#9fbbe7" : "#7f9ecb"} 52%,
                    ${(p) => p.theme.mode === "dark" ? "#d4a4cf" : "#aa7daf"} 64%,
                    transparent 80%,
                    ${(p) => p.theme.mode === "dark" ? "#d4fcf0" : "#fffdf0"});
                mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
                mask-composite: exclude;
                opacity: ${prominent ? 1 : .72};
                transition: padding 260ms ${EASE}, opacity 220ms ${EASE};
            }
            &:is(:hover, :focus-visible, [aria-expanded="true"]):not(:disabled)::before {
                padding: ${prominent ? "2.6px" : "1.85px"};
                opacity: 1;
            }
            &:disabled::before { opacity: .25; }
        }
    }

    html[data-theme-motion="gentle"]:not([data-presentation="mobile-app"]) &::before {
        transition-duration: 140ms;
    }
    html[data-theme-motion="off"]:not([data-presentation="mobile-app"]) &::before {
        transition: none;
    }
`;

/** A second reflection can be seen just inside the rim of the primary controls. */
export const bubbleFilmDepth = css`
    html:not([data-presentation="mobile-app"]) & {
        &, &:is(:hover, :focus-visible):not(:disabled) {
            box-shadow: inset 0 0 0 1px ${(p) => hairline(p.theme, true)},
                        inset 0 0 0 4px ${(p) => hairline(p.theme)},
                        inset 0 0 0 3px ${(p) => p.theme.mode === "dark" ? "#133b3b" : "#e4f1eb"};
        }
    }
`;
