import type { CSSProperties } from 'react';

export type BgMode = 'theme' | 'glass' | 'custom';
export const DEFAULT_WIDGET_GLASS_BLUR = 18;
export interface WidgetBgSettings {
    mode: BgMode;
    opacity: number;
    customColor: string;
    autoTextColor: boolean;
    textColor?: string | null;
    textColorMode?: 'auto' | 'theme' | 'custom';
    gloss?: boolean;
    glassBlur?: number;
}
const clamp = (value: unknown, fallback: number, max = 1) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : fallback;

export const SAMPLE_WALLPAPER = "data:image/svg+xml," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="none">
        <defs>
            <linearGradient id="sky" x2="100%" y2="100%">
                <stop stop-color="#dfbb9c"/>
                <stop offset=".54" stop-color="#66949e"/>
                <stop offset="1" stop-color="#23334d"/>
            </linearGradient>
        </defs>
        <path fill="url(#sky)" d="M0 0h400v400H0z"/>
        <path fill="#344b63" opacity=".6" d="M0 310Q106 118 215 232T400 191V400H0z"/>
        <path fill="#223249" d="M0 362Q120 212 232 315T400 278V400H0z"/>
    </svg>
`);

export function normalizeWidgetColor(value: unknown) {
    const hex = typeof value === "string" && value.trim().match(/^#?([\da-f]{6})$/i);
    return hex ? '#' + hex[1].toUpperCase() : null;
}

/** Older glass settings used opacity as blur, with an entirely opaque wallpaper copy. */
export function normalizeWidgetBackground(value: WidgetBgSettings): WidgetBgSettings {
    const legacyGlass = value.mode === 'glass' && value.glassBlur === undefined;
    const saved: WidgetBgSettings & { liquid?: boolean } = { ...value };
    delete saved.liquid;
    return {
        ...saved,
        textColor: normalizeWidgetColor(value.textColor),
        opacity: legacyGlass ? 1 : clamp(value.opacity, .92),
        glassBlur: clamp(value.glassBlur, legacyGlass ? clamp(value.opacity, .92) * 40 : DEFAULT_WIDGET_GLASS_BLUR, 40),
    };
}

/** Alpha belongs to this backdrop only, never to content or ornament layers. */
export function widgetBackgroundStyle(bg: WidgetBgSettings, surface: string, hasWallpaper = false): CSSProperties {
    const glass = bg.mode === 'glass';
    const backdropFilter = glass && !hasWallpaper && bg.opacity > 0
        ? `blur(${bg.glassBlur ?? DEFAULT_WIDGET_GLASS_BLUR}px) saturate(140%)`
        : undefined;
    return {
        background: glass ? 'transparent' : bg.mode === 'custom' ? bg.customColor : surface,
        ...(glass ? { '--widget-glass-tint': `color-mix(in srgb, ${surface} 28%, transparent)` } : {}),
        opacity: bg.opacity,
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
    } as CSSProperties;
}

export function widgetTextColors(bg: WidgetBgSettings, effectiveLuminance?: number | null) {
    if (bg.textColorMode === 'custom' && bg.textColor) return { text: bg.textColor, textSecondary: bg.textColor };
    if (!bg.autoTextColor || effectiveLuminance == null) return {};
    return effectiveLuminance > .179
        ? { text: "#1a1a1a", textSecondary: "#555555" }
        : { text: "#ffffff", textSecondary: "#dddddd" };
}
