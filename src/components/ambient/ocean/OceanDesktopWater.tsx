"use client";

import * as S from "./OceanDesktopWater.styles";
import useThemeMotion from '@/hooks/useThemeMotion';
import OceanShoreSurface from '@/components/widget/ocean/OceanShoreSurface';

export default function OceanDesktopWater() {
    const motion = useThemeMotion();
    return <S.Water aria-hidden data-ocean-desktop>
        {motion !== 'off' && <OceanShoreSurface motion={motion} body={1} ornaments={1} />}
    </S.Water>;
}
