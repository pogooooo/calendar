import { useId } from "react";

/** Completed days release a cluster of clear bubbles with thin-film reflections. */
export default function OceanChallengeStamp({ filled }: { filled: boolean }) {
    const id = useId();
    const rim = id + "-rim";
    const film = id + "-film";
    const highlight = id + "-highlight";

    return (
        <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false" data-ocean-stamp={filled ? "filled" : "open"}>
            <defs>
                <linearGradient id={rim} x1="15%" y1="7%" x2="83%" y2="96%">
                    <stop stopColor="#fffdf0" />
                    <stop offset=".23" stopColor="var(--stamp-aqua)" />
                    <stop offset=".43" stopColor="var(--stamp-rim)" stopOpacity=".67" />
                    <stop offset=".67" stopColor="#c7c7fa" />
                    <stop offset=".84" stopColor="#ffe3e7" />
                    <stop offset="1" stopColor="#dcfff5" />
                </linearGradient>
                <radialGradient id={film} cx="47%" cy="47%" r="54%">
                    <stop offset=".43" stopColor="#e6fffc" stopOpacity=".025" />
                    <stop offset=".74" stopColor="#b0f7e6" stopOpacity=".14" />
                    <stop offset=".93" stopColor="var(--stamp-aqua)" stopOpacity=".43" />
                    <stop offset="1" stopColor="#edfaff" stopOpacity=".19" />
                </radialGradient>
                <linearGradient id={highlight} x1="0%" y1="0%" x2="95%" y2="75%">
                    <stop stopColor="#fffff7" stopOpacity=".98" />
                    <stop offset=".54" stopColor="#e5fff7" stopOpacity=".83" />
                    <stop offset="1" stopColor="#e5fff7" stopOpacity="0" />
                </linearGradient>
            </defs>
            {filled ? <>
                <circle cx="15.2" cy="19.1" r="12.5" fill={`url(#${film})`} stroke="var(--stamp-rim)" strokeWidth="1.7" strokeOpacity=".57" />
                <circle cx="15.2" cy="19.1" r="12" fill="none" stroke={`url(#${rim})`} strokeWidth="1.3" />
                <path d="M5.1 17.4C6.1 12.1 10.2 8.8 15.1 8.7c-4.1 1.5-7 4.1-8.7 8.2-.3.6-.7.8-1.3.5Z" fill={`url(#${highlight})`} />
                <ellipse cx="10" cy="11.9" rx="2" ry=".65" transform="rotate(-38 10 11.9)" fill="#fffef4" />
                <path d="M12.4 28.7c4.8 1.4 9.8-1.2 11.8-5" fill="none" stroke={`url(#${rim})`} strokeWidth="1.55" strokeLinecap="round" />
                <path d="M18.4 27.4c1.8-.6 3.1-1.6 4-3" fill="none" stroke="#e7fff5" strokeOpacity=".78" strokeWidth=".65" strokeLinecap="round" />
                <path data-shore-spark="" opacity="0" d="M3.2 19.1a12 12 0 0 1 16-11.3" pathLength="1"
                    fill="none" stroke="white" strokeWidth="1.85" strokeLinecap="round" />
                <g fill={`url(#${film})`} stroke={`url(#${rim})`}>
                    <circle cx="28.7" cy="7.5" r="4.45" strokeWidth="1.05" />
                    <circle cx="31.6" cy="22.4" r="2.25" strokeWidth=".85" />
                </g>
                <path d="M26.1 7c.3-1.2 1.3-2 2.2-2.2m2.5 17.3.4-.5" fill="none" stroke="#fffdf3" strokeWidth=".85" strokeLinecap="round" />
            </> : <>
                <circle cx="18" cy="18" r="10.1" fill="none" stroke="var(--stamp-rim)" strokeWidth="1.15" strokeOpacity=".78" />
                <path d="M9.6 16.7c.7-3.8 3.4-6.2 7.3-6.8m2.9 16.2c2.7-.6 4.5-2.3 5.5-4.6" fill="none" stroke={`url(#${rim})`}
                    strokeOpacity=".72" strokeWidth=".9" strokeLinecap="round" />
            </>}
        </svg>
    );
}
