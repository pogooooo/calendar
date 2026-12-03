"use client";

import * as React from "react";
import { useTheme } from "styled-components";
import { usePickTheme, type ThemeImpls } from "@/styles/themed";
import * as CelestialS from "./celestial/CelestialWidgetPanels.styles";
import CelestialChallengeCards from "./celestial/CelestialChallengeCards";
import * as MapleS from "./maple/MapleWidgetPanels.styles";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import useTodoStore from "@/store/useTodoStore";
import useCategoryStore from "@/store/useCategoryStore";
import useProjectStore from "@/store/useProjectStore";
import useChallengeStore from "@/store/useChallengeStore";
import useDailyStore from "@/store/useDailyStore";
import useAnniversaryStore from "@/store/useAnniversaryStore";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { WidgetPreviewContext } from "./WidgetPreviewContext";
import { useT } from "@/i18n/useT";
import { useCurrentDayKey } from "@/hooks/useCurrentDay";
import { localDateKey, utcDayKey, activeTimeZone, endDateKey, zonedTime, wallTime, labelDate } from "@/lib/dateKey";
import { addDaysToKey, zonedDayStart } from "@/lib/timezone";
import { expandTodos } from "@/hooks/useExpandedTodos";
import { weeklyTaskStats } from "@/lib/widgetStats";
import { nextAnniversary } from "@/lib/anniversary";
import { isOccurrenceDone, toggleOccurrence, type Occurrence } from "@/lib/todoDone";
import { challengeExpired, completionTargetFor, slotIndexOn } from "@/lib/challengeDays";
import { useSwapMotion } from "@/hooks/useMotion";
import * as OceanS from './ocean/OceanWidgetPanels.styles';
import OceanChallengeStamp from "./ocean/OceanChallengeStamp";
import * as GemS from "./gem/GemWidgetPanels.styles";

/** 갈래마다 제 모양. 갈래를 더하면 여기서 컴파일러가 짚는다 */
const STYLES: ThemeImpls<typeof CelestialS> = { celestial: CelestialS, maple: MapleS, ocean: OceanS, gem: GemS };

const BOOK = { celestial: false, maple: true, ocean: false, gem: false };

/** 줄 높이는 모양 쪽(styles)이 정한다 — 몇 줄이 들어가는지 셀 때 같은 값을 봐야 한다 */
const ROW_PX = CelestialS.ROW_PX;
const NARROW_PX = 300;

const spansDay = (t: { startAt?: string | number | Date | null; endAt?: string | number | Date | null }, key: string) => {
    if (!t.startAt || !t.endAt) return false;
    return localDateKey(t.startAt) <= key && key <= endDateKey(t.startAt, t.endAt);
};

/** 회차를 끝냈는가 — 여러 날 일정은 한 번(첫날 기록). 예전엔 보던 날의 기록만 봐서 달력·홈과 어긋났다 (src/lib/todoDone.ts) */
const doneOn = (t: Occurrence) => isOccurrenceDone(t);

function useFrame(rowPx = ROW_PX, reserved = 0) {
    const ref = React.useRef<HTMLDivElement>(null);
    const [box, setBox] = React.useState({ rows: 4, width: 200, height: 200 });

    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const calc = () => {
            const h = el.clientHeight - reserved;
            setBox({
                rows: Math.max(1, Math.floor(h / rowPx)),
                width: el.clientWidth,
                height: el.clientHeight,
            });
        };

        calc();
        const ro = new ResizeObserver(calc);
        ro.observe(el);
        return () => ro.disconnect();
    }, [rowPx, reserved]);

    return [ref, box] as const;
}

/**
 * 위젯에서 날짜를 하루씩 옮긴다. 데스크톱 위젯은 늘 오늘만 보여 줬다 —
 * 어제 못 끝낸 것을 보려면 앱을 열어야 했다. 옮긴 날은 창을 닫으면 잊는다(오늘로 돌아온다).
 */
function useDayShift() {
    const todayKey = useCurrentDayKey();
    const [selected, setSelected] = React.useState<string | null>(null);
    const key = selected ?? todayKey;
    return {
        isToday: key === todayKey,
        date: labelDate(key),
        key,
        select: (dateKey: string) => setSelected(dateKey === todayKey ? null : dateKey),
        shift: (delta: number) => setSelected(previous => {
            const next = addDaysToKey(previous ?? todayKey, delta);
            return next === todayKey ? null : next;
        }),
        reset: () => setSelected(null),
    };
}

function useMinuteTick(ms = 30000) {
    const [now, setNow] = React.useState(() => Date.now());
    React.useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), ms);
        return () => window.clearInterval(id);
    }, [ms]);
    return now;
}

