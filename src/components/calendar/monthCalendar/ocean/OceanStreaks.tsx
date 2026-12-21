import { useLayoutEffect, useMemo, useRef } from "react";
import useThemeMotion from "@/hooks/useThemeMotion";
import { addDaysToKey } from "@/lib/timezone";
import type { ChallengeDay } from "../monthChallengeDays";

type Run = { from: number; to: number; left: boolean; right: boolean; lane: number };
type Week = { keys: string[]; days: Map<string, ChallengeDay>; today: number };

/** Follow individual IDs first. An A + B overlap must never bridge A into B. */
export function weekRuns(keys: string[], days: Map<string, ChallengeDay>) {
    const runs: Run[] = [];
    // Include one day on either side so that a streak reaches the correct edge on a week break.
    const week = [addDaysToKey(keys[0], -1), ...keys, addDaysToKey(keys[keys.length - 1], 1)]
        .map(key => days.get(key)?.completed);
    let coveredUntil = 0;
    for (let start = 0; start <= keys.length; start++) {
        let end = -1;
        week[start]?.forEach(id => {
            if (week[start - 1]?.has(id)) return;
            let last = start;
            while (week[last + 1]?.has(id)) last++;
            end = Math.max(end, last);
        });
        // Shorter nested streaks need no extra line. The drops still show each day's tier.
        if (end <= coveredUntil) continue;
        coveredUntil = end;
        const from = Math.max(0, start - 1);
        const to = Math.min(keys.length - 1, end - 1);
        let lane = 0;
        while (runs.some(run => run.to >= from && run.lane === lane)) lane++;
        runs.push({ from, to, left: start === 0, right: end > keys.length, lane });
    }
    return runs;
}

export default function OceanStreaks({ keys, days, today }: Week) {
    const runs = useMemo(() => weekRuns(keys, days), [keys, days]);
    const surface = useRef<HTMLDivElement>(null);
    const lastDays = useRef(days);
    const motion = useThemeMotion();
    useLayoutEffect(() => {
        const previous = lastDays.current;
        lastDays.current = days;
        if (!surface.current) return;
        if (motion === "off") {
            surface.current.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
            return;
        }
        if (previous === days) return;
        const changes = keys.filter(key => (days.get(key)?.completed.size ?? 0) > (previous.get(key)?.completed.size ?? 0));
        if (changes.length !== 1) return;
        const index = keys.indexOf(changes[0]);
        const duration = motion === "full" ? 630 : 230;
        const timing = { duration, easing: "cubic-bezier(.24,.7,.28,1)" };
        // Reveal just the missing day. Leave the lit sections on either side in place.
        runs.forEach(({ from, to }, i) => {
            if (index < from || index > to) return;
            const bar = surface.current?.querySelectorAll<HTMLElement>("[data-filament]")[i];
            if (!bar?.animate) return;
            const width = 100 / (to - from + 1);
            const a = (index - from) * width, b = a + width;
            const end = index === from && from < to ? a : b;
            const gap = (x: number, y: number) =>
                `polygon(-10% -12px, ${x}% -12px, ${x}% 14px, ${y}% 14px, ${y}% -12px, 110% -12px, 110% 14px, -10% 14px)`;
            bar.animate([{ clipPath: gap(a, b) }, { clipPath: gap(end, end) }], timing);
        });
        surface.current.querySelectorAll<HTMLElement>(`[data-dew="${index}"]`).forEach(drop =>
            drop.animate?.([{ transform: "scale(.72,.1)" }, { transform: "scale(.94,1.13)", offset: .7 }, { transform: "scale(1)" }],
                { ...timing, delay: duration * .54, fill: "backwards" }));
    }, [keys, days, runs, motion]);

    if (!runs.length) return null;
    return <div ref={surface} data-ocean-streaks="" aria-hidden="true">
        {runs.map(({ from, to, left, right, lane }) => <i key={`${from}-${lane}`} data-filament=""
            data-warm={from <= today && today <= to || undefined}
            style={{
                left: left ? 0 : `calc(${100 * from / keys.length}% + 3px)`,
                right: right ? 0 : `calc(${100 * (keys.length - 1 - to) / keys.length}% + 3px)`,
                top: lane * 2.25,
            }} />)}
        {keys.map((key, i) => {
            const tier = days.get(key)?.tier;
            if (!tier) return null;
            const seed = Number(key.slice(-2));
            const side = seed % 3 === 0 ? 81 : 18;
            return <span key={key} style={{ gridColumn: i + 1 }}>
                <i data-dew={i} style={{ left: side + "%", width: 4 + tier + seed % 4, height: 2 + tier + seed % 2 }}/>
                {tier === 3 && seed % 2 === 1 && <i data-dew={i} style={{ left: (100 - side) + "%" }} />}
            </span>;
        })}
    </div>;
}

export function OceanTaskCheck({ done }: { done: boolean }) {
    const mark = useRef<HTMLSpanElement>(null);
    const wasDone = useRef(done);
    useLayoutEffect(() => {
        const node = mark.current;
        if (done && !wasDone.current && node?.closest('html[data-theme-motion="full"]')) {
            node.dataset.landing = "";
        }
        wasDone.current = done;
    }, [done]);
    return done ? <span ref={mark} data-ocean-check="" aria-hidden="true" onAnimationEnd={e => {
        if (e.target !== e.currentTarget) delete e.currentTarget.dataset.landing;
    }}>
        <svg viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m1.5 6.2 3.7 3.6 7.3-7.6"/>
        </svg>
    </span> : null;
}
