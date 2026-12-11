"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import useThemeMotion from "@/hooks/useThemeMotion";
import { Decor } from "./OceanWidgetDecor.styles";
import { mountLagoonSurface } from "./lagoonSurface";

export default function OceanWidgetDecor() {
    const ref = useRef<HTMLDivElement>(null);
    const motion = useThemeMotion();
    useEffect(() => {
        if (motion !== "off" && ref.current) return mountLagoonSurface(ref.current, motion);
    }, [motion]);

    return <Decor ref={ref} aria-hidden="true" data-ocean-water={motion}>
        <div className="surface">
            <Image className="caustics" src="/themes/ocean/widget-caustics.webp" alt="" unoptimized
                width={880} height={586} draggable={false} />
            <canvas />
        </div>
        <span className="air-pocket" /><span className="air-pocket small" />
        <span className="meniscus" />
    </Decor>;
}