/**
 * 빠른 입력의 엔터.
 * 한글을 조합하던 중에 누른 엔터는 글자를 맺기만 한다(그 keydown 은 isComposing·229). 예전에는 그 엔터를 버려서
 * 한 번 더 눌러야 들어갔다 — "넣기가 잘 안 된다". 이제 조합 중 엔터는 기억해 두었다가 조합이 끝나는 순간 넣는다.
 * 같은 엔터가 맺은 뒤 한 번 더(13) 오는 IME 도 있으나, 넣는 중에는 submit 이 스스로 막는다.
 */
function useEnterSubmit(submit: (value: string) => void) {
    const enterWhileComposing = React.useRef(false);
    return {
        onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (e.nativeEvent.isComposing || e.keyCode === 229) { enterWhileComposing.current = true; return; }
            submit(e.currentTarget.value);
        },
        onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => {
            if (!enterWhileComposing.current) return;
            enterWhileComposing.current = false;
            const input = e.currentTarget;
            // 맺어진 글자가 value 에 들어간 뒤에 읽는다
            window.setTimeout(() => submit(input.value), 0);
        },
    };
}

export function TodayPanel() {
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { todos, toggleTodo, addTodo } = useTodoStore();
    const { categories } = useCategoryStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const [draft, setDraft] = React.useState("");
    const [pending, setPending] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const submitting = React.useRef(false);

    const day = useDayShift();
    const key = day.key;

    // 날을 옮기면(‹ ›) 날짜 줄 아래 목록만 오는 쪽에서 아주 짧게 한 번 — 위젯은 투명 창이라 길게·끝없이 움직이면 창 전체를 다시 칠해 깜빡인다
    const listRef = React.useRef<HTMLDivElement>(null);
    const bodyRef = React.useRef<HTMLDivElement>(null);
    useSwapMotion(key, () => Array.from(listRef.current?.children ?? []));
    React.useLayoutEffect(() => {
        if (listRef.current) listRef.current.scrollTop = 0;
        if (bodyRef.current) bodyRef.current.scrollTop = 0;
    }, [key]);
    const dateLabel = tr.calendar.dayLabelShort(day.date.getMonth() + 1, day.date.getDate());

    // 보는 날부터 이레 뒤까지 — 고른 시간대의 날로 (day.date 는 칸 Date 라 이 기기 0시다. 예전엔 그걸 창·기준으로 써서
    // 시간대가 다르면 그 날 일정이 빠지거나 "다가오는 일정" 이 하루 어긋났다)
    const occurrences = expandTodos(todos, zonedTime(key), zonedTime(addDaysToKey(key, 7)));
    const today = occurrences.filter(t => spansDay(t, key));
    const nextFrom = addDaysToKey(key, 1);
    const nextTo = addDaysToKey(key, 7);
    const next = occurrences
        .filter(t => { if (!t.startAt) return false; const k = localDateKey(t.startAt); return nextFrom <= k && k <= nextTo; })
        .sort((a, b) => new Date(a.startAt!).getTime() - new Date(b.startAt!).getTime());

    const hasNext = next.length > 0;

    const theme = useTheme();
    const color = (id: string) => categories.find(c => c.id === id)?.color || theme.colors.primary;
    const submit = async (value: string = draft) => {
        const v = value.trim();
        if (!v || submitting.current) return;

        // 카테고리가 없으면 넣을 곳이 없다 — 예전엔 입력칸을 말없이 잠갔다
        const cat = categories[0];
        if (!cat) { setError(tr.category.selectOrAdd); return; }

        // 보고 있는 날에 넣는다 (오늘이면 지금부터 한 시간, 다른 날이면 고른 시간대의 9시 — 예전엔 이 기기의 9시였다)
        const start = day.isToday ? new Date() : zonedTime(key, 9, 0);
        const end = new Date(start.getTime() + 3600000);

        submitting.current = true;
        setPending(true);
        setError(null);
        // 넣자마자 비운다 — 답을 기다렸다 비우면 그사이 쳐 둔 다음 할 일까지 지워졌다. 실패하면 칸이 비어 있을 때만 되돌린다
        setDraft("");
        const message = await addTodo(authFetch, {
            title: v,
            categoryId: cat.id,
            startAt: start.toISOString(),
            endAt: end.toISOString(),
        });
        submitting.current = false;
        setPending(false);
        if (message) { setError(message); setDraft(cur => cur || v); }
    };
    const todayEnter = useEnterSubmit((value) => void submit(value));
    const entry = (
        <S.QuickRow>
            <S.QuickInput
                value={draft}
                aria-label={tr.calendar.addTask}
                aria-busy={pending}
                maxLength={120}
                placeholder={tr.calendar.addTask}
                onChange={(e) => { setDraft(e.target.value); if (error) setError(null); }}
                {...todayEnter}
            />
            <S.AddBtn aria-label={tr.calendar.addTask} disabled={pending || !draft.trim()} onClick={() => void submit()}>+</S.AddBtn>
        </S.QuickRow>
    );

    return (
        <S.TodayColumn>
            <S.DayNav>
                <S.NavBtn type="button" onClick={() => day.shift(-1)} aria-label={tr.calendar.prevDay} title={tr.calendar.prevDay}>
                    <ChevronLeft size={13} strokeWidth={1.6} aria-hidden="true" />
                </S.NavBtn>
                <button type="button" className="label" onClick={day.reset} title={day.isToday ? dateLabel : tr.home.today} disabled={day.isToday}>
                    <span aria-live="polite" aria-atomic="true"><time dateTime={key}>{day.isToday && !book && S !== OceanS ? tr.home.today : dateLabel}</time></span>
                </button>
                <S.NavBtn type="button" onClick={() => day.shift(1)} aria-label={tr.calendar.nextDay} title={tr.calendar.nextDay}>
                    <ChevronRight size={13} strokeWidth={1.6} aria-hidden="true" />
                </S.NavBtn>
            </S.DayNav>
            <S.TodayBody ref={bodyRef}>
                {/* 넣는 동안 잠그지 않는다 — 잠그면 초점이 빠져, 하나 넣을 때마다 입력칸을 다시 눌러야 했다 */}
                {!book && S !== OceanS && entry}
                {error && <S.More role="alert">{error}</S.More>}
                <S.Fit ref={listRef}>
                    {/* 날짜는 위의 줄이 말한다 — 여기서 또 "오늘" 이라고 하면 같은 말이 두 번이다 */}
                    <S.SectionHead>{tr.home.tasks}{book ? " · " + today.length : ""}</S.SectionHead>
                    {today.length === 0
                        ? <S.Thin>{day.isToday ? tr.home.noTodayTodos : tr.home.noDayTodos}</S.Thin>
                        : today.map(t => {
                            const done = doneOn(t);
                            const clock = t.startAt && !t.isAllDay ? wallTime(t.startAt) : null;
                            return (
                                <S.Row key={t.id}>
                                    <S.Box $done={done} aria-label={t.title} aria-pressed={done} onClick={() => void toggleOccurrence(t, (k) => toggleTodo(authFetch, t.originalTodo?.id ?? t.id, k))}>
                                        {done && <Check size={9} strokeWidth={3} />}
                                    </S.Box>
                                    <S.Mark $c={color(t.categoryId)} />
                                    <S.Name $done={done}>{t.title}</S.Name>
                                    {(book || S === OceanS) && clock && <S.Meta>{String(clock.hour).padStart(2, "0")}:{String(clock.minute).padStart(2, "0")}</S.Meta>}
                                </S.Row>
                            );
                        })}
                    {hasNext && (
                        <>
                            <S.SectionHead className="mt">{tr.home.upcoming}</S.SectionHead>
                            {next.map(t => {
                                const done = doneOn(t);
                                // 고른 시간대의 날 (예전엔 이 기기의 날이었다)
                                const k = localDateKey(t.startAt!);
                                return (
                                    <S.Row key={t.id}>
                                        <S.Box $done={done} aria-label={t.title} aria-pressed={done} onClick={() => void toggleOccurrence(t, (key) => toggleTodo(authFetch, t.originalTodo?.id ?? t.id, key))}>
                                            {done && <Check size={9} strokeWidth={3} />}
                                        </S.Box>
                                        <S.Mark $c={color(t.categoryId)} />
                                        <S.Name $done={done}>{t.title}</S.Name>
                                        <S.Meta>{`${Number(k.slice(5, 7))}/${Number(k.slice(8, 10))}`}</S.Meta>
                                    </S.Row>
                                );
                            })}
                        </>
                    )}
                </S.Fit>
                {(book || S === OceanS) && entry}
                {S === OceanS && today.length > 0 && <OceanS.Summary>{tr.home.doneRatio(today.filter(doneOn).length, today.length)}</OceanS.Summary>}
                {book && today.length > 0 && <MapleS.Summary>{tr.home.doneRatio(today.filter(doneOn).length, today.length)}</MapleS.Summary>}
            </S.TodayBody>
        </S.TodayColumn>
    );
}

