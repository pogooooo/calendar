"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { ThemeProvider, useTheme } from "styled-components";
import { GLASS_MARGIN } from "./celestial/CelestialWidgetShell.styles";
import useWidgetStore from "@/store/useWidgetStore";
import { useT } from "@/i18n/useT";
import { invoke } from "@tauri-apps/api/core";
import { convertFileSrc } from "@tauri-apps/api/core";
import { getCurrentWindow, currentMonitor } from "@tauri-apps/api/window";
import { Settings2, Lock, X } from "lucide-react";

import type { WidgetKind } from "@/store/useWidgetStore";
import { mirrorWidgetStateToFile } from "@/lib/widgetStateFile";
import {MotionRules} from './WidgetAppearance.styles';
import {WidgetMotionContext} from './WidgetMotionContext';
import useThemeMotion from '@/hooks/useThemeMotion';
import useWidgetAppearanceWindow from '@/hooks/useWidgetAppearanceWindow';
import {normalizeWidgetAppearance,resolveWidgetEffect} from '@/lib/widgetAppearance';
import {normalizeWidgetBackground, widgetTextColors} from '@/lib/widgetBackground';
import WidgetLayers, { useWidgetShell } from "./WidgetLayers";
import { rgbLuminance } from "@/hooks/useWidgetPreviewDesktop";

interface Props {
    kind: WidgetKind;
    title: string;
    children: React.ReactNode;
    backdropLuminance?: number;
}

const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
const subscribeToPlatform = () => () => {};
const isBrowser = () => !isTauri();

async function startDrag() {
    if (!isTauri()) return;
    try {
        const win = getCurrentWindow();
        await win.startDragging();
    } catch {}
}

async function closeWindow() {
    if (!isTauri()) { window.close(); return; }
    try {
        const win = getCurrentWindow();
        await win.close();
    } catch {
        window.close();
    }
}

async function applyPriority(kind: string, priority: string) {
    if (!isTauri()) return;
    try {
        await invoke("set_widget_priority", { kind, priority });
    } catch {}
}

async function applyLocked(kind: string, locked: boolean) {
    if (!isTauri()) return;
    try {
        await invoke("set_widget_locked", { kind, locked });
    } catch {}
}

