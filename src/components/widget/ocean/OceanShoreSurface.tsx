"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { useTheme } from "styled-components";
import { ShoreHighlights, ShoreSurface } from "./OceanShoreSurface.styles";
import { mountShoreWater, type ShoreSettings } from "./shoreWater";

export default function OceanShoreSurface({ body, ornaments, motion }: Omit<ShoreSettings, "dark">) {
    const dark = useTheme().mode === "dark";
    const layer = useRef<HTMLDivElement>(null);
    const highlights = useRef<HTMLDivElement>(null);
    const settings = useRef({ dark, body, ornaments, motion });
    useLayoutEffect(() => {
        settings.current = { dark, body, ornaments, motion };
    }, [dark, body, ornaments, motion]);
    useEffect(() => {
        if (layer.current && highlights.current) return mountShoreWater(layer.current, highlights.current, () => settings.current);
    }, []);

    return <>
        <ShoreSurface ref={layer} aria-hidden data-widget-decoration data-ocean-water={motion} data-shore-motion={motion}
            style={{ "--shore-body": body, "--shore-ornaments": ornaments } as CSSProperties}>
            <canvas />
            <span className="bubbles">
                {[0, 1, 2, 3].map(index => <i key={index} data-drop="" />)}
            </span>
        </ShoreSurface>
        <ShoreHighlights ref={highlights} aria-hidden data-shore-fx={motion}
            style={{ opacity: ornaments * (motion === "gentle" ? .62 : 1) }} />
    </>;
}