export function NowNextPanel() {
    const S = usePickTheme(STYLES);
    const { todos } = useTodoStore();
    const { categories } = useCategoryStore();
    const tr = useT();
    const now = useMinuteTick();
    const timed = expandTodos(todos, new Date(now), new Date(now + 7 * 86400000))
        .filter(t => t.startAt && t.endAt && !t.isAllDay && !doneOn(t));

    const current = timed
        .filter(t => new Date(t.startAt!).getTime() <= now && now < new Date(t.endAt!).getTime())
        .sort((a, b) => new Date(a.endAt!).getTime() - new Date(b.endAt!).getTime())[0];

    const upcoming = timed
        .filter(t => new Date(t.startAt!).getTime() > now)
        .sort((a, b) => new Date(a.startAt!).getTime() - new Date(b.startAt!).getTime())[0];

    const theme = useTheme();
    const color = (id: string) => categories.find(c => c.id === id)?.color || theme.colors.primary;

    const untilText = (ms: number) => {
        const m = Math.max(0, Math.round(ms / 60000));
        if (m < 60) return tr.widget.inMinutes(m);
        return tr.widget.inHours(Math.floor(m / 60), m % 60);
    };

    // 고른 시간대의 시각으로 — 예전엔 기기 시각이라 시간대가 다르면 홈·달력과 다른 시각이 떴다
    const hhmm = (v: string | number | Date) => {
        const w = wallTime(v);
        return w ? `${String(w.hour).padStart(2, "0")}:${String(w.minute).padStart(2, "0")}` : "";
    };

    const pct = current
        ? Math.round(((now - new Date(current.startAt!).getTime()) /
            Math.max(1, new Date(current.endAt!).getTime() - new Date(current.startAt!).getTime())) * 100)
        : 0;

    return (
        <S.Pad data-arrangement="spread">
            <S.BigRow>
                <S.SectionHead>{tr.widget.now}</S.SectionHead>
                {current ? (
                    <>
                        {S === OceanS && <S.NowMeta data-start-time>{hhmm(current.startAt!)}</S.NowMeta>}
                        <S.NowTitle><S.Mark $c={color(current.categoryId)} />{current.title}</S.NowTitle>
                        <S.NowMeta>{`${hhmm(current.startAt!)} – ${hhmm(current.endAt!)} · ${untilText(new Date(current.endAt!).getTime() - now)}`}</S.NowMeta>
                        <S.Bar><S.Fill $pct={pct} /></S.Bar>
                    </>
                ) : (
                    <S.NowMeta>{tr.widget.nothingNow}</S.NowMeta>
                )}
            </S.BigRow>

            <S.Dashed />

            <S.BigRow>
                <S.SectionHead>{tr.widget.next}</S.SectionHead>
                {upcoming ? (
                    <>
                        {S === OceanS && <S.NowMeta data-start-time>{hhmm(upcoming.startAt!)}</S.NowMeta>}
                        <S.NowTitle><S.Mark $c={color(upcoming.categoryId)} />{upcoming.title}</S.NowTitle>
                        <S.NowMeta>{`${hhmm(upcoming.startAt!)} · ${untilText(new Date(upcoming.startAt!).getTime() - now)}`}</S.NowMeta>
                    </>
                ) : (
                    <S.NowMeta>{tr.widget.nothingNext}</S.NowMeta>
                )}
            </S.BigRow>
        </S.Pad>
    );
}

