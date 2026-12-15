/** Foreground highlights only. The water behind them owns the sole continuous frame loop. */
export function createShoreFeedback(layer: HTMLElement) {
    const widget = layer.closest("[data-widget]")!;
    let hot: { row: Element; id: string; lens: HTMLElement; light: HTMLElement; left: number; width: number } | null = null;
    let pending = 0;
    const stampAnimations = new Map<Element, Animation>();

    function part(parent: HTMLElement, name: string, x: number, y: number) {
        const el = document.createElement("i");
        el.className = name;
        el.style.left = x + "px";
        el.style.top = y + "px";
        // Bound overlapping effects when the pointer crosses many rows quickly.
        if (parent === layer && layer.childElementCount >= 10) layer.firstElementChild?.remove();
        parent.append(el);
        return el;
    }

    function transient(el: HTMLElement, frames: Keyframe[], duration: number) {
        const animation = el.animate(frames, { duration, easing: "ease-out", fill: "both" });
        animation.onfinish = () => el.remove();
    }

    // Project the element into widget coordinates, including a scaled settings preview.
    function box(el: Element) {
        const bounds = layer.getBoundingClientRect();
        const sx = layer.clientWidth / (bounds.width || 1);
        const sy = layer.clientHeight / (bounds.height || 1);
        const r = el.getBoundingClientRect();
        return { left: (r.left - bounds.left) * sx, top: (r.top - bounds.top) * sy,
            width: r.width * sx, height: r.height * sy };
    }

    function ripple(x: number, y: number, radius: number) {
        const origin = part(layer, "shore-impact", x, y);
        origin.style.width = radius * 2 + "px";
        origin.style.height = radius * 1.62 + "px";
        transient(origin, [{ opacity: 1 }, { opacity: 0 }], 1070);
    }

    function burst(svg: Element, b: ReturnType<typeof box>, filled: boolean) {
        const x = b.left + b.width * (filled ? .425 : .5);
        const y = b.top + b.height * .53;
        ripple(x, y, filled ? 41 : 31);
        const spray = part(layer, "shore-spray", x, y);
        for (let i = 0; i < (filled ? 7 : 5); i++) {
            const a = i * 2.4 + 1.7;
            const distance = 18 + 12 * Math.sin(i * 13) ** 2;
            const dx = Math.cos(a) * distance;
            const dy = Math.sin(a) * distance * .61;
            const bead = part(spray, "shore-bead", 0, 0);
            bead.style.width = (4 + 5 * Math.cos(i * 7.1) ** 2) + "px";
            bead.animate([
                { transform: "scale(.1)", opacity: 0 },
                { transform: `translate(${dx * .8}px,${dy - 4}px) scale(1)`, opacity: 1, offset: .36 },
                { transform: `translate(${dx}px,${dy - 18 - 9 * Math.cos(i)}px) scale(.35)`, opacity: 0 },
            ], { duration: 870, delay: i * 19, fill: "both", easing: "ease-out" });
        }
        transient(spray, [{ opacity: 1 }, { opacity: 1, offset: .77 }, { opacity: 0 }], 1010);
        if (!filled || !svg.isConnected) return;
        const bounce = svg.animate([
            { transform: "scale(.73,.67)", opacity: .55 },
            { transform: "scale(1.12,1.03)", opacity: 1, offset: .33 },
            { transform: "scale(.97,1.04)", offset: .66 },
            { transform: "scale(1)" },
        ], { duration: layer.dataset.shoreFx === "gentle" ? 240 : 420, easing: "ease-out" });
        stampAnimations.set(svg, bounce);
        bounce.onfinish = () => stampAnimations.delete(svg);
    }

    // A period is split into one DOM node per date. Treat only its visible run on this row as a lens.
    function track(target: EventTarget | null, x: number) {
        const bar = target instanceof Element && target.closest<HTMLElement>("[data-shore-bar]");
        const row = bar && bar.closest("[data-shore-row]");
        if (!bar || !row || bar.hasAttribute("data-dragging")) return leave();
        const id = bar.dataset.shoreBar!;
        if (!hot || hot.row !== row || hot.id !== id || !hot.lens.isConnected) {
            leave();
            const b = box(bar);
            let left = b.left, right = b.left + b.width;
            for (const piece of row.querySelectorAll<HTMLElement>("[data-shore-bar]")) {
                if (piece === bar || piece.dataset.shoreBar !== id) continue;
                const p = box(piece);
                if (!p.width || Math.abs(p.top - b.top) > 2) continue;
                left = Math.min(left, p.left);
                right = Math.max(right, p.left + p.width);
            }
            const lens = part(layer, "shore-lens", left, b.top);
            lens.style.width = right - left + "px";
            lens.style.height = b.height + "px";
            const light = part(lens, "shore-line", 0, 0);
            hot = { row, id, lens, light, left, width: right - left };
        }
        hot.light.style.transform = `translateX(${x - hot.left}px)`;
        return hot;
    }

    function leave() {
        if (hot) transient(hot.lens, [{ opacity: 1 }, { opacity: 0 }], 230);
        hot = null;
    }

    function click(target: EventTarget | null, x: number, y: number) {
        if (!(target instanceof Element)) return false;
        const button = target.closest("button");
        const stamp = button?.querySelector("[data-ocean-stamp]");
        if (button && stamp && !button.disabled) {
            const wasFilled = button.getAttribute("aria-pressed");
            stampAnimations.get(stamp)?.cancel();
            stampAnimations.delete(stamp);
            // The final record removes its card. Capture the bubble's position before React updates.
            const original = box(stamp);
            cancelAnimationFrame(pending);
            pending = requestAnimationFrame(() => {
                const filled = button.getAttribute("aria-pressed");
                if (stamp.isConnected && filled !== wasFilled) burst(stamp, original, filled === "true");
                else if (!stamp.isConnected && wasFilled === "false") burst(stamp, original, true);
            });
            return true;
        }
        if (button) return false;
        const run = track(target, x);
        if (run) {
            const origin = x - run.left;
            // A rapid second click starts at the new point without stacking old rays.
            run.lens.querySelectorAll(".flash").forEach(ray => ray.remove());
            for (const end of [0, run.width]) {
                const ray = part(run.lens, "shore-line flash", origin, 0);
                transient(ray, [
                    { transform: "translateX(0)", opacity: 0 },
                    { opacity: 1, offset: .22 },
                    { transform: `translateX(${end - origin}px)`, opacity: 0 },
                ], 860);
            }
            return true;
        }
        const day = target.closest<HTMLElement>("[data-shore-day]");
        const number = day ? widget.querySelectorAll(".shore-week-date")[Number(day.dataset.shoreDay)]
            : target.closest("[data-month-cell]")?.querySelector(".day-number, [data-anniversary-crown] .dn")
                ?? target.closest(".day-name")?.querySelector(".shore-week-date");
        if (!number) return false;
        const b = box(number);
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        ripple(cx, cy, 45);
        // On a tall empty column the fallback still needs a wave at the actual click.
        return Math.hypot(x - cx, y - cy) < 34;
    }

    function clear() {
        cancelAnimationFrame(pending);
        stampAnimations.forEach(animation => animation.cancel());
        stampAnimations.clear();
        hot = null;
        layer.replaceChildren();
    }

    return { track, click, ripple, leave, clear };
}
