import type { HomeLayoutProps } from "../HomeLayout.types";
import * as S from "./GemHomeLayout.styles";

export default function GemHomeLayout(p: HomeLayoutProps) {
    return <S.Home data-theme-layout="gem-home">
        <S.Header>
            <S.Almanac>{p.arch}<nav>{p.navigation}</nav></S.Almanac>
        </S.Header>
        <S.ReadingGrid data-gem-route-content {...p.listProps}>{p.today}{p.upcoming}</S.ReadingGrid>
        <S.Collections data-gem-route-content>
            <section>{p.challenges}</section>
            <section>{p.anniversaries}</section>
        </S.Collections>
        <S.Projects data-gem-route-content>{p.projects}</S.Projects>
        {p.dialogs}
    </S.Home>;
}
