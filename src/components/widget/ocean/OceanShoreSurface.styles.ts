import styled, { keyframes } from "styled-components";

const outward=keyframes`
    0% { opacity:0;transform:scale(.16); }
    10% { opacity:.96; }
    100% { opacity:0;transform:scale(1); }
`;
const glint=keyframes`
    0% { stroke-dashoffset:.2; opacity:0; }
    13% { opacity:1; }
    32%,100% { stroke-dashoffset:-1; opacity:0; }
`;
const sweep=keyframes`
    0% { background-position:180% 0,center; }
    44%,100% { background-position:-80% 0,center; }
`;
const tide=keyframes`
    0% { transform:translate(-50%,-50%) scale(.3); opacity:0; }
    5% { opacity:.52; }
    33%,100% { transform:translate(-50%,-50%) scale(1.45); opacity:0; }
`;

export const ShoreSurface = styled.div`
    position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;
    --sun:${p=>p.theme.mode==="dark"?"222 255 246":"255 255 238"};
    --foam:${p=>p.theme.mode==="dark"?"141 229 221":"194 244 232"};
    &::before,&::after,canvas,.bubbles{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    &::before,&::after{
        content:"";
        background-size:cover;
        background-position:calc(50% + var(--shore-shift,0%)) calc(50% + var(--shore-drift-y,0%));
    }
    &::before{background-image:url("/themes/ocean/shore-${p=>p.theme.mode}.webp");opacity:var(--shore-body)}
    &::after{background-image:url("/themes/ocean/shore-glint-${p=>p.theme.mode}.webp");opacity:calc((1 - var(--shore-body))*var(--shore-ornaments))}
    canvas{opacity:0}
    &[data-live] canvas{opacity:1}
    &[data-live]::before,&[data-live]::after{visibility:hidden}
    .bubbles{z-index:1;opacity:var(--shore-ornaments)}
    [data-drop]{display:block;position:absolute;width:clamp(22px,9%,56px);aspect-ratio:1;border-radius:50%;
        background:radial-gradient(ellipse 14% 8% at 31% 18%,rgb(var(--sun)/.94),transparent 97%),
                   radial-gradient(ellipse 11% 4% at 71% 84%,rgb(var(--foam)/.78),transparent 95%),
                   radial-gradient(closest-side,transparent 73%,rgb(25 100 111/.12) 93%,transparent);
        box-shadow:inset -.5px -1px 2px rgb(var(--foam)/.35)}
    [data-drop]::before{content:"";position:absolute;inset:0;padding:1px;border-radius:inherit;
        background:conic-gradient(from -24deg,rgb(var(--sun)/.98),#c5dfeb9a 26deg,transparent 57deg,transparent 123deg,#c6e7cf66 158deg,#e5acc879 174deg,rgb(var(--sun)/.85) 190deg,transparent 225deg,transparent 292deg,#b8dfee88 340deg,rgb(var(--sun)/.98));
        mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
    [data-drop]:nth-child(1){left:87%;top:66%}
    [data-drop]:nth-child(2){left:93%;top:59%;width:clamp(9px,3%,18px)}
    [data-drop]:nth-child(3){left:-9px;top:13%;width:clamp(16px,6%,33px)}
    [data-drop]:nth-child(4){left:3%;top:10%;width:clamp(7px,2%,13px)}
    :is([data-widget=stats],[data-widget=memo],[data-widget=anniversary]) & [data-drop]:first-child{top:8%}
    &:not([data-live]) .bubbles::before {
        content:""; position:absolute; inset:0; opacity:var(--shore-hover,0);
        background:radial-gradient(circle 68px at var(--shore-x) var(--shore-y),rgb(var(--sun)/.36),rgb(var(--foam)/.12) 46%,transparent);
    }

    [data-widget-glass="true"] ~ & {
        &::after { opacity: calc(.45 * var(--shore-ornaments)); }
        &[data-live] canvas { opacity: .45; }
    }
`;