export function DuePanel() {
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { todos, toggleTodo } = useTodoStore();
    const { categories } = useCategoryStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const now = useMinuteTick(60000);
    const list = expandTodos(todos, new Date(now), new Date(now + 2 * 86400000))
        .filter(t => {
            if (!t.endAt) return false;
            const end = new Date(t.endAt).getTime();
            if (end < now || end > now + 86400000 * 2) return false;
            return !doneOn(t);
        })
        .sort((a, b) => new Date(a.endAt!).getTime() - new Date(b.endAt!).getTime());

    const theme = useTheme();
    const color = (id: string) => categories.find(c => c.id === id)?.color || theme.colors.primary;

    const left = (v: string | number | Date) => {
        const h = Math.round((new Date(v).getTime() - now) / 3600000);
        return h >= 24 ? `D-${Math.floor(h / 24)}` : tr.widget.hoursLeft(Math.max(0, h));
    };

    return (
        <S.Pad data-panel="due">
            {!book && S !== OceanS && <S.SectionHead>{tr.widget.dueSoon}</S.SectionHead>}
            {list.length === 0
                ? <S.Thin>{tr.widget.noDue}</S.Thin>
                : list.map(t => {
                    return (
                        <S.Row key={t.id}>
                            <S.Box $done={false} aria-label={t.title} aria-pressed={false} onClick={() => void toggleOccurrence(t, (k) => toggleTodo(authFetch, t.originalTodo?.id ?? t.id, k))} />
                            <S.Mark $c={color(t.categoryId)} />
                            <S.Name $done={false}>{t.title}</S.Name>
                            <S.Meta data-due-count>{left(t.endAt!)}</S.Meta>
                        </S.Row>
                    );
                })}
        </S.Pad>
    );
}