function getLuminance(hex: string): number {
    const h = hex.replace("#", "").padEnd(6, "0");
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const toLinear = (c: number) =>
        c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
export default function WidgetShell({ kind, title, children, backdropLuminance }: Props) {
    const S = useWidgetShell(kind);
    const theme = useTheme();
    const t = useT();
    const savedBg = useWidgetStore((s) => s[kind].bg);
    const bg = useMemo(()=>normalizeWidgetBackground(savedBg),[savedBg]);
    const savedAppearance=useWidgetStore(s=>s[kind].appearance);
    const appearance=normalizeWidgetAppearance(savedAppearance);
    const appMotion=useThemeMotion();
    const widgetMotion=resolveWidgetEffect(appMotion,appearance.effect);
    const openAppearance = useWidgetAppearanceWindow();
    const browser = useSyncExternalStore(subscribeToPlatform, isBrowser, () => false);
    const sampleWallpaper = browser && backdropLuminance === undefined;
    const [locked, setLocked] = useState(false);
    const [wallpaper, setWallpaper] = useState({ url: "", mw: 1920, mh: 1080 });
    const [sampledLuminance, setSampledLuminance] = useState<number | null>(null);

    const monitorRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!isTauri()) return;

        try { localStorage.setItem(`cronos-widget-open:${kind}`, "1"); } catch {}
        mirrorWidgetStateToFile();

        const win = getCurrentWindow();
        let timer: number | undefined;

        const save = async () => {
            try {
                const sf = await win.scaleFactor();
                const pos = await win.outerPosition();
                const size = await win.innerSize();
                localStorage.setItem(`cronos-widget-bounds:${kind}`, JSON.stringify({
                    x: pos.x / sf,
                    y: pos.y / sf,
                    w: size.width / sf,
                    h: size.height / sf,
                }));
                mirrorWidgetStateToFile();
            } catch {}
        };

        const schedule = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(save, 400);
        };

        const unMoved = win.onMoved(schedule);
        const unResized = win.onResized(schedule);

        return () => {
            unMoved.then(f => f()).catch(() => {});
            unResized.then(f => f()).catch(() => {});
            window.clearTimeout(timer);
        };
    }, [kind]);
    const surfaceColor = theme?.colors?.surface;

    const bgRef = useRef(bg);

    useEffect(() => {
        bgRef.current = bg;
    }, [bg]);

    /**
     * 벽지를 아직 못 읽었을 때(브라우저·첫 프레임·벽지 읽기 실패) 쓰는 글자색.
     *
     * 예전에는 흰색으로 시작해서, 밝은 테마 위젯이 흰 바탕에 흰 글씨로 떴다.
     * 바탕색만으로도 밝고 어두움은 알 수 있으니 그걸로 먼저 정하고,
     * 벽지를 읽고 나면 그 값으로 바꾼다. 유리 모드는 벽지를 모르면 테마 글자색을 둔다.
     */
    const solidLuminance = getLuminance(bg.mode === "custom" ? bg.customColor : surfaceColor || "#ffffff");
    const wallpaperLuminance = sampledLuminance ?? backdropLuminance;
    const effectiveLuminance = bg.mode === "glass"
        ? wallpaperLuminance ?? (sampleWallpaper && bg.opacity > 0 ? solidLuminance : null)
        : solidLuminance * bg.opacity + (wallpaperLuminance ?? solidLuminance) * (1 - bg.opacity);

    const widgetTheme = useMemo(() => {
        return {
            ...theme,
            colors: {
                ...theme?.colors,
                ...widgetTextColors(bg, effectiveLuminance),
                surface: "transparent",
            },
            // 모달처럼 불투명해야 하는 요소가 되돌려 쓸 원본 색상
            baseColors: theme?.colors,
        };
    }, [theme, bg, effectiveLuminance]);

    const handleLock = useCallback(() => {
        setLocked(true);
        applyLocked(kind, true);
    }, [kind]);

    const handleUnlock = useCallback(() => {
        setLocked(false);
        applyLocked(kind, false);
    }, [kind]);

    useEffect(() => {
        applyPriority(kind, "bottom");
    }, [kind]);

    useEffect(() => {
        let cancelled = false;
        let rafId = 0;
        let timerId = 0;
        let wallTimer = 0;
        let onFocus: (() => void) | undefined;
        let unlistenMove: (() => void) | undefined;
        let objUrl = "";

        async function setupWallpaperSync() {
            if (!isTauri()) return;

            try {
                const path = await invoke<string>("get_wallpaper_path");
                if (!path) return;

                let wallPath = path;
                let assetUrl = convertFileSrc(path);
                const img = new Image();
                img.crossOrigin = "anonymous";
                // 벽지를 읽어 들인다 — 켤 때, 그리고 벽지가 바뀌었을 때(슬라이드 쇼·바꿈). 예전엔 켤 때 한 번뿐이라 바뀐 벽지와 어긋났다
                const loadImage = async (): Promise<boolean> => {
                    let next = assetUrl;
                    try {
                        const res = await fetch(assetUrl);
                        if (res.ok && !cancelled) next = URL.createObjectURL(await res.blob());
                    } catch {}
                    const nextObjectUrl = next.startsWith("blob:") ? next : "";
                    if (cancelled) return false;
                    img.src = next;
                    try {
                        await img.decode();
                    } catch {
                        if (nextObjectUrl) URL.revokeObjectURL(nextObjectUrl);
                        return false;
                    }
                    if (cancelled) {
                        if (nextObjectUrl) URL.revokeObjectURL(nextObjectUrl);
                        return false;
                    }
                    if (objUrl) URL.revokeObjectURL(objUrl);
                    objUrl = nextObjectUrl;
                    return true;
                };
                if (!await loadImage()) return;

                const win = getCurrentWindow();
                let mx = 0, my = 0, mw = 1920, mh = 1080, sf = 1;
                let baseOffsetX = 0, baseOffsetY = 0;
                let refreshingWallpaper = false;

                const updateMonitor = async () => {
                    const monitor = await currentMonitor();
                    sf = monitor?.scaleFactor ?? window.devicePixelRatio ?? 1;
                    mw = (monitor?.size.width ?? 1920) / sf;
                    mh = (monitor?.size.height ?? 1080) / sf;
                    mx = (monitor?.position.x ?? 0) / sf;
                    my = (monitor?.position.y ?? 0) / sf;
                    if (!cancelled) setWallpaper({ url: objUrl || assetUrl, mw, mh });
                };

                const refreshWallpaper = async () => {
                    if (cancelled || refreshingWallpaper) return;
                    refreshingWallpaper = true;
                    try {
                        const now = await invoke<string>("get_wallpaper_path");
                        if (cancelled || !now || now === wallPath) return;
                        assetUrl = convertFileSrc(now);
                        if (!await loadImage()) return;
                        wallPath = now;
                        setWallpaper({ url: objUrl || assetUrl, mw, mh });
                    } catch {} finally {
                        refreshingWallpaper = false;
                    }
                };
                wallTimer = window.setInterval(refreshWallpaper, 5 * 60 * 1000);
                onFocus = () => { void refreshWallpaper(); };
                window.addEventListener("focus", onFocus);

                const syncOffset = async () => {
                    const pos = await win.outerPosition();
                    const logicalX = pos.x / sf;
                    const logicalY = pos.y / sf;
                    if (window.screenX !== 0 || window.screenY !== 0) {
                        baseOffsetX = logicalX - window.screenX;
                        baseOffsetY = logicalY - window.screenY;
                    }
                };

                await updateMonitor();
                await syncOffset();
                if (cancelled) return;

                let lastRelX = -9999;
                let lastRelY = -9999;
                let lastLumUpdate = 0;
                let lastMonitor: HTMLDivElement | null = null;
                let lastSample = "";

                const canvas = document.createElement('canvas');
                canvas.width = 1;
                canvas.height = 1;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });

                const tick = () => {
                    if (cancelled) return;

                    const currentX = window.screenX + baseOffsetX;
                    const currentY = window.screenY + baseOffsetY;
                    const newRelX = currentX - mx;
                    const newRelY = currentY - my;
                    const curBg = bgRef.current;

                    const monitor = monitorRef.current;
                    if (monitor) {
                        if (monitor !== lastMonitor || newRelX !== lastRelX || newRelY !== lastRelY) {
                            lastRelX = newRelX;
                            lastRelY = newRelY;
                            monitor.style.transform = `translate(${-newRelX + GLASS_MARGIN}px, ${-newRelY + GLASS_MARGIN}px)`;
                        }
                    }
                    lastMonitor = monitor;

                    const now = performance.now();
                    if (now - lastLumUpdate > 150 && ctx && img.naturalWidth > 0 && curBg.autoTextColor) {
                        lastLumUpdate = now;
                        const sample = `${img.src}|${newRelX},${newRelY},${mw},${mh},${window.innerWidth},${window.innerHeight}`;
                        const scaleX = img.naturalWidth / mw;
                        const scaleY = img.naturalHeight / mh;
                        const srcX = Math.max(0, newRelX * scaleX);
                        const srcY = Math.max(0, newRelY * scaleY);
                        const srcW = Math.min(img.naturalWidth - srcX, window.innerWidth * scaleX);
                        const srcH = Math.min(img.naturalHeight - srcY, window.innerHeight * scaleY);

                        if (sample !== lastSample && srcW > 0 && srcH > 0) {
                            lastSample = sample;
                            try {
                                ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, 1, 1);
                                const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
                                setSampledLuminance(rgbLuminance(r, g, b));
                            } catch {
                                // The webview can display a wallpaper even when it blocks canvas reads.
                            }
                        }
                    }

                    if (monitor) {
                        rafId = requestAnimationFrame(tick);
                    } else {
                        timerId = window.setTimeout(() => {
                            if (!cancelled) tick();
                        }, 200);
                    }
                };
                tick();

                unlistenMove = await win.onMoved(async ({ payload }) => {
                    // 다른 모니터로 옮겨 가면 그 모니터의 자리·크기·배율로 다시 — 예전엔 켤 때의 모니터만 알아 유리 바탕이 어긋났다
                    const x = payload.x / sf, y = payload.y / sf;
                    if (x < mx || y < my || x >= mx + mw || y >= my + mh) await updateMonitor();
                    await syncOffset();
                });
                if (cancelled) unlistenMove();
            } catch {}
        }

        setupWallpaperSync();

        return () => {
            cancelled = true;
            cancelAnimationFrame(rafId);
            clearTimeout(timerId);
            clearInterval(wallTimer);
            if (onFocus) window.removeEventListener("focus", onFocus);
            if (unlistenMove) unlistenMove();
            if (objUrl) URL.revokeObjectURL(objUrl);
        };
    }, []);

    const handleContextMenu = useCallback((e: React.MouseEvent) => {
        if (locked) {
            e.preventDefault();
            handleUnlock();
        }
    }, [locked, handleUnlock]);

    return (
        <WidgetMotionContext.Provider value={appearance.effect}><MotionRules><S.Shell
            style={{background:'transparent',borderColor:'transparent',boxShadow:'none',
                '--widget-ornament-opacity': appearance.intensity,
                '--widget-custom-text': bg.textColorMode === 'custom' ? bg.textColor : undefined} as React.CSSProperties}
            data-widget={kind} data-gem-paper={bg.mode === "theme" && bg.opacity >= .55 || undefined}
            data-widget-design={appearance.design}
            data-widget-motion={widgetMotion}
            $locked={locked}
            onContextMenu={handleContextMenu}
        >
            <ThemeProvider theme={widgetTheme}>
                <WidgetLayers kind={kind} bg={bg} appearance={appearance} wallpaper={wallpaper}
                    monitorRef={monitorRef} locked={locked} sampleWallpaper={sampleWallpaper} />

                {!locked && (
                    <S.TopBar
                        title={browser ? undefined : t.widgetShell.moveHint}
                        onMouseDown={(event) => { if (event.button === 0) void startDrag(); }}
                    >
                        <S.Gem $grip title={title} />
                        <S.Rule />
                        <S.BtnGroup
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <S.Control
                                type="button"
                                title={t.widgetShell.appearance}
                                aria-label={t.widgetShell.appearance}
                                onClick={() => void openAppearance(kind, true)}
                            ><Settings2 size={14} /></S.Control>
                            <S.Control type="button" title={t.widgetShell.lock} aria-label={t.widgetShell.lock} onClick={handleLock}><Lock size={14} /></S.Control>
                            <S.Control
                                type="button"
                                $danger
                                title={t.widgetShell.close}
                                aria-label={t.widgetShell.close}
                                onClick={async () => {
                                    try { localStorage.setItem(`cronos-widget-open:${kind}`, "0"); } catch {}
                                    await mirrorWidgetStateToFile();
                                    closeWindow();
                                }}
                            ><X size={14} /></S.Control>
                        </S.BtnGroup>
                    </S.TopBar>
                )}

                <S.Content ref={contentRef} $kind={kind} $locked={locked}>
                    {children}
                </S.Content>
            </ThemeProvider>
        </S.Shell></MotionRules></WidgetMotionContext.Provider>
    );
}
