"use client";

import { CornerStars, MenuCrown } from "@/components/ornament/celestial/ControlOrnaments";
import * as React from "react";
import { createPortal } from 'react-dom';
import usePresentation from '@/hooks/usePresentation';
import { motion, AnimatePresence } from "framer-motion";
import { Settings2 } from "lucide-react";
import { useTheme } from "styled-components";
import { CategoryType } from "@/types/calendar";
import { useT } from "@/i18n/useT";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import useThemeMotion from '@/hooks/useThemeMotion';
import * as CelestialS from "./celestial/CategoryFilter.styles";
import * as MapleS from "./maple/CategoryFilter.styles";
import * as OceanS from './ocean/CategoryFilter.styles';
import * as GemS from './gem/GemCategoryFilter.styles';

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const STYLES: ThemeImpls<typeof CelestialS> = { celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: GemS };

interface CategoryFilterProps {
    categories: CategoryType[];
    selectedCategoryIds: string[];
    onToggle: (categoryId: string) => void;
    showProjects?: boolean;
    onToggleProjects?: () => void;
    showChallenges?: boolean;
    onToggleChallenges?: () => void;
}

export default function CategoryFilter({
                                           categories,
                                           selectedCategoryIds,
                                           onToggle,
                                           showProjects,
                                           onToggleProjects,
                                           showChallenges,
                                           onToggleChallenges
                                       }: CategoryFilterProps) {
    const S = usePickTheme(STYLES);
    const [isOpen, setIsOpen] = React.useState(false);
    const [openUp, setOpenUp] = React.useState(false);
    const anchorRef = React.useRef<HTMLDivElement>(null);
    const panelRef = React.useRef<HTMLDivElement>(null);
    const presentation = usePresentation();
    const floating = S === OceanS && (presentation === 'web' || presentation === 'desktop-app');
    const theme = useTheme();
    const t = useT();
    const motionLevel=useThemeMotion();
    React.useEffect(()=>{
        if(!isOpen) return;
        const onKey=(event:KeyboardEvent)=>{
            if(event.key==='Escape' && !event.defaultPrevented) {
                event.preventDefault();setIsOpen(false);
                anchorRef.current?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});
            }
        };
        window.addEventListener('keydown',onKey);
        return ()=>window.removeEventListener('keydown',onKey);
    },[isOpen]);

    React.useLayoutEffect(() => {
        if (!isOpen || !anchorRef.current) return;
        const anchor = anchorRef.current;
        const panel = panelRef.current;
        const place = () => {
            const rect = anchor.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const up = spaceBelow < 260 && rect.top > spaceBelow;
            setOpenUp(up);
            if (!panel || !floating) return;
            // Header and day pane are separate clipping/scrolling surfaces.
            // Position in viewport coordinates even after dragging the divider.
            panel.style.right = Math.max(12, Math.min(window.innerWidth - rect.right, window.innerWidth - panel.offsetWidth - 12)) + 'px';
            panel.style.top = up ? 'auto' : rect.bottom + 6 + 'px';
            panel.style.bottom = up ? window.innerHeight - rect.top + 6 + 'px' : 'auto';
            panel.style.maxHeight = Math.min(420, Math.max(0, (up ? rect.top : spaceBelow) - 18)) + 'px';
        };
        place();
        if (!floating || !panel) return;
        panel.querySelector('button')?.focus({ preventScroll: true });
        const dismiss = (e: Event) => {
            if (e.target instanceof Node && !panel.contains(e.target) && !anchor.contains(e.target)) setIsOpen(false);
        };
        window.addEventListener('resize', place);
        document.addEventListener('scroll', dismiss, true);
        document.addEventListener('focusin', dismiss);
        return () => {
            window.removeEventListener('resize', place);
            document.removeEventListener('scroll', dismiss, true);
            document.removeEventListener('focusin', dismiss);
        };
    }, [isOpen, floating]);

    const hasExtras = !!onToggleProjects || !!onToggleChallenges;

    const menu = (
        <AnimatePresence>
            {isOpen && (
                <>
                    <S.SettingsBackdrop data-floating-filter={floating || undefined} onClick={() => setIsOpen(false)} />

                    <S.SettingsPopover
                        ref={panelRef}
                        data-floating-filter={floating || undefined}
                        role="group"
                        aria-label={t.popup.display}
                        as={motion.div}
                        $openUp={openUp}
                        initial={motionLevel==='off'?false:{ opacity: 0, y: motionLevel==='full'?(openUp ? 8 : -8):0 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: motionLevel==='full'?(openUp ? 8 : -8):0 }}
                        transition={{ duration: motionLevel==='off'?0:0.16, ease: "easeOut" }}
                    >
                        {S === CelestialS && <><CornerStars four /><MenuCrown /></>}
                        <div className="popover-content">
                            {hasExtras && <S.PopoverLabel>{t.popup.display}</S.PopoverLabel>}

                            {onToggleProjects && (
                                <S.MenuItem type="button" aria-pressed={!!showProjects} onClick={onToggleProjects} $isSelected={!!showProjects}>
                                    <S.CategoryColorDot
                                        $color={theme?.colors.primary || '#ffffff'}
                                        $isSelected={!!showProjects}
                                    />
                                    <span className="item-name">{t.popup.projectTodos}</span>
                                </S.MenuItem>
                            )}

                            {onToggleChallenges && (
                                <S.MenuItem type="button" aria-pressed={!!showChallenges} onClick={onToggleChallenges} $isSelected={!!showChallenges}>
                                    <S.CategoryColorDot
                                        $color={theme.colors.primary}
                                        $isSelected={!!showChallenges}
                                    />
                                    <span className="item-name">{t.popup.challenges}</span>
                                </S.MenuItem>
                            )}

                            {hasExtras && categories.length > 0 && <S.Divider />}

                            {categories.length > 0 && <S.PopoverLabel>{t.popup.category}</S.PopoverLabel>}

                            {categories.map((cat) => {
                                const isSelected = selectedCategoryIds.includes(cat.id);
                                return (
                                    <S.MenuItem
                                        type="button"
                                        aria-pressed={isSelected}
                                        key={cat.id}
                                        onClick={() => onToggle(cat.id)}
                                        $isSelected={isSelected}
                                    >
                                        <S.CategoryColorDot $color={cat.color} $isSelected={isSelected} />
                                        <span className="item-name">{cat.name}</span>
                                    </S.MenuItem>
                                );
                            })}
                        </div>
                    </S.SettingsPopover>
                </>
            )}
        </AnimatePresence>
    );
    return (
        <S.SettingsContainer ref={anchorRef}>
            <S.SetCategoryButton type="button" aria-label={t.popup.display} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
                {S === CelestialS ? t.popup.display : <Settings2 strokeWidth={1.5} size={24} />}
            </S.SetCategoryButton>

            {floating && isOpen ? createPortal(menu, document.body) : menu}
        </S.SettingsContainer>
    );
}
