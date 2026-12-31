"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ThemeProvider, useTheme } from "styled-components";
import useSettingStore from "@/store/useSettingStore";
import { useThemeFamily } from "@/styles/themed";
import { useWidgetPreviewDesktop, rgbLuminance, type WidgetPreviewSize } from "@/hooks/useWidgetPreviewDesktop";
import { SAMPLE_WALLPAPER, widgetTextColors, type WidgetBgSettings } from "@/lib/widgetBackground";
import type { WidgetAppearance } from "@/lib/widgetAppearance";
import type { WidgetKind } from "@/lib/widgetKinds";
import WidgetContent from "./WidgetContent";
import WidgetLayers, { useWidgetShell } from "./WidgetLayers";
import { GLASS_MARGIN } from "./celestial/CelestialWidgetShell.styles";
import { WidgetMotionContext } from "./WidgetMotionContext";
import { WidgetPreviewContext } from "./WidgetPreviewContext";
import { MotionRules } from "./WidgetAppearance.styles";
import type { MotionLevel } from "@/lib/presentationMotion";

export default function WidgetAppearancePreview({
    kind, label, appearance, bg, size, previewMotion,
}: {
    kind: WidgetKind;
    label: string;
    appearance: WidgetAppearance;
    bg: WidgetBgSettings;
    size?: WidgetPreviewSize;
    previewMotion?: MotionLevel;
}) {
    const ko = useSettingStore(state => state.locale) === "ko";
    const theme = useTheme();
    const S = useWidgetShell(kind);
    const desktop = useWidgetPreviewDesktop(kind, size);
    const stage = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0);
    const [inspect, setInspect] = useState(false);
    const playback = useRef<Animation[]>([]);
    const family = useThemeFamily();
    const gem = family === "gem";
    const waterMotion = family === "ocean" && appearance.design === "ornate" && appearance.intensity > 0 ? previewMotion ?? "off" : "off";
    const { width, height, url, mw, mh, x, y, luminance } = desktop;
    const surround = bg.mode === "glass" ? 26 : 0;
    const framedWidth = width + surround * 2;
    const framedHeight = height + surround * 2;
    const zoom = inspect ? 1 : scale;
    useEffect(() => {
        const node = stage.current;
        if (!node) return;
        const fit = () => setScale(Math.min(node.clientWidth / framedWidth, node.clientHeight / framedHeight, 1));
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(node);
        return () => observer.disconnect();
    }, [framedWidth, framedHeight]);
    useLayoutEffect(() => {
        stage.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [inspect]);
    useEffect(() => () => { playback.current.forEach(animation => animation.cancel()); }, [previewMotion]);
    const replay = () => {
        playback.current.forEach(animation => animation.cancel());
        const decor = stage.current?.querySelector("[data-gem-widget-setting] > i");
        const content = stage.current?.querySelector("[data-gem-preview-content]");
        const gentle = previewMotion === "gentle";
        const target = decor ?? content;
        if (!target) return;
        const frames = decor ? [{ transform: "none" }, { transform: gentle ? "scale(1.035, 1.02)" : "scale(1.08, 1.04)" }, { transform: "none" }]
            : [{ opacity: .68 }, { opacity: 1 }];
        playback.current = [target.animate(frames, { duration: gentle ? 230 : 460, easing: "ease-out" })];
    };

    const surface = bg.mode === "custom" ? bg.customColor : theme.colors.surface;
    const hex = /^#[\da-f]{6}$/i.test(surface) ? parseInt(surface.slice(1), 16) : null;
    const solid = hex === null ? null : rgbLuminance(hex >> 16, (hex >> 8) & 255, hex & 255);
    const wallpaperLuminance = url ? luminance : rgbLuminance(52, 75, 99);
    const effective = bg.mode === "glass" ? (!url && bg.opacity > 0 ? solid : wallpaperLuminance)
        : wallpaperLuminance !== undefined && solid !== null ? wallpaperLuminance * (1 - bg.opacity) + solid * bg.opacity
        : solid ?? undefined;
    const contrast = widgetTextColors(bg, effective);
    const widgetTheme = { ...theme, baseColors: theme.colors, colors: { ...theme.colors, ...contrast, surface: "transparent" } };
    const wallpaper = { url: url ?? SAMPLE_WALLPAPER, mw, mh };
    const wallpaperOffset = `translate(${-x}px, ${-y}px)`;
    return <aside className="appearance-preview" aria-label={ko ? `${label} 미리보기` : `${label} preview`}>
        <div className="preview-heading"><strong>{ko ? "미리보기" : "Preview"}</strong><span>{url ? (ko ? "내 바탕화면" : "Your wallpaper") : (ko ? "예시 바탕화면" : "Sample wallpaper")}</span></div>
        {gem && <div className="gem-preview-actions">
            <button type="button" aria-pressed={inspect} onClick={() => setInspect(value => !value)}>{ko ? "실제 크기" : "Actual size"}</button>
            {previewMotion && <button type="button" disabled={previewMotion === "off"} onClick={replay}>{ko ? "움직임 재생" : "Play motion"}</button>}
        </div>}
        <div className="sample" ref={stage} data-widget-motion-surface={waterMotion !== "off" || undefined} data-inspect={inspect ? "" : undefined}
            tabIndex={inspect ? 0 : undefined} role={inspect ? "region" : undefined}
            aria-label={inspect ? (ko ? "실제 크기 위젯 미리보기" : "Actual size widget preview") : undefined}>
            <div className="preview-wallpaper" style={{ width: framedWidth * zoom, height: framedHeight * zoom }} inert>
                <div style={{ position: "absolute", inset: 0, width: framedWidth, height: framedHeight, transform: `scale(${zoom})`, transformOrigin: "top left" }}>
                    <div style={{ position: "absolute", top: surround, left: surround, width, height }}>
                        {surround > 0 && !url
                            ? <S.FakeGlassLayer $blur={0} $sample={SAMPLE_WALLPAPER} style={{ filter: "none" }} />
                            : <S.VirtualMonitor $url={wallpaper.url} $mw={mw} $mh={mh} style={{ transform: wallpaperOffset }} />}
                        <WidgetPreviewContext.Provider value>
                            <WidgetMotionContext.Provider value={waterMotion}>
                                <ThemeProvider theme={widgetTheme}>
                                    <MotionRules>
                                        <S.Shell data-widget={kind} data-gem-paper={bg.mode === "theme" && bg.opacity >= .55 || undefined} data-widget-preview data-widget-design={appearance.design}
                                            data-widget-motion={waterMotion}
                                            style={{ width, height, filter: surround ? "drop-shadow(0 3px 8px rgb(12 22 34 / .24))" : undefined,
                                                background: "transparent", borderColor: "transparent", boxShadow: "none",
                                                "--widget-ornament-opacity": appearance.intensity,
                                                "--widget-custom-text": bg.textColorMode === "custom" ? bg.textColor : undefined } as CSSProperties}>
                                            <WidgetLayers kind={kind} bg={bg} appearance={appearance} wallpaper={url ? wallpaper : undefined}
                                                sampleWallpaper={!url}
                                                wallpaperTransform={`translate(${-x + GLASS_MARGIN}px, ${-y + GLASS_MARGIN}px)`} locked={false} />
                                            <S.Content $kind={kind} data-gem-preview-content><WidgetContent kind={kind} /></S.Content>
                                        </S.Shell>
                                    </MotionRules>
                                </ThemeProvider>
                            </WidgetMotionContext.Provider>
                        </WidgetPreviewContext.Provider>
                    </div>
                </div>
            </div>
        </div>
        <div className="preview-caption"><span>{ko ? "배경" : "Backdrop"} {Math.round(bg.opacity * 100)}%</span><span>{ko ? "장식" : "Ornaments"} {appearance.design === "simple" ? 0 : Math.round(appearance.intensity * 100)}%</span></div>
        <p className="preview-note">{waterMotion !== "off" ? (ko ? "수면 위에서 포인터를 움직이거나 눌러 보세요." : "Move across the water or press to make a ripple.") : inspect
            ? (ko ? "스크롤하여 위젯의 나머지 부분을 확인할 수 있습니다." : "Scroll to see the rest of the widget.")
            : (ko ? "위젯 크기에 맞춰 축소한 고정 미리보기입니다." : "A still preview scaled to fit the widget’s size.")}</p>
    </aside>;
}
