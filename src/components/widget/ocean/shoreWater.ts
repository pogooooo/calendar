import { shoreFragment } from "./shoreShader";
import { createShoreFeedback } from "./shoreFeedback";

export interface ShoreSettings {
    dark: boolean;
    body: number;
    ornaments: number;
    motion: "full" | "gentle";
}

const vertex =
    "attribute vec2 position; varying vec2 vUv; void main(){vUv=.5+.5*position;gl_Position=vec4(position,0.,1.);}";
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const editing = (target: EventTarget | null) =>
    target instanceof Element && target.closest("input,textarea,select,[contenteditable=true],button:disabled");

/** One small surface per window. The static optical layers remain available on context loss. */
function waterProgram(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
    });
    if (!gl) return null;
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    if (!program || !buffer) {
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
        return null;
    }
    function attach(type: number, source: string) {
        const shader = gl!.createShader(type);
        if (!shader) return false;
        gl!.shaderSource(shader, source);
        gl!.compileShader(shader);
        const ok = gl!.getShaderParameter(shader, gl!.COMPILE_STATUS);
        if (ok) gl!.attachShader(program!, shader);
        gl!.deleteShader(shader);
        return ok;
    }
    function dispose() {
        gl!.deleteBuffer(buffer);
        gl!.deleteProgram(program);
    }
    if (!attach(gl.VERTEX_SHADER, vertex) || !attach(gl.FRAGMENT_SHADER, shoreFragment)) {
        dispose();
        return null;
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        dispose();
        return null;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniform = (key: string) => gl.getUniformLocation(program, key);
    const time = uniform("uTime"),
        rippleTime = uniform("uRippleTime"),
        size = uniform("uRes"),
        mode = uniform("uDark"),
        body = uniform("uBody"),
        ornaments = uniform("uOrnaments"),
        mouse = uniform("uMouse"),
        reach = uniform("uReach"),
        hover = uniform("uMouseOn"),
        bubbles = uniform("uBubbles[0]"),
        clicks = uniform("uClicks[0]");
    gl.uniform1f(uniform("uHQ"), 1);
    return {
        dispose,
        draw(
            t: number,
            rippleClock: number,
            s: ShoreSettings,
            x: number,
            y: number,
            active: number,
            radius: number,
            optics: Float32Array,
            impacts: Float32Array,
        ) {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(size, canvas.width, canvas.height);
            gl.uniform1f(time, t);
            gl.uniform1f(rippleTime, rippleClock);
            gl.uniform1f(mode, Number(s.dark));
            gl.uniform1f(body, s.body);
            gl.uniform1f(ornaments, s.ornaments);
            gl.uniform2f(mouse, x, 1 - y);
            gl.uniform1f(hover, active);
            gl.uniform1f(reach, radius);
            gl.uniform3fv(bubbles, optics);
            gl.uniform3fv(clicks, impacts);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
    };
}

export function mountShoreWater(layer: HTMLElement, highlights: HTMLElement, settings: () => ShoreSettings) {
    const host = layer.closest<HTMLElement>("[data-widget-motion-surface]") ?? layer.closest<HTMLElement>("[data-widget]")
        ?? (layer.closest("[data-ocean-desktop]") ? document.documentElement : null);
    const canvas = layer.querySelector("canvas");
    if (!host || !canvas) return;
    const feedback = createShoreFeedback(highlights);
    const drops = Array.from(layer.querySelectorAll<HTMLElement>("[data-drop]"));
    const optics = new Float32Array(12),
        impacts = new Float32Array(12).fill(-100);
    let water: ReturnType<typeof waterProgram> = null;
    let visible = false,
        lost = false,
        tried = false,
        width = 1,
        height = 1,
        t = 18,
        rippleClock = t,
        calm = settings().motion === "gentle" ? 1 : 0,
        last = 0,
        raf = 0;
    let x = 0.5,
        y = 0.5,
        tx = 0.5,
        ty = 0.5,
        inside = false,
        hover = 0,
        index = 0,
        lastImpact = -100;
    let geometry: { x: number; y: number; radius: number }[] = [];
    const cancel = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        inside = false;
        hover = 0;
        impacts.fill(-100);
        lastImpact = -100;
        feedback.clear();
    };
    const start = () => {
        if (
            !raf &&
            visible &&
            !document.hidden &&
            settings().ornaments > 0
        )
            raf = requestAnimationFrame(frame);
    };
    function measure() {
        feedback.clear();
        width = layer.clientWidth;
        height = layer.clientHeight;
        if (!width || !height) return;
        const scale = Math.min(0.75, 480 / Math.max(width, height));
        canvas!.width = Math.max(1, Math.round(width * scale));
        canvas!.height = Math.max(1, Math.round(height * scale));
        geometry = drops.map((el) => ({
            x: el.offsetLeft + el.offsetWidth / 2,
            y: el.offsetTop + el.offsetHeight / 2,
            radius: el.offsetWidth / 2,
        }));
        start();
    }
    function frame(now: number) {
        raf = 0;
        const s = settings();
        if (!visible || document.hidden || !s.ornaments || !width || !height) return;
        const responding = Math.abs(Number(inside) - hover) > .02 ||
            (inside && Math.abs(tx - x) + Math.abs(ty - y) > .002) || rippleClock - lastImpact < 1.2;
        if (last && now - last < (responding ? 30 : 42)) {
            start();
            return;
        }
        const dt = last ? Math.min((now - last) / 1000, 0.15) : 0.04;
        last = now;
        if (!tried && !lost) {
            tried = true;
            water = waterProgram(canvas!);
        }
        const ease = 1 - Math.exp(-dt * 9);
        // Blend the rate without restarting the waves or stretching a click ripple.
        calm += ((s.motion === "gentle" ? 1 : 0) - calm) * ease;
        const travel = 1 - .20 * calm;
        t += dt * .96 * (1 - .25 * calm);
        rippleClock += dt * 1.14;
        const follow = 1 - Math.exp(-dt * 16);
        x += (tx - x) * follow;
        y += (ty - y) * follow;
        hover += ((inside ? 1 : 0) - hover) * ease;
        geometry.forEach((g, i) => {
            const dx = g.x - x * width,
                dy = g.y - y * height,
                dist = Math.hypot(dx, dy),
                reach = g.radius + 62;
            const pressure = hover * Math.max(0, 1 - dist / reach) * 11;
            const ox = (Math.sin(t * 0.47 + i * 1.8) * 2 + (dx / (dist + 1)) * pressure) * travel,
                oy = (Math.sin(t * 0.33 + i * 1.65) * 5 + (dy / (dist + 1)) * pressure) * travel;
            drops[i].style.transform = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px)`;
            optics.set(
                [(g.x + ox) / height, 1 - (g.y + oy) / height, (g.radius / height) * s.ornaments],
                3 * i,
            );
        });
        if (water) {
            const radius = Math.min(82, Math.max(45, height * .22)) / height;
            water.draw(t, rippleClock, s, x, y, hover * travel, radius, optics, impacts);
            if (layer.dataset.live === undefined) layer.dataset.live = "";
        } else {
            layer.style.setProperty("--shore-shift", Math.sin(t * 0.24) * 3 * travel + "%");
            layer.style.setProperty("--shore-drift-y", Math.cos(t * 0.24) * 2 * calm + "%");
            layer.style.setProperty("--shore-x", x * 100 + "%");
            layer.style.setProperty("--shore-y", y * 100 + "%");
            layer.style.setProperty("--shore-hover", String(hover * travel));
        }
        start();
    }
    function position(e: PointerEvent | MouseEvent) {
        const r = layer.getBoundingClientRect();
        if (!r.width || !r.height || e.clientX < r.left || e.clientX > r.right ||
            e.clientY < r.top || e.clientY > r.bottom) return false;
        tx = (e.clientX - r.left) / r.width;
        ty = (e.clientY - r.top) / r.height;
        return true;
    }
    const leave = () => {
        inside = false;
        feedback.leave();
    };
    let down: { x: number; y: number } | undefined;
    let dragged = false;
    const move = (e: PointerEvent) => {
        if (!e.isPrimary) return;
        if (e.type === "pointerdown") {
            down = { x: e.clientX, y: e.clientY };
            dragged = false;
        } else if (down && e.buttons && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
            dragged = true;
        }
        if (editing(e.target) || !position(e) || (dragged && e.buttons)) return leave();
        if (!inside && hover < .02) { x = tx; y = ty; }
        inside = true;
        feedback.track(e.target, tx * width);
    };
    const touchEnd = (e: PointerEvent) => {
        down = undefined;
        if (e.pointerType === "touch") leave();
    };
    function click(e: MouseEvent) {
        if (e.button !== 0 || (e.detail && dragged) || editing(e.target)) return;
        if (e.detail) {
            if (!position(e)) return;
        } else if (e.target instanceof Element) {
            const rect = e.target.getBoundingClientRect(),
                r = layer.getBoundingClientRect();
            tx = clamp((rect.left + rect.width / 2 - r.left) / r.width);
            ty = clamp((rect.top + rect.height / 2 - r.top) / r.height);
        }
        const handled = feedback.click(e.target, tx * width, ty * height);
        lastImpact = rippleClock;
        impacts.set([tx, 1 - ty, rippleClock], 3 * (index++ % 4));
        if (!water && !handled) feedback.ripple(tx * width, ty * height, 58);
        if (e instanceof PointerEvent && e.pointerType === "touch") feedback.leave();
    }
    const onLoss = (e: Event) => {
        e.preventDefault();
        lost = true;
        cancel();
        delete layer.dataset.live;
        water = null;
        start();
    };
    const onRestore = () => {
        lost = false;
        tried = false;
        start();
    };
    const visibility = () => {
        if (document.hidden) cancel();
        else start();
    };
    const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else cancel();
    });
    io.observe(layer);
    const ro = new ResizeObserver(measure);
    ro.observe(layer);
    measure();
    host.addEventListener("pointermove", move, true);
    host.addEventListener("pointerdown", move, true);
    host.addEventListener("scroll", feedback.clear, true);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerup", touchEnd);
    host.addEventListener("pointercancel", leave);
    host.addEventListener("click", click, true);
    canvas.addEventListener("webglcontextlost", onLoss);
    canvas.addEventListener("webglcontextrestored", onRestore);
    document.addEventListener("visibilitychange", visibility);
    return () => {
        cancel();
        io.disconnect();
        ro.disconnect();
        host.removeEventListener("pointermove", move, true);
        host.removeEventListener("pointerdown", move, true);
        host.removeEventListener("scroll", feedback.clear, true);
        host.removeEventListener("pointerleave", leave);
        host.removeEventListener("pointerup", touchEnd);
        host.removeEventListener("pointercancel", leave);
        host.removeEventListener("click", click, true);
        canvas.removeEventListener("webglcontextlost", onLoss);
        canvas.removeEventListener("webglcontextrestored", onRestore);
        document.removeEventListener("visibilitychange", visibility);
        water?.dispose();
        delete layer.dataset.live;
        layer.style.removeProperty("--shore-shift");
        layer.style.removeProperty("--shore-drift-y");
        drops.forEach((el) => el.style.removeProperty("transform"));
        for (const name of ["--shore-x", "--shore-y", "--shore-hover"]) layer.style.removeProperty(name);
    };
}
