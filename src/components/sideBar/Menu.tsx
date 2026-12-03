import SidebarMenuButton from "@/components/button/sidebarMenu/SidebarMenuButton";
import { usePathname } from "next/navigation";
import { useScreenNavigation } from "@/components/navigation/useScreenNavigation";
import { Layers, Calendar, Kanban, Trophy, Cake, MonitorDown, Search, LayoutGrid } from "lucide-react";
import { openQuickNavigation } from "@/components/navigation/QuickNavigation";
import NavIcon from "@/assets/NavIcon";
import { useT } from "@/i18n/useT";
import usePresentation from "@/hooks/usePresentation";
import { usePickTheme, useThemeFamily, type ThemeImpls } from "@/styles/themed";
import * as CelestialS from "./celestial/CelestialSideBar.styles";
import * as MapleS from "./maple/MapleSideBar.styles";
import * as OceanS from './ocean/OceanSideBar.styles';
import * as GemS from "./gem/GemSideBar.styles";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const STYLES: ThemeImpls<typeof CelestialS> = { celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: GemS };

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

const Menu = ({ activePath }: { activePath?: string }) => {
    const S = usePickTheme(STYLES);
    const gem = useThemeFamily() === "gem";
    const navigate = useScreenNavigation();
    const path = usePathname();
    const pathname = activePath ?? path;
    const t = useT();

    const presentation = usePresentation();

    // 아이콘은 갈래마다 다르다 — Celestial 은 lucide 선 아이콘, Maple 은 먹 아이콘 시트(D1)
    const items = [
        { path: "/category", label: t.sidebar.categories, icon: <NavIcon name="category" size={26} fallback={<Layers size={26} />} /> },
        { path: "/calendar", label: t.sidebar.calendar, icon: <NavIcon name="calendar" size={26} fallback={<Calendar size={26} />} /> },
        { path: "/project", label: t.sidebar.project, icon: <NavIcon name="project" size={26} fallback={<Kanban size={26} />} /> },
        { path: "/challenge", label: t.sidebar.challenge, icon: <NavIcon name="challenge" size={26} fallback={<Trophy size={26} />} /> },
        { path: "/anniversary", label: t.sidebar.anniversary, icon: <NavIcon name="anniversary" size={26} fallback={<Cake size={26} />} /> },
        ...(presentation === "web" ? [{ path: "/download", label: t.sidebar.download, icon: <NavIcon name="download" size={26} fallback={<MonitorDown size={26} />} /> }] : []),
    ];

    return(
        <S.MenuWrapper>
            <S.Divider aria-hidden><i /></S.Divider>
            <SidebarMenuButton label={gem ? t.interaction.quickFind : `${t.interaction.quickFind} · Ctrl K`}
                title={gem ? `${t.interaction.quickFind} · Ctrl K` : undefined} aria-keyshortcuts="Control+K Meta+K"
                onClick={openQuickNavigation}><Search size={24} /></SidebarMenuButton>

            {presentation === "desktop-app" && (
                <SidebarMenuButton
                    type="button"
                    data-widget-settings-shortcut
                    label={t.sidebar.widgetSettings}
                    onClick={() => navigate("/settings?tab=widget")}
                >
                    <LayoutGrid size={21} aria-hidden="true" />
                </SidebarMenuButton>
            )}

            {items.map((item, i) => (
                <SidebarMenuButton
                    key={item.path}
                    label={item.label}
                    $numeral={ROMAN[i] ?? String(i + 1)}
                    $active={pathname?.startsWith(item.path)}
                    aria-current={pathname?.startsWith(item.path) ? "page" : undefined}
                    onClick={() => { navigate(item.path) }}
                >
                    {item.icon}
                </SidebarMenuButton>
            ))}
        </S.MenuWrapper>
    )
}

export default Menu;
