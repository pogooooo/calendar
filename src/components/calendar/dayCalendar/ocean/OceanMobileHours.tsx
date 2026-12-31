"use client";

import { useMemo, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { GripHorizontal, GripVertical } from 'lucide-react';
import { DEFAULT_TIMEZONE, zonedDateKey, zonedWallTime } from '@/lib/timezone';
import useSettingStore from '@/store/useSettingStore';
import type { CalendarTodoType } from '../DayCalendar';
import * as S from './OceanMobileHours.styles';

const MINUTES = [0, 10, 20, 30, 40, 50];
const pad = (n: number) => String(n).padStart(2, '0');
const clock = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

type Run = {
    todo: CalendarTodoType;
    first: number; stop: number; lane: number;
    start: number; end: number;
};

function plannerRows(todos: CalendarTodoType[], day: string, zone: string) {
    const rows = Array.from({length: 24}, () => ({runs: [] as Run[], lanes: 1}));
    for (const todo of todos) {
        if (todo.isAllDay || !todo.startAt || !todo.endAt) continue;
        const from = zonedWallTime(todo.startAt, zone), until = zonedWallTime(todo.endAt, zone);
        if (!from || !until) continue;
        const firstDay = zonedDateKey(todo.startAt, zone), lastDay = zonedDateKey(todo.endAt, zone);
        if (firstDay > day || lastDay < day) continue;
        const start = firstDay < day ? 0 : from.hour * 60 + from.minute;
        const end = lastDay > day ? 1440 : until.hour * 60 + until.minute;
        if (firstDay < day && end === 0) continue;
        const stop = Math.max(start + 1, end);
        for (let hour = Math.floor(start / 60); hour < Math.ceil(stop / 60); hour++) {
            rows[hour].runs.push({todo, start, end, lane: 0,
                first: Math.max(0, Math.floor((start - hour * 60) / 10)),
                stop: Math.min(6, Math.ceil((stop - hour * 60) / 10))});
        }
    }
    for (const row of rows) {
        row.runs.sort((a, b) => a.first - b.first || a.start - b.start || b.stop - a.stop);
        const ends: number[] = [];
        for (const run of row.runs) {
            const free = ends.findIndex(end => end <= run.first);
            run.lane = free < 0 ? ends.length : free;
            ends[run.lane] = run.stop;
        }
        row.lanes = Math.max(1, ends.length);
    }
    return rows;
}

type Props = {
    todos: CalendarTodoType[]; day: string; hours: number[]; addLabel: string; handleHint: string;
    target?: string | null;
    create: (hour: number, minute: number) => void;
    menu: (event: MouseEvent | KeyboardEvent, todo: CalendarTodoType) => void;
    move: (todo: CalendarTodoType, minutes: number) => void;
    begin: (event: PointerEvent<HTMLElement>, todo: CalendarTodoType, slot: number, handle: boolean) => void;
    consumeClick: () => boolean;
};

export default function OceanMobileHours(p: Props) {
    const zone = useSettingStore(s => s.timezone) || DEFAULT_TIMEZONE;
    const ko = useSettingStore(s => s.locale) === 'ko';
    const rows = useMemo(() => plannerRows(p.todos, p.day, zone), [p.todos, p.day, zone]);
    const begin = (event: PointerEvent<HTMLElement>, run: Run, hour: number, handle: boolean) => {
        event.stopPropagation();
        if (!handle && event.pointerType === 'touch') { p.consumeClick(); return; }
        const track = event.currentTarget.closest('[data-ruler-tick]')!.querySelector('.hour-track')!;
        const box = track.getBoundingClientRect();
        const cell = Math.floor((event.clientX - box.left) * 6 / box.width);
        const index = Math.max(run.first, Math.min(run.stop - 1, cell));
        p.begin(event, run.todo, hour * 6 + index, handle);
    };
    const openRun = (event: MouseEvent, todo: CalendarTodoType) => {
        event.stopPropagation();
        if (!p.consumeClick() || event.detail === 0) p.menu(event, todo);
    };
    const shiftRun = (event: KeyboardEvent, todo: CalendarTodoType) => {
        if (!event.altKey || !['ArrowUp','ArrowDown'].includes(event.key)) return;
        event.preventDefault(); event.stopPropagation(); p.move(todo, event.key === 'ArrowUp' ? -10 : 10);
    };
    const navigateSlots = (e: KeyboardEvent<HTMLButtonElement>, slot: number) => {
        const delta: Record<string, number> = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-6, ArrowDown:6};
        if (!(e.key in delta)) return;
        const target = e.currentTarget.closest('[data-calendar-panel]')?.querySelector<HTMLButtonElement>(`[data-day-slot="${slot + delta[e.key]}"]`);
        if (target) {e.preventDefault(); target.focus();}
    };
    return <>
        <S.Scale data-planner-scale><span>{ko ? '시 / 분' : 'h / min'}</span>{MINUTES.map(m => <span key={m}>{pad(m)}</span>)}</S.Scale>
        {p.hours.map(hour => {
            const {runs, lanes} = rows[hour];
            return <S.Hour key={hour} data-ruler-tick data-ruler-label={pad(hour)} data-ruler-mark={runs.length ? '' : undefined}>
                <time className="hour-label">{pad(hour)}:00</time>
                <div className="hour-track" style={{gridTemplateRows: `repeat(${lanes},minmax(var(--ocean-hour-height,42px),auto))`}}>
                    {MINUTES.map((minute, i) => {
                        const slot = hour * 6 + i;
                        const label = `${clock(slot * 10)} · ${p.addLabel}`;
                        return <button key={minute} type="button" data-day-slot={slot} tabIndex={i === 0 ? 0 : -1}
                            aria-label={label} title={label} style={{gridColumn: i + 1, gridRow: '1 / -1'}}
                            onKeyDown={e => navigateSlots(e, slot)} data-time-drop={p.target === String(slot) ? '' : undefined}
                            onPointerDown={() => p.consumeClick()} onClick={e => {
                                if (!p.consumeClick() || e.detail === 0) p.create(hour, minute);
                            }} />;
                    })}
                    {Array.from({length: lanes - 1}, (_, i) => <span key={i} aria-hidden="true"
                        className="lane-divider" style={{gridRow:i+1}} />)}
                    {runs.map(run => {
                        const {todo,first,stop} = run;
                        const compact = stop - first === 1;
                        const Grip = compact ? GripHorizontal : GripVertical;
                        const label = `${todo.title} · ${clock(run.start)} – ${clock(run.end)}`;
                        return <button type="button" key={todo.id} data-timed-event={todo.id} data-done={todo.isDone || undefined}
                            aria-label={label} title={label} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                            style={{gridColumn: `${first+1} / ${stop+1}`,gridRow:run.lane+1}}
                            data-compact={compact || undefined} data-continues={run.start < hour * 60 || undefined}
                            onClick={e => openRun(e, todo)} onKeyDown={e => shiftRun(e, todo)}
                            onPointerDown={e => begin(e, run, hour, false)}>
                            <strong>{todo.title}</strong>
                            <span data-day-time-handle={todo.id} aria-hidden="true" title={p.handleHint}
                                onPointerDown={e => begin(e,run,hour,true)}
                                onClick={e => {e.stopPropagation();p.consumeClick();}}><Grip size={14}/></span>
                        </button>;
                    })}
                </div>
            </S.Hour>;
        })}
    </>;
}