/** The foreground is clipped to the shell and never takes focus, pointer hits or layout space. */
export const ShoreHighlights = styled.div`
    position:absolute; inset:0; z-index:2; overflow:hidden; border-radius:inherit; pointer-events:none;
    i { display:block; position:absolute; pointer-events:none; }
    .shore-impact { transform:translate(-50%,-50%); }
    .shore-impact::before, .shore-impact::after,
    &&[data-shore-fx] ~ * [aria-current=date] :is(.day-number,.shore-week-date,.dn)::before {
        content:""; position:absolute; display:block; inset:0; pointer-events:none;
        border-radius:50%; border:1.4px solid #ebfffeab; border-top-color:#fff;
        box-shadow:0 1px 1.5px #00597175,inset 0 -1px 1px #99fff9ba,0 -1px 3px #ffffff66;
        animation:${outward} 980ms cubic-bezier(.18,.54,.38,1) both;
    }
    .shore-impact::after { inset:14%; animation-delay:120ms; animation-duration:840ms; }
    .shore-bead {
        aspect-ratio:1; border-radius:50%; box-sizing:border-box; border:1px solid #efffffc4;
        background:radial-gradient(circle at 28% 19%,white,transparent 38%);
        box-shadow:0 1px 1px #005366a3,inset 0 -1px 1px #61f4eb;
    }
    .shore-lens { overflow:hidden; border-radius:99px; }
    .shore-line {
        top:0; height:100%; width:76px; margin-left:-38px;
        background:radial-gradient(ellipse 32px 4px at 50% 1px,white,#b7ffff94 44%,transparent),
                   radial-gradient(ellipse 35px 4px at 50% 100%,#fff,#95fff2bb 43%,transparent),
                   radial-gradient(ellipse closest-side,#b6fff82e,transparent);
    }
    .shore-line.flash {
        background:radial-gradient(ellipse 32px 4px at 50% 1px,#fff 17%,#abfffcce 43%,transparent),
                   radial-gradient(ellipse 30px 3px at 50% 100%,#fff 15%,#95fff2bb 53%,transparent);
    }
    & ~ * [data-shore-bar]::after { animation:none !important; opacity:0 !important; }
    & ~ * { --shore-strength:var(--widget-ornament-opacity,1); --shore-period:5.6s; }
    &[data-shore-fx=gentle] ~ * { --shore-strength:calc(.62 * var(--widget-ornament-opacity,1)); --shore-period:7.4s; }
    & ~ * [aria-current=date] :is(.day-number,.shore-week-date,.dn) { position:relative; isolation:isolate; }
    &&[data-shore-fx] ~ * [aria-current=date] :is(.day-number,.shore-week-date,.dn)::before {
        inset:100% auto auto 50%; width:30px; height:13px; z-index:-1;
        filter:opacity(var(--shore-strength)); animation:${tide} var(--shore-period) ease-out infinite;
    }
    &&[data-shore-fx] ~ * [aria-current=date] .day-number {
        --underline:linear-gradient(90deg,${p=>p.theme.colors.primary},${p=>p.theme.colors.accent});
    }
    &&[data-shore-fx] ~ * [aria-current=date] :is(.day-number,.shore-week-date,.dn)::after {
        content:""; display:block; position:absolute; pointer-events:none; inset:auto 0 0; height:2px;
        background:linear-gradient(90deg,transparent 30%,rgb(255 255 255 / var(--shore-strength)) 50%,transparent 70%)
            180% 0/200% 100% no-repeat,var(--underline,none);
        animation:${sweep} var(--shore-period) ease-in-out infinite;
    }
    &&[data-shore-fx] ~ * [aria-current=date] .shore-week-date::after { bottom:-2px; }
    & ~ * [data-ocean-stamp] { transition:transform .3s ease,filter .3s ease; }
    & ~ * button:enabled:is(:hover,:focus-visible) [data-ocean-stamp=filled] { transform:translateY(-1px) scale(1.08); }
    & ~ * button:enabled:is(:hover,:focus-visible) [data-ocean-stamp=open] { filter:drop-shadow(0 0 4px #bdfff7) brightness(1.3); }
    & ~ * [data-shore-spark] {
        stroke-dasharray:.19 1.1; filter:opacity(var(--shore-strength)) drop-shadow(0 0 2px white);
        animation:${glint} calc(var(--shore-period) * 1.3) ease-out infinite;
    }
    & ~ * button:nth-child(2n) [data-shore-spark] { animation-delay:-2.3s; }
    & ~ * button:nth-child(3n) [data-shore-spark] { animation-delay:-3.8s; }
    & ~ * button:nth-child(5n) [data-shore-spark] { animation-delay:-4.9s; }
`;
