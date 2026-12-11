// Refract the same transparent photograph used by the still surface.
// Coordinates for the lens and impacts are CSS pixels, including on a scaled preview.
const vertex = `
attribute vec2 vertex;
varying vec2 uv;
void main() {
    uv = vec2(.5 + .5 * vertex.x, .5 - .5 * vertex.y);
    gl_Position = vec4(vertex, 0., 1.);
}`;

const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D atlas;
uniform vec2 size;
uniform vec2 crop;
uniform float time;
uniform float strength;
uniform vec2 pointer;
uniform vec2 drag;
uniform float contact;
uniform vec3 impacts[3];

void main() {
    vec2 p = uv * size;
    float tide = time * (.54 + .38 * strength);
    vec2 swell = vec2(
        sin(uv.y * 5.3 + tide + .7 * sin(uv.x * 4.2 - tide * .42)),
        cos(uv.x * 5.8 - tide * .81 + .6 * sin(uv.y * 3.6 + tide * .53)));
    float reach = clamp(min(size.x, size.y) * .30, 44., 96.);
    vec2 rel = (p - pointer) / reach;
    float lens = exp(-2.7 * dot(rel, rel)) * contact;
    vec2 bend = (rel * 12. - drag * .65) * lens;
    // Only the sun-facing arc of the lens catches a highlight.
    float sunward = dot(rel / max(.01, length(rel)), vec2(-.60, -.80));
    float edge = exp(-12. * abs(length(rel) - .70)) * contact * (.50 + .45 * sunward);
    float ringLight = 0.;
    for (int i = 0; i < 3; ++i) {
        float age = impacts[i].z;
        vec2 delta = p - impacts[i].xy;
        float dist = length(delta);
        float wave = (dist - (5. + 98. * age)) / (4. + 2. * age);
        float band = exp(-wave * wave) * max(0., 1. - age / 1.45);
        bend += delta / max(1., dist) * band * 5.;
        ringLight += band;
    }
    vec2 offset = swell * (3. + 3. * strength) + bend * strength;
    vec2 st = .5 + ((uv - .5) + offset / size) * crop;
    vec4 light = texture2D(atlas, st);
    // A dragged crest separates into two nearby reflections, in the direction of travel.
    vec2 split = drag * lens * strength * .10 / size * crop;
    vec4 rim = texture2D(atlas, st + split);
    float glint = clamp((max(0., rim.a - light.a) * .38 + .19 * edge + .36 * ringLight) * strength, 0., .72);
    // A ripple catches light at its crest; the surrounding wallpaper stays transparent.
    gl_FragColor = vec4(light.rgb + vec3(.80, .98, 1.) * glint * (1. - light.a),
        light.a + glint * (1. - light.a));
}`;

export function makeLagoonOptics(canvas: HTMLCanvasElement, image: HTMLImageElement) {
    const gl = canvas.getContext("webgl", {
        alpha: true, premultipliedAlpha: true, antialias: false, depth: false,
        stencil: false, powerPreference: "low-power",
    });
    if (!gl) return null;
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    function dispose() {
        gl!.deleteTexture(texture);
        gl!.deleteBuffer(buffer);
        gl!.deleteProgram(program);
    }
    function compile(type: number, source: string) {
        const shader = gl!.createShader(type);
        if (!shader || !program) return false;
        gl!.shaderSource(shader, source);
        gl!.compileShader(shader);
        const ok = gl!.getShaderParameter(shader, gl!.COMPILE_STATUS);
        if (ok) gl!.attachShader(program, shader);
        gl!.deleteShader(shader);
        return ok;
    }
    if (!program || !buffer || !texture || !compile(gl.VERTEX_SHADER, vertex) ||
        !compile(gl.FRAGMENT_SHADER, fragment)) { dispose(); return null; }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return null; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "vertex");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    const location = (name: string) => gl.getUniformLocation(program, name);
    const size = location("size"), crop = location("crop"), time = location("time"),
        pointer = location("pointer"), drag = location("drag"), contact = location("contact"),
        strength = location("strength"), impacts = location("impacts[0]");
    return {
        dispose,
        resize(width: number, height: number) {
            const scale = Math.min(window.devicePixelRatio || 1, 1.25, 620 / Math.max(width, height));
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(size, width, height);
            const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight) * 1.08;
            gl.uniform2f(crop, width / (cover * image.naturalWidth), height / (cover * image.naturalHeight));
        },
        draw(t: number, gain: number, x: number, y: number, dx: number, dy: number, hover: number, rings: Float32Array) {
            gl.uniform1f(time, t);
            gl.uniform1f(strength, gain);
            gl.uniform2f(pointer, x, y);
            gl.uniform2f(drag, dx, dy);
            gl.uniform1f(contact, hover);
            gl.uniform3fv(impacts, rings);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
    };
}
