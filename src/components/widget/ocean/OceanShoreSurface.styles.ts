import styled, { keyframes } from "styled-components";

const outward=keyframes`
    from { opacity:.75;transform:translate(-50%,-50%) scale(.12); }
    to { opacity:0;transform:translate(-50%,-50%) scale(1); }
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
    .shore-impact{position:absolute;width:100px;height:100px;border:1px solid rgb(var(--sun)/.65);border-radius:50%;animation:${outward} 850ms ease-out both}

    [data-widget-glass="true"] ~ & {
        &::after { opacity: calc(.45 * var(--shore-ornaments)); }
        &[data-live] canvas { opacity: .45; }
    }
`;
