import { makeLagoonOptics } from "./lagoonOptics";

export function mountLagoonSurface(layer: HTMLElement, motion: "gentle" | "full") {
    const host = layer.closest<HTMLElement>("[data-widget-motion-surface]") ?? layer.closest<HTMLElement>("[data-widget]");
    const image = layer.querySelector<HTMLImageElement>(".caustics");
    const canvas = layer.querySelector("canvas");
    const surface = image?.parentElement;
    if (!host || !canvas || !image || !surface) return;

    const gain = motion === "gentle" ? .58 : 1;
    const rings = new Float32Array(9);
    for (let i = 2; i < rings.length; i += 3) rings[i] = 2;
    let nextRing = 0, width = 0, height = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0, hover = 0, inside = false;
    let elapsed = 0, previous = 0, nextDraw = 0, frame = 0, visible = false, initialized = false, contextLost = false;
    let optics: ReturnType<typeof makeLagoonOptics> = null;
    let lens: HTMLImageElement | null = null;

    function stop() {
        cancelAnimationFrame(frame);
        frame = previous = nextDraw = 0;
    }
    function start() {
        if (!frame && visible && !document.hidden && width && height && image!.naturalWidth)
            frame = requestAnimationFrame(render);
    }
    function initialize() {
        optics = contextLost ? null : makeLagoonOptics(canvas!, image!);
        if (optics) {
            optics.resize(width, height);
            lens?.remove();
            lens = null;
        } else if (!lens) {
            lens = image!.cloneNode() as HTMLImageElement;
            lens.style.opacity = "0";
            surface!.append(lens);
        }
        layer.dataset.renderer = optics ? "webgl" : "optical-fallback";
        initialized = true;
    }
    function render(now: number) {
        frame = 0;
        if (!visible || document.hidden || !width || !height) return;
        if (now + 1 < nextDraw) { start(); return; }
        const interacting = Math.abs(targetX - x) + Math.abs(targetY - y) > 1 || rings.some((age, i) => i % 3 === 2 && age < 1.45);
        const interval = 1000 / (interacting ? 60 : 30);
        nextDraw = (nextDraw && now - nextDraw < interval ? nextDraw : now) + interval;
        // Keep elapsed time independent of refresh rate and don't replay time away from the widget.
        const dt = previous ? Math.min(.08, (now - previous) / 1000) : 0;
        previous = now;
        elapsed += dt;
        if (!initialized) initialize();
        const follow = 1 - Math.exp(-dt * 13);
        x += (targetX - x) * follow;
        y += (targetY - y) * follow;
        hover += ((inside ? 1 : 0) - hover) * (1 - Math.exp(-dt * (inside ? 13 : 5)));
        const dx = Math.max(-25, Math.min(25, targetX - x));
        const dy = Math.max(-25, Math.min(25, targetY - y));
        for (let i = 2; i < rings.length; i += 3) rings[i] = Math.min(2, rings[i] + dt);
        if (optics) {
            optics.draw(elapsed, gain, x, y, dx, dy, hover, rings);
        } else if (lens) {
            const ax = Math.sin(elapsed * .67) * 5 * gain, ay = Math.sin(elapsed * .51) * 4 * gain;
            image!.style.transform = `translate(${ax}px,${ay}px)`;
            const bx = ax + (6 - dx * .55) * gain, by = ay - (3 + dy * .55) * gain;
            lens.style.transform = `translate(${bx}px,${by}px)`;
            lens.style.maskImage = `radial-gradient(circle at ${x + width * .04 - bx}px ${y + height * .04 - by}px, black, transparent 68px)`;
            lens.style.opacity = String(hover);
        }
        start();
    }
    function resize() {
        width = layer.clientWidth;
        height = layer.clientHeight;
        if (width && height) {
            optics?.resize(width, height);
            start();
        } else stop();
    }
    function locate(event: PointerEvent) {
        const r = layer.getBoundingClientRect();
        const nx = (event.clientX - r.left) / r.width, ny = (event.clientY - r.top) / r.height;
        if (!(nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1)) { inside = false; return false; }
        targetX = nx * width;
        targetY = ny * height;
        if (!inside) { x = targetX; y = targetY; }
        inside = true;
        return true;
    }
    const move = (event: PointerEvent) => { if (event.isPrimary) locate(event); };
    const leave = () => { inside = false; };
    const up = (event: PointerEvent) => { if (event.pointerType !== "mouse") leave(); };
    function down(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0 || !locate(event)) return;
        rings.set([targetX, targetY, 0], nextRing * 3);
        nextRing = (nextRing + 1) % 3;
        if (lens) {
            const existing = surface!.querySelectorAll(".surface-impact");
            if (existing.length >= 3) existing[0].remove();
            const ring = document.createElement("i");
            ring.className = "surface-impact";
            ring.style.left = targetX + "px";
            ring.style.top = targetY + "px";
            surface!.append(ring);
            const ripple = ring.animate([{ transform: "scale(.14)", opacity: .6 * gain },
                { transform: `scale(${2 * gain})`, opacity: 0 }], { duration: 920, easing: "ease-out" });
            ripple.onfinish = () => ring.remove();
        }
    }
    function lost(event: Event) {
        event.preventDefault();
        contextLost = true;
        optics = null;
        initialized = false;
        delete layer.dataset.renderer;
        start();
    }
    function restored() {
        contextLost = false;
        initialized = false;
        start();
    }
    function visibility() { if (document.hidden) { leave(); stop(); } else start(); }
    const inView = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start(); else { leave(); stop(); }
    });
    const dimensions = new ResizeObserver(resize);
    inView.observe(layer);
    dimensions.observe(layer);
    resize();
    image.addEventListener("load", start);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerdown", down, { passive: true, capture: true });
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    host.addEventListener("pointerup", up);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", visibility);
    return () => {
        stop();
        inView.disconnect();
        dimensions.disconnect();
        image.removeEventListener("load", start);
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerdown", down, true);
        host.removeEventListener("pointerleave", leave);
        host.removeEventListener("pointerup", up);
        host.removeEventListener("pointercancel", leave);
        document.removeEventListener("visibilitychange", visibility);
        canvas.removeEventListener("webglcontextlost", lost);
        canvas.removeEventListener("webglcontextrestored", restored);
        optics?.dispose();
        lens?.remove();
        surface.querySelectorAll(".surface-impact").forEach(ring => ring.remove());
        image.style.removeProperty("transform");
        delete layer.dataset.renderer;
    };
}
