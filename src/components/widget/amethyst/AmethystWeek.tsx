"use client";

import { ThemeProvider, useTheme } from "styled-components";
import type { CalendarTodoType, WeekWidgetProps } from "@/components/calendar/weekCalendar/WeekCalendar";
import CategoryFilter from "@/components/calendar/parts/categoryFilter/CategoryFilter";
import TodoContextMenu from "@/components/calendar/parts/contextMenu/TodoContextMenu";
import TodoModal from "@/components/modal/todoModal/TodoModal";
import { useT } from "@/i18n/useT";
import { anniversariesOn } from "@/lib/anniversary";
import { labelKey, localDateKey, toWallDate, wallNow } from "@/lib/dateKey";
import useAnniversaryStore from "@/store/useAnniversaryStore";
import useSettingStore from "@/store/useSettingStore";
import { isBetween, isSameDay } from "@/utils/DateUtils";
import * as S from "./Amethyst.styles";

const start = (todo: CalendarTodoType) => new Date(todo.startAt!).getTime();

export default function AmethystWeek(p: WeekWidgetProps) {
    const tr = useT();
    const ko = useSettingStore(s => s.locale === "ko");
    const theme = useTheme();
    const overlayTheme = { ...theme, colors: theme.baseColors ?? theme.colors };
    const anniversaries = useAnniversaryStore(s => s.anniversaries);
    const date = p.currentDate;
    const key = labelKey(date);
    const days = p.weekDates.map(day => ({
        day,
        today: day.toDateString() === p.todayStr,
        occasions: anniversariesOn(anniversaries, day),
        todos: p.expandedTodos.filter(t => isBetween(day, t.startAt, t.endAt)),
        challenges: p.challengeTodos.filter(c => isSameDay(new Date(c.startAt), day)),
    }));
    const selected = days.find(d => isSameDay(d.day, date))!;
    const pending = [...selected.todos, ...selected.challenges].filter(t => !t.isDone).length;
    const count = selected.todos.length + selected.challenges.length + selected.occasions.length;
    const shortDate = (d: Date) => tr.calendar.dayLabelShort(d.getMonth() + 1, d.getDate());
    const weekday = (d: Date) => tr.form.weekdays[d.getDay()];
    const time = (todo: CalendarTodoType) => {
        if (todo.isAllDay) return ko ? "종일" : "All day";
        if (localDateKey(todo.startAt!) !== key) return ko ? "계속" : "Ongoing";
        return toWallDate(todo.startAt!).toTimeString().slice(0, 5);
    };

    return <ThemeProvider theme={overlayTheme}>
        <S.Week>
            <S.Heading>
                <strong>{days.some(d => d.today) ? tr.home.thisWeek : tr.calendar.weekView}</strong>
                <span title={p.dateRangeText}>{shortDate(days[0].day)} – {shortDate(days[6].day)}</span>
                <S.Action type="button" className="today" onClick={() => p.selectDay(wallNow())}>{tr.home.today}</S.Action>
                <S.Action type="button" aria-label={tr.calendar.prevWeek} onClick={p.handlePrevWeek}>‹</S.Action>
                <S.Action type="button" aria-label={tr.calendar.nextWeek} onClick={p.handleNextWeek}>›</S.Action>
                <S.Action type="button" aria-label={ko ? "일정 추가" : "Add task"} onClick={() => p.handleCreateTodo(selected.day)}>+</S.Action>
                <CategoryFilter categories={p.categories} selectedCategoryIds={p.selectedCategoryIds}
                    onToggle={p.toggleCategory} showProjects={p.showProjects} onToggleProjects={p.onToggleProjects}
                    showChallenges={p.showChallenges} onToggleChallenges={p.onToggleChallenges} />
            </S.Heading>
            <S.Necklace>
                {days.map(({ day, today, todos, occasions, challenges }) => {
                    const total = todos.length + occasions.length + challenges.length;
                    const label = `${shortDate(day)} ${weekday(day)} · ${total}${ko ? "건" : " items"}`;
                    return <button type="button" key={labelKey(day)} aria-pressed={isSameDay(day, date)}
                        aria-label={label} title={label} aria-current={today ? "date" : undefined}
                        onClick={() => p.selectDay(day)}>
                        <span>{day.getDate()} <small>{weekday(day)}</small></span>
                        <i aria-hidden data-filled={total > 0} />
                    </button>;
                })}
            </S.Necklace>
            <S.Detail aria-live="polite">
                <div>
                    <strong>{date.getDate()} <small>{weekday(date)}</small></strong>
                    <span>{ko ? `${pending}건 남음` : `${pending} left`}</span>
                </div>
                {count === 0 ? <S.Empty>{tr.popup.noTodos}</S.Empty> :
                    <S.Schedule key={key} aria-label={shortDate(date)} $count={count} tabIndex={0}>
                        {selected.todos.sort((a,b) => start(a) - start(b)).map(todo =>
                            <button key={todo.id} type="button" data-done={!!todo.isDone} title={todo.title}
                                onClick={() => p.handleQuickEdit(todo)} onContextMenu={e => p.handleContextMenu(e, todo)}>
                                <span>{time(todo)}</span><b>{todo.title}</b>
                            </button>)}
                        {selected.occasions.map(a =>
                            <div key={"anniversary-" + a.id} title={a.title}><span>{tr.sidebar.anniversary}</span><b>{a.title}</b></div>)}
                        {selected.challenges.map(c =>
                            <div key={c.id} title={c.title} data-done={c.isDone}><span>{tr.sidebar.challenge}</span><b>{c.title}</b></div>)}
                    </S.Schedule>}
            </S.Detail>
        </S.Week>
        <TodoContextMenu menuState={p.todoContextMenu} onClose={() => p.setTodoContextMenu(null)}
            onToggle={p.handleQuickToggle} onEdit={p.handleQuickEdit} onDelete={p.handleQuickDelete}
            onDeleteOne={p.handleQuickDeleteOne} />
        <TodoModal isOpen={p.isModalOpen} onClose={() => p.setIsModalOpen(false)} todo={p.modalTodo}
            categories={p.categories} selectedDate={p.selectedDateForModal} />
    </ThemeProvider>;
}
