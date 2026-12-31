import type { CalendarLayoutProps } from "../CalendarLayout.types";
import usePresentation from "@/hooks/usePresentation";
import CalendarSplit from "../CalendarSplit";
import { Frame } from "./OceanWorkspace.styles";

export default function OceanCalendarLayout(props: CalendarLayoutProps) {
    const desk = usePresentation() === "desktop-app";
    return <Frame data-theme-layout="ocean-calendar"><CalendarSplit {...props} stacked={!desk} stackAt={960} /></Frame>;
}
