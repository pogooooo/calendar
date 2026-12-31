"use client";

import { useContext, type Ref } from "react";
import { WidgetPreviewContext } from "./WidgetPreviewContext";
import { useTheme } from "styled-components";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import { DEFAULT_WIDGET_GLASS_BLUR, SAMPLE_WALLPAPER, widgetBackgroundStyle, type WidgetBgSettings } from "@/lib/widgetBackground";
import type { WidgetAppearance } from "@/lib/widgetAppearance";
import type { WidgetKind } from "@/lib/widgetKinds";
import * as Celestial from "./celestial/CelestialWidgetShell.styles";
import * as Maple from "./maple/MapleWidgetShell.styles";
import * as Ocean from "./ocean/OceanWidgetShell.styles";
import * as A from "./amethyst/Amethyst.styles";
import * as Gem from "./gem/GemWidgetShell.styles";
import WidgetCharm from "./WidgetCharm";
import WidgetDecor from "./WidgetDecor";
import OceanShoreSurface from "./ocean/OceanShoreSurface";
import useThemeMotion from "@/hooks/useThemeMotion";
import { useDesktopShell } from "@/hooks/usePresentation";

export const WIDGET_SHELLS: ThemeImpls<typeof Celestial> = {
    celestial: Celestial, maple: Maple, ocean: Ocean, gem: Gem,
};

const amethyst = { ...Gem, Shell: A.Shell, TopBar: A.TopBar, Content: A.Content };

export function useWidgetShell(kind: WidgetKind) {
    const shell = usePickTheme(WIDGET_SHELLS);
    return shell === Gem && (kind === "weekly" || kind === "anniversary") ? amethyst : shell;
}

export type WidgetWallpaper = { url: string; mw: number; mh: number };

export default function WidgetLayers({
    kind, bg, appearance, wallpaper, wallpaperTransform, monitorRef, locked, sampleWallpaper = false,
}: {
    kind: WidgetKind;
    bg: WidgetBgSettings;
    appearance: WidgetAppearance;
    wallpaper?: WidgetWallpaper;
    wallpaperTransform?: string;
    monitorRef?: Ref<HTMLDivElement>;
    locked: boolean;
    sampleWallpaper?: boolean;
}) {
    const S = useWidgetShell(kind);
    const stone = S === amethyst;
    const theme = useTheme();
    const desktop = useDesktopShell();
    const motion = useThemeMotion();
    const hasShore = usePickTheme({ celestial: false, maple: false, ocean: true, gem: false });
    // Use the native renderer in the isolated desktop widget studio, too.
    const preview = useContext(WidgetPreviewContext);
    const shore = (desktop || (process.env.NODE_ENV === "development" && preview)) && hasShore && motion !== "off" &&
        appearance.design === "ornate" && appearance.intensity > 0;
    const surface = theme.baseColors?.surface ?? theme.colors.surface;
    const glass = bg.mode === "glass" && bg.opacity > 0;
    const autoTint = glass && bg.autoTextColor && bg.textColorMode !== "custom"
        ? theme.colors.text.toUpperCase() === "#FFFFFF" ? "dark" : "light"
        : undefined;
    const wallpaperUrl = wallpaper?.url;
    const useSample = !wallpaperUrl && sampleWallpaper;
    const blur = bg.glassBlur ?? DEFAULT_WIDGET_GLASS_BLUR;
    return <>
        <S.BackgroundSurface data-widget-background aria-hidden
            data-shore-backdrop={(shore && bg.mode === "theme") || undefined}
            data-widget-background-mode={bg.mode}
            data-widget-glass={glass || undefined}
            data-widget-glass-tint={autoTint}
            data-ornate={!stone && appearance.design === "ornate" && bg.mode === "theme"}
            style={widgetBackgroundStyle(bg, surface, !!wallpaperUrl || useSample)}>
            {glass && (wallpaperUrl || useSample) && (
                <S.FakeGlassLayer $blur={blur} $sample={useSample ? SAMPLE_WALLPAPER : undefined}>
                    {wallpaperUrl && wallpaper && <S.VirtualMonitor ref={monitorRef} $url={wallpaperUrl}
                        $mw={wallpaper.mw} $mh={wallpaper.mh}
                        style={wallpaperTransform ? { transform: wallpaperTransform } : undefined} />}
                </S.FakeGlassLayer>
            )}
            {glass && (bg.gloss ?? true) && <S.GlossOverlay data-widget-gloss />}
            {stone && bg.mode === "theme" && <A.Stone />}
        </S.BackgroundSurface>
        {appearance.design === "ornate" && (stone ? <A.Frame aria-hidden style={{ opacity: appearance.intensity }} /> : <>
            <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: appearance.intensity }}>
                <WidgetCharm locked={locked} />
            </div>
            {shore
                ? <OceanShoreSurface motion={motion} body={bg.mode === "theme" ? bg.opacity : 0} ornaments={appearance.intensity} />
                : <WidgetDecor kind={kind} locked={locked} intensity={appearance.intensity} />}
        </>)}
    </>;
}
