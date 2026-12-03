import type { DefaultTheme } from "styled-components";

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const hairline = (t: DefaultTheme, strong = false) =>
    t.mode === "dark"
        ? `rgba(255, 255, 255, ${strong ? 0.12 : 0.07})`
        : `rgba(24, 51, 47, ${strong ? 0.24 : 0.15})`;
