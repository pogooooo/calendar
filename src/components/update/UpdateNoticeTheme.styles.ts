import type { ThemeImpls } from "@/styles/themed";
import * as Celestial from "./celestial/CelestialUpdateNotice.styles";
import * as Maple from "./maple/MapleUpdateNotice.styles";
import * as Ocean from "./ocean/OceanUpdateNotice.styles";

export const updateNoticeThemes: ThemeImpls<typeof Celestial> = {
    celestial: Celestial,
    maple: Maple,
    ocean: Ocean,
};
