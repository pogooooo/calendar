import styled, { keyframes } from 'styled-components';
import { EASE, SERIF, calm, rise } from '@/styles/ocean/water';

const drift = keyframes`from { translate:-8% 0; opacity:.45; } to { translate:8% -4%; opacity:.8; }`;
export const Header = styled.header`
    position:relative; isolation:isolate; overflow:hidden; align-self:stretch;
    display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:end; gap:12px 18px;
    width:100%; box-sizing:border-box; padding:8px 6px 18px; margin-bottom:8px; min-height:88px;
    border-bottom:1px solid ${p => p.theme.colors.primary}30;
    &::before {
        content:""; position:absolute; inset:-60% -10% -50% 30%; z-index:-1; pointer-events:none;
        background:linear-gradient(118deg,transparent 22%,${p => p.theme.colors.primary}0B 32%,transparent 43%,${p => p.theme.mode==='dark' ? '#99E1D719' : '#F4FCF54A'} 56%,transparent 70%);
        filter:blur(12px); transform:rotate(-8deg);
        :where(html[data-theme-motion="full"]) & { animation:${drift} 8s ease-in-out infinite alternate; }
        :where(html[data-theme-motion="gentle"]) & { animation:${drift} 16s ease-in-out infinite alternate; }
    }
    @media(max-width:1000px) { grid-template-columns:minmax(0,1fr) auto; gap:10px 8px; }
    @media(max-width:768px) { padding:3px 4px 12px; min-height:0; }
    html[data-presentation="mobile-app"] &&[data-calendar-header] {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        gap: 4px;
        padding: 0 0 6px;
        min-height: 0;
        [data-calendar-decoration] { display: none; }
        [data-calendar-navigation] {
            display: flex;
            align-items: center;
            flex: 1 1 auto;
            min-width: 0;
            gap: 0;
            > div {
                min-width: 0;
                flex: 0 1 auto;
                height: auto;
                min-height: 1.55em;
                justify-content: center;
                text-align: center;
                margin: 0;
                font-size: clamp(.85rem, 4.9vw, 1rem);
                > span { white-space: normal; overflow-wrap: anywhere; }
            }
            .nav-btn { display: grid; place-items: center; width: 44px; padding: 0; }
            > button:last-child { margin: 0 0 0 auto; padding-inline: 6px; }
        }
        button { min-width: 44px; min-height: 44px; }
    }
    [data-widget] && { order:3; flex-shrink:0; margin:3px 0 0; border-bottom:0; border-top:1px solid ${p => p.theme.colors.text}29; align-self:stretch; display:flex; align-items:center; min-height:0; gap:8px; padding:0 4px 4px; &::before { display:none; } }
`;
export const Title = styled.div`
    display:flex; flex-direction:column; gap:9px; grid-column:1; min-width:0;
    font-family:${SERIF}; font-style:italic; font-size:2.6rem; line-height:1.1; letter-spacing:-.02em;
    color:${p => p.theme.colors.text};
    .eyebrow { font-family:${p => p.theme.fonts.body}; font-style:normal; font-size:.57rem; line-height:1.5; letter-spacing:.19em; font-weight:600; color:${p => p.theme.colors.textSecondary}; }
    .month i { font-style:normal; font-size:.8rem; font-family:${p => p.theme.fonts.body}; color:${p => p.theme.colors.textSecondary}; letter-spacing:0; }
    :where(html:not([data-theme-motion="off"])) & .month { animation:${rise} .5s ${EASE} backwards; }
    ${calm}
    @media(max-width:768px) { font-size:1.5rem; gap:0; .eyebrow { display:none; } }
    [data-widget] & { display:none; }
`;
export const Nav = styled.div`
    grid-column:2; grid-row:1; display:flex; align-items:center; gap:4px; min-width:0; font-size:.95rem;
    & > * { flex:none; }
    @media(max-width:1000px) { grid-column:1; grid-row:2; }
    [data-widget] & { flex:1; }
`;
export const Filters = styled.div`
    grid-column:3; grid-row:1; display:flex; align-items:center; justify-content:flex-end; align-self:center;
    @media(max-width:1000px) { grid-column:2; grid-row:1 / 3; }
`;

export const WidgetAlmanac=styled.div`
    display:none;
    [data-widget] &{display:flex;flex-direction:column;align-items:center;flex:none;padding:2px 0 4px;color:${p=>p.theme.colors.text};}
    span{font-size:.65rem;letter-spacing:.11em}
    em{font:italic clamp(24px,8cqw,46px)/1.02 ${SERIF};letter-spacing:-.045em}
    /* Leave room for all six 48px weeks at the standard 416px widget height.
       The navigation below the grid always carries the localized month. */
    @media (max-height: 480px) {
        [data-widget] & { flex-direction:row; justify-content:center; gap:8px; padding:0; }
        em { font-size:clamp(20px, 5.8vh, 26px); }
    }
    @media (max-height: 407px) {
        [data-widget] & { display:none; }
    }
`;
