"use client";

import { CornerStars, MenuCrown } from "@/components/ornament/celestial/ControlOrnaments";
import * as React from "react";
import { createPortal } from "react-dom";
import { useT } from "@/i18n/useT";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import * as CelestialS from "./celestial/CelestialSelect.styles";
import * as MapleS from "./maple/MapleSelect.styles";
import * as OceanS from './ocean/OceanSelect.styles';
import styled from "styled-components";
import { gemField, gemPanel } from "@/features/gem/GemLive.styles";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const GemTrigger = styled(OceanS.Trigger)`
    ${gemField}
    padding-inline: 13px;
`;
const GemMenu = styled(OceanS.Menu)`${gemPanel} backdrop-filter: none;`;
const GemItem = styled(OceanS.Item)`
    border-radius: var(--gem-radius);
    &[aria-selected="true"] { background: color-mix(in srgb, ${({ theme }) => theme.colors.primary} 16%, transparent); }
`;
const STYLES: ThemeImpls<typeof CelestialS> = {
    celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: { ...OceanS, Trigger: GemTrigger, Menu: GemMenu, Item: GemItem },
};

export interface SelectOption {
    value: string;
    label: string;
    /** 카테고리처럼 색이 있는 항목이면 마름모 대신 색 점을 보여준다 */
    color?: string;
    disabled?: boolean;
}

interface Props {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    disabled?: boolean;
    size?: "sm" | "md";
    ariaLabel?: string;
    className?: string;
}

const MENU_GAP = 4;

