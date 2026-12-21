import type { CalendarTodoType } from "./MonthCalendar";
import { labelKey } from "@/lib/dateKey";

export type ChallengeDay = { tier: number; completed: Set<string>; total: number };

/** Challenge occurrences already use cell-local midnight, including the adjacent months. */
export function indexChallengeDays(items: CalendarTodoType[]) {
    const days = new Map<string, ChallengeDay>();
    for (const item of items) {
        if (!item.startAt) continue;
        const key = labelKey(new Date(item.startAt));
        const day = days.get(key) ?? { total: 0, completed: new Set<string>(), tier: 0 };
        day.total++;
        if (item.isDone) day.completed.add(item.originalChallenge?.id ?? item.id);
        days.set(key, day);
    }
    for (const day of days.values()) {
        const count = day.completed.size;
        day.tier = !count ? 0 : count >= day.total ? 3 : count * 2 >= day.total ? 2 : 1;
    }
    return days;
}
