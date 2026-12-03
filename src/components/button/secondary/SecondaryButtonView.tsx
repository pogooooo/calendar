"use client";

import React from 'react';
import { Slot } from "@radix-ui/react-slot";
import type { ButtonProps } from "./celestial/SecondaryButton.styles";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import * as CelestialS from "./celestial/SecondaryButton.styles";
import * as MapleS from "./maple/SecondaryButton.styles";
import * as OceanS from './ocean/SecondaryButton.styles';
import styled, { css } from "styled-components";
import { gemButton, gemQuietButton } from "@/features/gem/GemLive.styles";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const GemSecondaryButton = styled(CelestialS.SecondaryButton)`
    ${({ $variant }) => $variant === "primary" ? gemButton : gemQuietButton}
    ${({ $variant }) => $variant === "danger" && css`
        color: ${({ theme }) => theme.colors.error};
        border-color: currentColor;
        &:hover:not(:disabled) { color: ${({ theme }) => theme.colors.error}; border-color: currentColor; }
    `}
    min-width: min(100%, 44px);
    padding-inline: 8px;
    font-size: .9rem;
    &::after { content: none; }
`;
const STYLES: ThemeImpls<typeof CelestialS> = {
    celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: { SecondaryButton: GemSecondaryButton },
};

export type { ButtonProps } from "./celestial/SecondaryButton.styles";


function hasVisibleLabel(children: React.ReactNode): boolean {
    return React.Children.toArray(children).some(child => {
        if (typeof child === 'string' || typeof child === 'number') return String(child).trim().length > 0;
        if (!React.isValidElement<{ children?: React.ReactNode; 'aria-hidden'?: boolean | string; className?: string }>(child)) return false;
        const { children: inner, 'aria-hidden': hidden, className } = child.props;
        return child.type !== 'svg' && hidden !== true && hidden !== 'true'
            && !className?.split(/\s+/).includes('sr-only') && hasVisibleLabel(inner);
    });
}

const SecondaryButtonView = React.forwardRef<HTMLButtonElement, ButtonProps>(({ asChild, $variant, ...props }, ref) => {
    const S = usePickTheme(STYLES);
    const celestial = S === CelestialS;
    const variant = $variant ?? (celestial && props.type === "submit" ? "primary" : "default");
    const textButton = celestial && hasVisibleLabel(props.children) || undefined;
    if (asChild) {
        return (
            <S.SecondaryButton as={Slot} ref={ref} $variant={celestial ? variant : undefined}
                data-text-button={textButton} data-lagoon-action={S === OceanS ? variant : undefined} {...props}>
                {props.children}
            </S.SecondaryButton>
        );
    }
    return <S.SecondaryButton ref={ref} $variant={variant} data-text-button={textButton} data-lagoon-action={S === OceanS ? variant : undefined} {...props} />;
});

SecondaryButtonView.displayName = 'CelestialSecondaryInput';

export default SecondaryButtonView;