export default function Select({
    value, onChange, options, placeholder,
    disabled, size = "md", ariaLabel, className,
}: Props) {
    const S = usePickTheme(STYLES);
    const celestial = S === CelestialS;
    const listId = React.useId();
    const valueId = `${listId}-value`;
    const t = useT();
    const hint = placeholder ?? t.form.choose;
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const menuRef = React.useRef<HTMLDivElement>(null);
    const [open, setOpen] = React.useState(false);
    const [pos, setPos] = React.useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
    const focusOnOpen = React.useRef(false);

    const selected = options.find(o => o.value === value) ?? null;

    const place = React.useCallback(() => {
        const rect = triggerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const viewport = window.visualViewport;
        const minTop = (viewport?.offsetTop ?? 0) + 8;
        const minLeft = (viewport?.offsetLeft ?? 0) + 8;
        const maxBottom = minTop + (viewport?.height ?? window.innerHeight) - 16;
        const maxRight = minLeft + (viewport?.width ?? window.innerWidth) - 16;
        const width = Math.min(Math.max(rect.width, 184), maxRight - minLeft);
        const left = Math.max(minLeft, Math.min(rect.left, maxRight - width));
        const below = maxBottom - rect.bottom - MENU_GAP;
        const above = rect.top - MENU_GAP - minTop;
        const menu = menuRef.current;
        const inner = menu?.querySelector(".ce-list");
        const contentHeight = menu ? menu.scrollHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0) : 240;
        const flips = below < contentHeight && above > below;
        const maxHeight = Math.max(0, Math.min(264, flips ? above : below));
        const measured = Math.min(contentHeight + 2, maxHeight);
        const top = flips ? rect.top - MENU_GAP - measured : rect.bottom + MENU_GAP;
        setPos(p => p && p.top === top && p.left === left && p.width === width && p.maxHeight === maxHeight
            ? p : { top, left, width, maxHeight });
    }, []);

    // 모달 안에서 잘리지 않도록 화면 기준으로 띄우고, 아래가 좁으면 위로 뒤집는다
    React.useLayoutEffect(() => {
        if (!open) return;
        place();
    }, [open, place]);

    const positioned = pos !== null;
    React.useLayoutEffect(() => {
        if (open && positioned) place();
    }, [open, positioned, place]);

    const close = (restoreFocus = false) => {
        focusOnOpen.current = false;
        setOpen(false);
        if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    };

    React.useEffect(() => {
        if (!open) return;

        const onDown = (e: PointerEvent) => {
            const t = e.target as Node;
            if (menuRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
            setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                // 목록만 닫고 뒤의 모달은 열어 둔다
                e.stopImmediatePropagation();
                e.preventDefault();
                setOpen(false);
                triggerRef.current?.focus({ preventScroll: true });
            }
        };
        const reposition = (event: Event) => {
            if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
            place();
        };
        const viewport = window.visualViewport;

        window.addEventListener("pointerdown", onDown);
        window.addEventListener("keydown", onKey, true);
        window.addEventListener("resize", reposition);
        window.addEventListener("scroll", reposition, true);
        viewport?.addEventListener("resize", reposition);
        viewport?.addEventListener("scroll", reposition);
        return () => {
            window.removeEventListener("pointerdown", onDown);
            window.removeEventListener("keydown", onKey, true);
            window.removeEventListener("resize", reposition);
            window.removeEventListener("scroll", reposition, true);
            viewport?.removeEventListener("resize", reposition);
            viewport?.removeEventListener("scroll", reposition);
        };
    }, [open, place]);

    const optionButtons = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? []);

    React.useLayoutEffect(() => {
        if (!open || !positioned) return;
        const menu = menuRef.current;
        const list = menu?.querySelector<HTMLElement>(".ce-list") ?? menu;
        const buttons = Array.from(list?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? []);
        const row = buttons.find(button => button.getAttribute("aria-selected") === "true") ?? buttons[0];
        if (!row || !list) return;
        const bounds = row.getBoundingClientRect();
        const viewport = list.getBoundingClientRect();
        if (bounds.top < viewport.top) list.scrollTop += bounds.top - viewport.top;
        else if (bounds.bottom > viewport.bottom) list.scrollTop += bounds.bottom - viewport.bottom;
        if (focusOnOpen.current) {
            focusOnOpen.current = false;
            row.focus();
        }
    }, [open, positioned]);

    const onTriggerKey = (e: React.KeyboardEvent) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            if (!open) { focusOnOpen.current = true; setOpen(true); return; }
            const buttons = optionButtons();
            (buttons.find(button => button.getAttribute("aria-selected") === "true") ?? buttons[0])?.focus();
        } else if (e.key === "Tab" && open) {
            close();
        }
    };

    const onOptionKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Tab") { close(true); return; }
        const buttons = optionButtons();
        const index = buttons.findIndex(button => button === document.activeElement);
        const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
            : event.key === "ArrowDown" ? Math.min(index + 1, buttons.length - 1)
            : event.key === "ArrowUp" ? Math.max(0, index - 1) : null;
        if (next === null) return;
        event.preventDefault();
        buttons[next]?.focus();
    };

    const mark = (o: SelectOption | null, on: boolean) =>
        o?.color
            ? <S.Dot $color={o.color} />
            : <S.Diamond $on={on} />;

    const items = open && options.map(o => {
        const on = o.value === value;
        return (
            <S.Item
                key={o.value}
                type="button"
                role="option"
                aria-selected={on}
                disabled={o.disabled}
                tabIndex={-1}
                $on={on}
                onClick={() => {
                    onChange(o.value);
                    close(true);
                }}
            >
                {(!celestial || o.color) && mark(o, on)}
                <S.Value data-select-option-label>{o.label}</S.Value>
                {!celestial && on && <S.Tick aria-hidden="true">✦</S.Tick>}
            </S.Item>
        );
    });

    return (
        <S.Wrapper className={className}>
            <S.Trigger
                ref={triggerRef}
                type="button"
                $size={size}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-label={ariaLabel}
                aria-describedby={ariaLabel ? valueId : undefined}
                disabled={disabled}
                onClick={() => setOpen(v => !v)}
                onKeyDown={onTriggerKey}
            >
                {(!celestial || selected?.color) && mark(selected, true)}
                <S.Value id={valueId} $placeholder={!selected}>{selected ? selected.label : hint}</S.Value>
                <S.Chev $open={open} aria-hidden="true">▾</S.Chev>
            </S.Trigger>

            {open && pos && typeof document !== "undefined" && createPortal(
                <S.Menu
                    ref={menuRef}
                    role="listbox"
                    id={listId}
                    aria-label={ariaLabel}
                    onKeyDown={onOptionKey}
                    style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
                >
                    {celestial && <><CornerStars four /><MenuCrown /></>}
                    {celestial ? <div className="ce-list" role="presentation">{items}</div> : items}
                </S.Menu>,
                document.body,
            )}
        </S.Wrapper>
    );
}
