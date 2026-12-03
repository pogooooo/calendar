"use client";
import { useThemeFamily } from "@/styles/themed";
import type { WidgetKind } from "@/store/useWidgetStore";
import CelestialWidgetDecor from "./celestial/CelestialWidgetDecor";
import MapleWidgetDecor from "./maple/MapleWidgetDecor";
import OceanWidgetDecor from "./ocean/OceanWidgetDecor";
import GemWidgetDecor from "./gem/GemWidgetDecor";

const VIEWS = { celestial: CelestialWidgetDecor, maple: MapleWidgetDecor, ocean: OceanWidgetDecor, gem: GemWidgetDecor };

/**
 * 위젯 판의 바탕 무늬 — 갈래마다 앱의 바탕을 닮게(사용자: "위젯도 테마랑 같은 느낌이면, 너무 평범해").
 * Celestial 은 금선과 천체 문양, Maple 은 눌러 말린 잎과 제본선, Ocean 은 유리 테의 빛을 사용한다.
 * Ocean의 물빛은 배경 불투명도와 별도로 움직이며 모션 설정을 따른다.
 * 배경과 독립적인 장식 불투명도를 쓴다. 칸이 판을 가득 채우는 위젯(달력·주간)에서는 큰 그림(혼천의·가지·방울)을
 * 줄인다(busy) — 날짜 숫자 뒤에 겹쳐 읽기 어려웠다.
 */
export default function WidgetDecor({ kind, locked, intensity=1, bodyOpacity }: { kind: WidgetKind; locked: boolean; intensity?: number; bodyOpacity?: number }) {
    const family = useThemeFamily();
    if (family === "ocean") return <OceanWidgetDecor bodyOpacity={bodyOpacity} intensity={intensity} />;
    const View = VIEWS[family];
    const busy = kind === "monthly" || kind === "weekly";
    return (
        <div data-widget-decoration aria-hidden style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", opacity: intensity }}>
            {/* useThemeFamily selects a module component; no new component is created here. */}
            {/* eslint-disable-next-line react-hooks/static-components */}
            <View kind={kind} locked={locked} busy={busy} />
        </div>
    );
}
