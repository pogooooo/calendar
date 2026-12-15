// Premultiplied water and caustics can sit directly over the desktop.
export const shoreFragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uRippleTime;
uniform vec2 uRes;
uniform float uDark;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform float uReach;
uniform vec3 uClicks[4];
uniform float uHQ;
uniform vec2 uTilt;
varying vec2 vUv;
uniform vec3 uBubbles[4];
uniform float uBody;
uniform float uOrnaments;

// 겹쳐 비틀린 사인 물결의 초점 — 물바닥 빛 그물. mod 로 접지 않는다(접힌 자리에 세로 이음매가 보였다)
float caustic(vec2 uv, float t) {
    vec2 p = uv * 6.28318 - 250.0;
    vec2 i = p;
    float c = 1.0;
    float inten = 0.005;
    for (int n = 0; n < 5; n++) {
        float tt = t * (1.0 - (3.5 / float(n + 1)));
        i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
        c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 5.0;
    c = 1.17 - pow(c, 1.4);
    return pow(abs(c), 8.0);
}

void main() {
    float aspect = uRes.x / uRes.y;
    vec2 st = vUv;
    vec2 P = vec2(st.x * aspect, st.y);
    float t = uTime;

    // 손이 닿은 물 — 커서(폰은 기울기) 둘레가 살짝 휘고, 누른 자리에서 물결 고리가 번진다
    vec2 dm = P - vec2(uMouse.x * aspect, uMouse.y);
    float dist = length(dm);
    // Keep the lens local to the pointer in short strips and tall monthly widgets.
    float lens = dist / uReach;
    float falloff = 1.0 - smoothstep(0.0, 1.0, lens);
    float rim = smoothstep(.32, .64, lens) * (1.0 - smoothstep(.64, .89, lens));
    vec2 warp = dm * (.24 * falloff - .069 * rim) * uMouseOn;
    warp += dm * sin(lens * 11.0 - t * 3.5) * .044 * falloff * uMouseOn;
    float ringGlow = 0.0;
    for (int k = 0; k < 4; k++) {
        vec3 c = uClicks[k];
        float age = uRippleTime - c.z;
        if (age > 0.0 && age < 2.4) {
            vec2 dc = P - vec2(c.x * aspect, c.y);
            float d = length(dc);
            float delta = (d / uReach - age * 1.23) * 15.0;
            float trailing = delta + 3.2;
            float band = exp(-delta * delta);
            float echo = exp(-trailing * trailing) * smoothstep(.12,.32,age);
            float fade = 1.0 - smoothstep(.0, 2.4, age);
            vec2 normal = normalize(dc + 1e-5);
            warp += normal * (band - .52 * echo) * uReach * .068 * fade;
            float catchLight = .56 + .54 * abs(dot(normal,vec2(-.58,.81)));
            ringGlow += (band * band + .38 * echo) * fade * catchLight;
        }
    }
    // 기울이면 빛 그물이 미끄러진다 — 수면이 기운 만큼 물바닥의 빛이 옮겨 간다
    for(int j=0;j<4;j++){
        vec2 offset=P-uBubbles[j].xy;float r=length(offset)/max(.001,uBubbles[j].z);
        float rim=smoothstep(.48,.86,r)*(1.-smoothstep(.88,1.,r));
        warp+=offset*(.15*(1.-smoothstep(0.,.9,r))-.48*rim);
    }
    vec2 uv=(P+warp)*1.08+uTilt;
    uv+=.025*vec2(sin(P.y*6.+t*.64+sin(P.x*3.)),cos(P.x*5.-t*.52));

    // 물빛 — 위가 깊고 아래가 얕으며, 깊은 곳·얕은 곳이 천천히 옮겨 다닌다
    float drift = 0.5 + 0.5 * sin(P.x * 1.3 + t * 0.03) * sin(P.y * 1.7 - t * 0.025 + 1.2);
    float depth = mix(drift, 1.0 - st.y, 0.55);
    vec3 deep    = mix(vec3(0.23, 0.52, 0.54), vec3(0.025, 0.12, 0.14), uDark);
    vec3 mid     = mix(vec3(0.42, 0.69, 0.66), vec3(0.04, 0.19, 0.21), uDark);
    vec3 shallow = mix(vec3(0.74, 0.84, 0.78), vec3(0.06, 0.15, 0.16), uDark);
    vec3 sand    = mix(vec3(0.86, 0.85, 0.77), vec3(0.06, 0.10, 0.11), uDark);
    vec3 water = mix(shallow, mid, smoothstep(0.2, 0.62, depth));
    water = mix(water, deep, smoothstep(0.62, 1.0, depth));
    water = mix(sand, water, smoothstep(0.0, 0.42, st.y + 0.1 * drift));

    // 빛 그물 — 세 빛깔을 살짝 비껴 그려 가장자리에 프리즘 무지개빛 (폰은 한 겹)
    float ts = t * 0.3 + 23.0;
    float cg = caustic(uv, ts);
    float cr = cg;
    float cb = cg;
    if (uHQ > 0.5) {
        cr = caustic(uv + vec2(0.004, 0.0), ts);
        cb = caustic(uv - vec2(0.004, 0.0), ts);
    }
    float c2 = caustic(uv * 1.3 + vec2(0.31, 0.17), t * 0.22 + 11.0);
    float swell = 0.62 + 0.38 * sin(uv.x * 1.1 + t * 0.05) * sin(uv.y * 0.9 - t * 0.04);
    vec3 lightCol = mix(vec3(1.0, 1.0, 0.97), vec3(0.5, 0.95, 0.87), uDark);
    vec3 caus = (vec3(cr, cg, cb) * 0.85 + c2 * 0.4) * swell;
    // 낮의 초점이 흰색으로 타지 않도록 빛 에너지를 부드럽게 제한한다.
    caus = mix(caus / (1.0 + caus), caus, uDark);
    // 깊은 물일수록 빛 그물이 또렷하다 (모래 위는 옅게)
    float lightAmt = mix(0.55, 0.42, uDark) * mix(0.55, 1.0, smoothstep(0.1, 0.7, depth));
    vec3 col = water + caus * lightCol * lightAmt; col-=mix(.019,.009,uDark)*(1.-smoothstep(.04,.42,cg));

    // 햇살 기둥 — 위에서 비스듬히 내려오는 옅은 빛줄기 (밤에는 거의 없다). 기울이면 해 자리도 조금 옮겨 간다
    vec2 rp = st - vec2(0.28 + uTilt.x * 0.5, 1.25);
    float ang = atan(rp.x, -rp.y);
    float rays = pow(0.5 + 0.5 * sin(ang * 24.0 + t * 0.11), 6.0) * 0.6 + pow(0.5 + 0.5 * sin(ang * 11.0 - t * 0.07 + 1.7), 8.0) * 0.4;
    rays *= smoothstep(0.05, 1.0, st.y) * (1.0 - uDark * 0.8);
    col += rays * mix(0.04, 0.08, uDark) * lightCol;

    // 햇빛 반짝임 — 빛 그물이 가장 밝은 자리에서 반짝 (칸으로 나눠 반짝이면 네모난 조각이 보여서, 매끈한 물결로)
    float peak = smoothstep(0.8, 1.0, cg) * uHQ;
    float tw = 0.5 + 0.5 * sin(t * 5.0 + uv.x * 37.0 + uv.y * 53.0);
    col += peak * tw * tw * mix(0.08, 0.22, uDark) * lightCol;

    // 커서 둘레는 물이 조금 더 밝고, 누른 물결 고리는 빛난다
    float glint = falloff + rim * max(0.0, dot(normalize(dm + 1e-5), vec2(-.6,.8)));
    float response = glint * uMouseOn * mix(.087,.14,uDark) + min(ringGlow,1.3) * mix(.18,.26,uDark);
    col += response * lightCol;

    // The lagoon colour and the highlights have independent coverage.
    if (uOrnaments < 1.0) col = mix(water, col, uOrnaments);
    if(uBody >= .9999){gl_FragColor=vec4(col,1.);return;}
    float crest=smoothstep(.08,.98,cg*.83+c2*.28)*(.54+.28*swell);
    float offsetWave=caustic(uv+vec2(.033,-.023),ts);
    float shade=.50*smoothstep(.09,.85,max(offsetWave-cg,0.));
    vec3 sun=mix(vec3(.91,1.,.95),vec3(.71,.96,.89),uDark);
    vec3 trough=mix(vec3(.13,.38,.41),vec3(.05,.24,.29),uDark);
    // Keep pointer light in the reflection layer even with a transparent desktop or frosted glass.
    crest = (crest + (1. - crest) * response) * uOrnaments;
    shade *= uOrnaments;
    float optics=crest+(1.-crest)*shade;
    vec3 reflected=sun*crest+trough*shade*(1.-crest);
    gl_FragColor=vec4(col*uBody+(1.-uBody)*reflected,uBody+(1.-uBody)*optics);
}
`;
