"use client";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { useTheme } from "styled-components";
import useThemeMotion from "@/hooks/useThemeMotion";
import { Decor } from "./OceanWidgetDecor.styles";
import { mountShoreWater } from "./shoreWater";

export default function OceanWidgetDecor({
    bodyOpacity = 1,
    intensity = 1,
}: {
    bodyOpacity?: number;
    intensity?: number;
}) {
    const theme = useTheme();
    const motion = useThemeMotion();
    const layer = useRef<HTMLDivElement>(null);
    const state = { dark: theme.mode === "dark", body: bodyOpacity, ornaments: intensity, motion };
    const settings = useRef(state);
    useLayoutEffect(() => {
        settings.current = { dark: theme.mode === "dark", body: bodyOpacity, ornaments: intensity, motion };
    }, [theme.mode, bodyOpacity, intensity, motion]);
    const animate = motion !== "off" && intensity > 0;
    useEffect(() => {
        if (animate && layer.current) return mountShoreWater(layer.current, () => settings.current);
    }, [animate]);
    return (
        <Decor
            ref={layer}
            data-widget-decoration
            data-ambient="widget-decor"
            aria-hidden
            style={{ "--shore-body": bodyOpacity, "--shore-ornaments": intensity } as CSSProperties}
        >
            <canvas />
            <span className="bubbles">
                {[0, 1, 2, 3].map((i) => (
                    <i key={i} data-drop="" />
                ))}
            </span>
        </Decor>
    );
}
