"use client";

import { useState } from "react";
import { useT } from "@/i18n/useT";
import useSettingStore from "@/store/useSettingStore";
import { labelKey } from "@/lib/dateKey";
import * as S from "./Amethyst.styles";

type Occasion = { id: string; title: string; dday: number; nextDate: Date };

export default function AmethystAnniversary({ items }: { items: Occasion[] }) {
    const tr = useT();
    const ko = useSettingStore(s => s.locale === "ko");
    const [chosen, choose] = useState<string>();
    const index = Math.max(0, items.findIndex(item => item.id === chosen));
    const item = items[index];
    const step = (delta: number) => choose(items[(index + items.length + delta) % items.length].id);
    const countdown = item?.dday === 0 ? "D-DAY" : `D-${item?.dday}`;

    return <S.Anniversary>
        <S.Heading>
            <strong>{tr.sidebar.anniversary}</strong>
            {items.length > 1 && <>
                <S.Action type="button" aria-label={ko ? "이전 기념일" : "Previous anniversary"} onClick={() => step(-1)}>‹</S.Action>
                <S.Action type="button" aria-label={ko ? "다음 기념일" : "Next anniversary"} onClick={() => step(1)}>›</S.Action>
            </>}
        </S.Heading>
        {item ? <div aria-live="polite" aria-atomic="true">
            <S.Pendant key={item.id}>
                <span data-length={countdown.length}>{countdown}</span>
            </S.Pendant>
            <strong title={item.title}>{item.title}</strong>
            <time dateTime={labelKey(item.nextDate)}>
                {tr.calendar.dayLabelShort(item.nextDate.getMonth() + 1, item.nextDate.getDate())}
                {" · "}{tr.form.weekdays[item.nextDate.getDay()]}
            </time>
        </div> : <S.Empty>{tr.home.noAnniversaries}</S.Empty>}
    </S.Anniversary>;
}
