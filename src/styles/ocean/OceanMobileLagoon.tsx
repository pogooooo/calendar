"use client";

import { useEffect } from "react";
import useThemeMotion from "@/hooks/useThemeMotion";
import { lagoonControls } from "./interactions";
import Surface from "./OceanMobileLagoon.styles";

export default function OceanMobileLagoon() {
    const motion = useThemeMotion();
    useEffect(() => {
        if (motion === "off") return;
        let clear: (() => void) | undefined;
        const stop = () => clear?.();
        const press = (event: MouseEvent) => {
            if (document.hidden || event.button !== 0 || !(event.target instanceof Element)) return;
            const button = event.target.closest<HTMLElement>(lagoonControls);
            if (!button || button.closest(':disabled, [aria-disabled="true"], [inert], [data-preview-tools], [data-day-time-handle], [data-drag-active]')) return;
            const rect = button.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            clear?.();
            const clip = document.createElement("span");
            clip.dataset.lagoonRipple = "";
            clip.setAttribute("aria-hidden", "true");
            // A menu item can unmount in this same click. Keep the reflection at its last painted bounds.
            Object.assign(clip.style, {
                left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px',
                borderRadius: getComputedStyle(button).borderRadius,
            });
            const ring = document.createElement("i");
            const x = event.detail === 0 ? rect.width / 2 : event.clientX - rect.left;
            const y = event.detail === 0 ? rect.height / 2 : event.clientY - rect.top;
            ring.style.left = `${x - 16}px`;
            ring.style.top = `${y - 16}px`;
            clip.append(ring);
            document.body.append(clip);
            const animation = ring.animate([
                { transform: "scale(.3)", opacity: .9 },
                { transform: motion === "full" ? "scale(3)" : "scale(1.35)", opacity: 0 }
            ], { duration: motion === "full" ? 330 : 150, easing: "cubic-bezier(.2,.65,.3,1)" });
            animation.id = "ocean-mobile-ripple";
            clear = () => { animation.onfinish = null; animation.cancel(); clip.remove(); clear = undefined; };
            animation.onfinish = clear;
        };
        document.addEventListener("click", press, { capture: true, passive: true });
        document.addEventListener("scroll", stop, { capture: true, passive: true });
        window.addEventListener("resize", stop);
        return () => {
            document.removeEventListener("click", press, true);
            document.removeEventListener("scroll", stop, true);
            window.removeEventListener("resize", stop);
            stop();
        };
    }, [motion]);
    return <Surface />;
}