export function AnniversaryPanel() {
    const preview = React.useContext(WidgetPreviewContext);
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { anniversaries, fetchAnniversaries } = useAnniversaryStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const todayKey = useCurrentDayKey();

    React.useEffect(() => {
        if (preview) return;
        fetchAnniversaries(authFetch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 기념일 화면·홈과 같은 셈 (평년의 2월 29일은 28일 — src/lib/anniversary.ts)
    const list = anniversaries
        .map(a => ({ ...a, dday: nextAnniversary(a, new Date(`${todayKey}T00:00:00`)).diff }))
        .sort((a, b) => a.dday - b.dday);

    return (
        <S.Pad>
            {!book && S !== OceanS && <S.SectionHead>{tr.sidebar.anniversary}</S.SectionHead>}
            {list.length === 0
                ? <S.Thin>{tr.home.noAnniversaries}</S.Thin>
                : list.map((a, index) => (
                    <S.Row key={a.id} data-next-anniversary={(book || S === OceanS) && index === 0 ? "" : undefined}>
                        {((!book && S !== OceanS) || index !== 0) && <S.Star>✦</S.Star>}
                        <S.Name $done={false}>{a.title}</S.Name>
                        <S.Meta data-dday className={a.dday === 0 ? "hot" : ""}>{a.dday === 0 ? "D-DAY" : `D-${a.dday}`}</S.Meta>
                    </S.Row>
                ))}
        </S.Pad>
    );
}

export function ProjectsPanel() {
    const preview = React.useContext(WidgetPreviewContext);
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { projects, fetchProjects } = useProjectStore();
    const authFetch = useAuthFetch();
    const tr = useT();

    React.useEffect(() => {
        if (preview) return;
        fetchProjects(authFetch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const list = projects
        .filter(p => p.status !== "done")
        .sort((a, b) => {
            const ea = a.endAt ? new Date(a.endAt).getTime() : Infinity;
            const eb = b.endAt ? new Date(b.endAt).getTime() : Infinity;
            return ea - eb;
        });

    return (
        <S.Pad>
            {!book && S !== OceanS && <S.SectionHead>{tr.home.project}</S.SectionHead>}
            {list.length === 0
                ? <S.Thin>{tr.home.noProjects}</S.Thin>
                : list.map(p => {
                    const tasks = p.tasks ?? [];
                    const done = tasks.filter(t => t.status === "done").length;
                    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
                    return (
                        <S.ProjRow key={p.id}>
                            <S.ProjTop>
                                <S.Name $done={false}>{p.title}</S.Name>
                                <S.Meta>{`${done}/${tasks.length}`}</S.Meta>
                            </S.ProjTop>
                            <S.Bar><S.Fill $pct={pct} /></S.Bar>
                            {(book || S === OceanS) && p.endAt && <S.Meta>{localDateKey(p.endAt).slice(5).replace("-", "/")}</S.Meta>}
                        </S.ProjRow>
                    );
                })}
        </S.Pad>
    );
}

export function StatsPanel() {
    const todayKey = useCurrentDayKey();
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { todos: sourceTodos } = useTodoStore();
    const { categories } = useCategoryStore();
    const tr = useT();
    const [ref, box] = useFrame(22, 96);

    const weekKey = addDaysToKey(todayKey, -new Date(`${todayKey}T00:00:00Z`).getUTCDay());
    const base = zonedDayStart(weekKey, activeTimeZone())!;
    const weekEnd = new Date(zonedDayStart(addDaysToKey(weekKey, 7), activeTimeZone())!.getTime() - 1);
    const todos = expandTodos(sourceTodos, base, weekEnd);
    const { total, done, categories: categoryCounts, dailyDone } = weeklyTaskStats(todos, weekKey);
    const pct = total ? Math.round((done / total) * 100) : 0;

    const cats = categories
        .map(c => {
            const counts = categoryCounts.get(c.id) ?? { total: 0, done: 0 };
            return { ...c, ...counts };
        })
        .filter(c => c.total > 0)
        .sort((a, b) => b.total - a.total);

    const max = cats.length ? cats[0].total : 1;
    const wide = box.width >= NARROW_PX;
    const cap = wide ? Math.max(1, Math.min(6, box.rows)) : 0;

    const peak = Math.max(1, ...dailyDone);
    return (
        <S.Pad ref={ref}>
            {book && <MapleS.StatsGrid>
                <div><strong>{done}</strong><span>{tr.homeWidget.done}</span></div>
                <div><strong>{total - done}</strong><span>{tr.homeWidget.left}</span></div>
            </MapleS.StatsGrid>}
            {book && <MapleS.WeekBars role="img" aria-label={dailyDone.map((count, i) => tr.calendar.days[i] + " " + count).join(", ")}>
                {dailyDone.map((count, i) => <span key={i} aria-hidden="true"><i style={{ height: Math.max(2, count / peak * 36) }} /><span>{tr.calendar.days[i]}</span></span>)}
            </MapleS.WeekBars>}
            {!book && <><S.Big>{pct}<span>%</span></S.Big>
            <S.Caption>{tr.home.doneRatio(done, total)}</S.Caption>
            <S.Bar><S.Fill $pct={pct} /></S.Bar></>}
            {cap > 0 && (
                <>
                    <S.Dashed />
                    {cats.length === 0
                        ? <S.Thin>{tr.home.noData}</S.Thin>
                        : cats.slice(0, cap).map(c => (
                            <S.CatRow key={c.id}>
                                <S.Mark $c={c.color} />
                                <S.CatName>{c.name}</S.CatName>
                                <S.CatBar><S.CatFill $c={c.color} $pct={(c.total / max) * 100} /></S.CatBar>
                                <S.Meta>{`${c.done}/${c.total}`}</S.Meta>
                            </S.CatRow>
                        ))}
                </>
            )}
        </S.Pad>
    );
}

export function ChallengePanel() {
    const preview = React.useContext(WidgetPreviewContext);
    const S = usePickTheme(STYLES);
    const celestial = S === CelestialS;
    const book = usePickTheme(BOOK);
    const { challenges, fetchChallenges, toggleChallengeCompletion } = useChallengeStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const [ref, box] = useFrame(ROW_PX, 26);

    React.useEffect(() => {
        if (preview) return;
        fetchChallenges(authFetch);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 오늘·끝남·보낼 날을 홈과 같은 셈으로 — 예전엔 기기 시각의 정오를 보내서 UTC+13(뉴질랜드 여름 등)에서는 어제로 기록됐고,
    // 고른 시간대가 기기와 다르면 위젯만 다른 날을 오늘로 봤다
    const key = useCurrentDayKey();
    const active = challenges.filter(c => {
        if (challengeExpired(c, key)) return false;
        if (c.targetCount == null || (c.completions?.length ?? 0) < c.targetCount) return true;
        // Keep today's last card available so the final record can still be undone.
        return celestial && (c.completions ?? []).some(completion => utcDayKey(completion.targetDate) === key);
    });

    const toggle = (id: string, dayKey: string) => toggleChallengeCompletion(authFetch, id, completionTargetFor(dayKey));

    if (celestial) {
        return <CelestialChallengeCards panelRef={ref} challenges={active} dayKey={key}
            showRecent={box.height < 260} onToggle={toggle} />;
    }

    if (active.length === 0) {
        return <S.Pad ref={ref}><S.SectionHead>{tr.home.challenge}</S.SectionHead><S.Thin>{tr.home.noChallenges}</S.Thin></S.Pad>;
    }

    if (book || S === OceanS) {
        const Frames = book ? MapleS : OceanS;
        const recent = Array.from({ length: 7 }, (_, index) => addDaysToKey(key, index - 6));
        return <S.Pad ref={ref}>
            {active.map(challenge => {
                const completionKeys = new Set((challenge.completions ?? []).map(item => utcDayKey(item.targetDate)));
                return <Frames.Record key={challenge.id}>
                    <header><S.Name $done={false}>{challenge.title}</S.Name>
                        <S.Meta>{completionKeys.size}{challenge.targetCount ? "/" + challenge.targetCount : ""}</S.Meta>
                    </header>
                    <Frames.SevenDays>{recent.map(dayKey => {
                        const on = completionKeys.has(dayKey);
                        const canRecord = on || slotIndexOn(challenge, dayKey) !== null;
                        return <Frames.Stamp type="button" key={dayKey} $on={on} $today={dayKey === key} disabled={!canRecord}
                            aria-label={challenge.title + " " + tr.challenge.recordAction(dayKey, on)} aria-pressed={on}
                            onClick={() => toggle(challenge.id, dayKey)}>
                            {book ? <i aria-hidden="true" /> : <>
                                <OceanChallengeStamp filled={on} />
                                <small aria-hidden="true">{tr.calendar.days[new Date(dayKey + "T12:00:00Z").getUTCDay()]}</small>
                            </>}
                        </Frames.Stamp>;
                    })}</Frames.SevenDays>
                </Frames.Record>;
            })}
        </S.Pad>;
    }

    if (box.height < 260) {
        const c = active[0];
        const set = new Set((c.completions ?? []).map(x => utcDayKey(x.targetDate)));
        const days = Array.from({ length: 14 }, (_, i) => {
            const k = addDaysToKey(key, i - 13);
            return { k, on: set.has(k), isToday: i === 13 };
        });
        return (
            <S.Pad ref={ref}>
                <S.SectionHead>{tr.home.challenge}</S.SectionHead>
                <S.NowTitle>{c.title}</S.NowTitle>
                <S.NowMeta>{c.targetCount ? `${c.completions?.length ?? 0}/${c.targetCount}` : `${c.completions?.length ?? 0}`}</S.NowMeta>
                <S.Streak>
                    {days.map((x, i) => (
                        <S.Dot key={i} $on={x.on} $today={x.isToday} aria-label={`${c.title} ${x.k}`} aria-pressed={x.on} onClick={() => toggle(c.id, x.k)} />
                    ))}
                </S.Streak>
            </S.Pad>
        );
    }

    return (
        <S.Pad ref={ref}>
            <S.SectionHead>{tr.home.challenge}</S.SectionHead>
            {active.map(c => {
                const done = (c.completions ?? []).some(cp => utcDayKey(cp.targetDate) === key);
                const count = c.completions?.length ?? 0;
                return (
                    <S.Row key={c.id}>
                        <S.Box $done={done} aria-label={c.title}
                            aria-pressed={done} onClick={() => toggle(c.id, key)}>
                            {done && <Check size={9} strokeWidth={3} />}
                        </S.Box>
                        <S.Name $done={done}>{c.title}</S.Name>
                        <S.Meta>{c.targetCount ? `${count}/${c.targetCount}` : count}</S.Meta>
                    </S.Row>
                );
            })}
        </S.Pad>
    );
}

export function MemoPanel() {
    const preview = React.useContext(WidgetPreviewContext);
    const S = usePickTheme(STYLES);
    const { memo, memoDate, error, memoError, fetchDailyData, updateDailyMemo } = useDailyStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const [draft, setDraft] = React.useState("");
    const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
    const draftRef = React.useRef(draft);
    const dirty = React.useRef(false);
    const day = useDayShift();
    // A draft opened just before midnight belongs to the day on which editing started.
    const [editingKey, setEditingKey] = React.useState<string | null>(null);
    const key = editingKey ?? day.key;
    const displayedDate = labelDate(key);
    const loaded = loadedKey === key;
    const saving = React.useRef<Promise<boolean> | null>(null);
    const switching = React.useRef(false);
    const [previewNotes, setPreviewNotes] = React.useState<Record<string,string>>({});
    const currentKey = React.useRef(key);
    React.useLayoutEffect(() => { currentKey.current = key; }, [key]);

    React.useEffect(() => {
        if (preview) return;
        let active = true;
        const sync = () => {
            const state = useDailyStore.getState();
            // Keep the last good draft on a failed refresh. A later successful read unlocks the editor.
            if (!active || state.isLoading || state.error || state.memoDate !== key) return;
            setLoadedKey(key);
            if (!dirty.current) {
                draftRef.current = state.memo ?? "";
                setDraft(draftRef.current);
            }
        };
        const unsubscribe = useDailyStore.subscribe(sync);
        void fetchDailyData(authFetch, zonedDayStart(key, activeTimeZone())!).then(sync);
        return () => { active = false; unsubscribe(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, preview]);

    const save = async (): Promise<boolean> => {
        if (preview) return true;
        if (saving.current && !await saving.current) return false;
        if (!dirty.current) return true;
        if (!loaded || memoDate !== key) return false;
        const savedDraft = draftRef.current;
        const pending = updateDailyMemo(authFetch, zonedDayStart(key, activeTimeZone())!, savedDraft)
            .then(message => {
                if (!message && currentKey.current === key && draftRef.current === savedDraft) {
                    dirty.current = false;
                    setEditingKey(null);
                }
                return !message;
            });
        saving.current = pending;
        try { return await pending; }
        finally { if (saving.current === pending) saving.current = null; }
    };
    const changeDay = async (delta: number) => {
        if (switching.current) return;
        switching.current = true;
        try {
            if (!await save() || dirty.current) return;
            if (!preview) { setLoadedKey(null); draftRef.current = ""; setDraft(""); }
            if (delta) day.select(addDaysToKey(key, delta)); else day.reset();
        } finally { switching.current = false; }
    };

    // 치다가 잠깐 멈추면 저장한다. blur 에만 기대면 설정에서 위젯을 끄거나 앱이 꺼질 때(마지막 위젯을 닫으면 곧바로 끝난다)
    // 저장이 오지 않거나 도중에 끊겨, 방금 쓴 메모가 사라졌다. 칸에는 손대지 않으므로 한글 조합을 끊지 않는다
    React.useEffect(() => {
        if (!loaded || !dirty.current) return;
        const id = window.setTimeout(() => { void save(); }, 1200);
        return () => window.clearTimeout(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [draft, loaded]);

    return (
        <S.MemoColumn>
        {S === OceanS && <S.DayNav>
            <S.NavBtn type="button" onClick={() => void changeDay(-1)} aria-label={tr.calendar.prevDay}><ChevronLeft size={13}/></S.NavBtn>
            <button type="button" className="label" disabled={day.isToday && key === day.key} onClick={() => void changeDay(0)}>
                <time dateTime={key}>{tr.calendar.dayLabelShort(displayedDate.getMonth()+1, displayedDate.getDate())}</time>
            </button>
            <S.NavBtn type="button" onClick={() => void changeDay(1)} aria-label={tr.calendar.nextDay}><ChevronRight size={13}/></S.NavBtn>
        </S.DayNav>}
        <S.MemoArea
            value={preview ? (previewNotes[key] ?? (memoDate === key ? memo : "")) : (loaded ? draft : "")}
            aria-label={tr.calendar.memoPlaceholder}
            disabled={!preview && !loaded}
            placeholder={tr.calendar.memoPlaceholder}
            onChange={(e) => {
                const text=e.target.value;
                if (preview) { setPreviewNotes(notes=>({...notes,[key]:text})); return; }
                setEditingKey(key);
                dirty.current = true;
                draftRef.current = text;
                setDraft(text);
            }}
            onBlur={() => { void save(); }}
        />
        {/* 화면 언어로 — 예전엔 읽기가 끊기면 'Failed to fetch' 가 날것으로, 영어 화면에도 한국어 저장 실패 문구가 떴다 */}
        {!preview && (error || memoError) && <S.More role="alert">{error ? tr.alert.checkConnection : `${tr.alert.saveFailed} · ${tr.alert.checkConnection}`}</S.More>}
        </S.MemoColumn>
    );
}

export function QuickTaskPanel() {
    const preview = React.useContext(WidgetPreviewContext);
    const S = usePickTheme(STYLES);
    const book = usePickTheme(BOOK);
    const { tasks: savedTasks, memoDate, fetchDailyData, addDailyTask, toggleDailyTask, deleteDailyTask } = useDailyStore();
    const authFetch = useAuthFetch();
    const tr = useT();
    const [text, setText] = React.useState("");
    const [pending, setPending] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const submitting = React.useRef(false);
    const key = useCurrentDayKey();

    React.useEffect(() => {
        if (preview) return;
        fetchDailyData(authFetch, zonedDayStart(key, activeTimeZone())!);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const tasks = preview && memoDate !== key ? [] : savedTasks;

    const submit = async (value: string = text) => {
        const v = value.trim();
        if (!v || submitting.current) return;
        submitting.current = true;
        setPending(true);
        setError(null);
        // 넣자마자 비운다 (TodayPanel 과 같은 까닭)
        setText("");
        const message = await addDailyTask(authFetch, zonedDayStart(key, activeTimeZone())!, v);
        submitting.current = false;
        setPending(false);
        if (message) { setError(message); setText(cur => cur || v); }
    };

    const quickEnter = useEnterSubmit((value) => void submit(value));
    const entry = (
        <S.QuickRow>
            <S.QuickInput
                value={text}
                aria-label={tr.calendar.addTask}
                aria-busy={pending}
                maxLength={120}
                placeholder={tr.calendar.addTask}
                onChange={(e) => { setText(e.target.value); if (error) setError(null); }}
                {...quickEnter}
            />
            <S.AddBtn aria-label={tr.calendar.addTask} disabled={pending || !text.trim()} onClick={() => void submit()}>+</S.AddBtn>
        </S.QuickRow>
    );

    return (
        <S.Column>
            {!book && entry}
            {error && <S.More role="alert">{error}</S.More>}
            <S.Fit>
                {book && <S.SectionHead>{tr.home.tasks} · {tasks.length}</S.SectionHead>}
                {tasks.length === 0
                    ? <S.Thin>{tr.home.noTodayTodos}</S.Thin>
                    : tasks.map(task => (
                        <S.Row key={task.id}>
                            <S.Box $done={task.isDone} aria-label={task.text} aria-pressed={task.isDone} onClick={() => toggleDailyTask(authFetch, task.id)}>
                                {task.isDone && <Check size={9} strokeWidth={3} />}
                            </S.Box>
                            <S.Name $done={task.isDone}>{task.text}</S.Name>
                            <S.DelBtn aria-label={`${tr.todo.delete}: ${task.text}`} onClick={() => deleteDailyTask(authFetch, task.id)}>×</S.DelBtn>
                        </S.Row>
                    ))}
            </S.Fit>
            {book && entry}
            {S === OceanS && tasks.length > 0 && <OceanS.Summary>{tr.home.doneRatio(tasks.filter(task => task.isDone).length, tasks.length)}</OceanS.Summary>}
            {book && tasks.length > 0 && <MapleS.Summary>{tr.home.doneRatio(tasks.filter(task => task.isDone).length, tasks.length)}</MapleS.Summary>}
        </S.Column>
    );
}
