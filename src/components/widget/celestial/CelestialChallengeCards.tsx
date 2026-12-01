import { useRef, useState, type Ref } from "react";
import { OrnamentSvg, Star4, crescentPath } from "@/components/ornament/celestial/CelestialOrnaments";
import { useT } from "@/i18n/useT";
import { slotIndexOn } from "@/lib/challengeDays";
import { labelDate, utcDayKey } from "@/lib/dateKey";
import { addDaysToKey } from "@/lib/timezone";
import type { ChallengeType } from "@/types";
import { Dot, Streak, Thin } from "./CelestialWidgetPanels.styles";
import * as S from "./CelestialChallengeCards.styles";

const ARCANA = ["I", "II", "III"];

function Emblem({ index }: { index: number }) {
    return (
        <S.Emblem aria-hidden="true">
            <span>{ARCANA[index % ARCANA.length]}</span>
            <OrnamentSvg size={54}>
                <circle className="hair" cx="27" cy="27" r="24" />
                <circle className="hair dash" cx="27" cy="27" r="20" />
                <circle className="hair" cx="27" cy="27" r="15" />
                {index % 3 === 0 && <path className="fill" d={crescentPath(27, 27, 8)} />}
                {index % 3 === 1 && <circle className="line" cx="27" cy="27" r="7" />}
                {index % 3 === 2 && <Star4 cx={27} cy={27} r={9} />}
            </OrnamentSvg>
        </S.Emblem>
    );
}

interface Props {
    panelRef: Ref<HTMLDivElement>;
    challenges: ChallengeType[];
    dayKey: string;
    showRecent: boolean;
    onToggle: (id: string, key: string) => Promise<string | null>;
}

export default function CelestialChallengeCards({ panelRef, challenges, dayKey, showRecent, onToggle }: Props) {
    const t = useT();
    const [savingId, setSavingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const saving = useRef(false);
    const cards = challenges.map(challenge => {
        const days = new Set((challenge.completions ?? []).map(({ targetDate }) => utcDayKey(targetDate)));
        return { challenge, days, done: days.has(dayKey) };
    });
    const date = labelDate(dayKey);
    const completed = cards.filter(card => card.done).length;
    const first = cards[0];

    const record = async (id: string, key: string) => {
        if (saving.current) return;
        saving.current = true;
        setSavingId(id);
        setError(null);
        try {
            setError(await onToggle(id, key));
        } finally {
            saving.current = false;
            setSavingId(null);
        }
    };

    return (
        <S.Panel ref={panelRef} data-challenge-arcana>
            <S.Heading>
                <div>
                    <h2>{t.home.challenge}</h2>
                    <time dateTime={dayKey}>{t.calendar.dayLabelShort(date.getMonth() + 1, date.getDate())}</time>
                </div>
                {first && <span role="status">{t.home.doneRatio(completed, cards.length)}</span>}
            </S.Heading>
            {error && <S.Error role="alert">{error}</S.Error>}
            {first ? (
                <S.Deck>
                    {cards.map(({ challenge, done }, index) => {
                        const count = challenge.completions?.length ?? 0;
                        const canRecord = done || slotIndexOn(challenge, dayKey) !== null;
                        const label = done ? t.menu.done : t.challenge.recordShort;
                        const hint = done ? t.challenge.cancelToday : canRecord ? t.challenge.doneToday : t.challenge.notTodaySlot;
                        return (
                            <S.Card key={challenge.id} data-arcana-card>
                                <Emblem index={index} />
                                <S.Title title={challenge.title}>{challenge.title}</S.Title>
                                <S.Tally>{challenge.targetCount == null ? count : `${count} / ${challenge.targetCount}`}</S.Tally>
                                <S.Record type="button" aria-pressed={done}
                                    aria-label={`${label} · ${challenge.title}`}
                                    aria-busy={savingId === challenge.id || undefined} aria-disabled={!canRecord || savingId !== null}
                                    title={hint}
                                    onClick={() => { if (canRecord) void record(challenge.id, dayKey); }}>
                                    {label}
                                </S.Record>
                            </S.Card>
                        );
                    })}
                </S.Deck>
            ) : <Thin>{t.home.noChallenges}</Thin>}
            {showRecent && first && (
                <S.History>
                    <summary>{t.challenge.stickerBoard}</summary>
                    <p>{first.challenge.title}</p>
                    <Streak>
                        {Array.from({ length: 14 }, (_, index) => {
                            const key = addDaysToKey(dayKey, index - 13);
                            const done = first.days.has(key);
                            const canRecord = done || slotIndexOn(first.challenge, key) !== null;
                            return <Dot key={key} type="button" $on={done} $today={key === dayKey}
                                aria-label={t.challenge.recordAction(key, done)} aria-pressed={done}
                                disabled={!canRecord || savingId !== null}
                                onClick={() => void record(first.challenge.id, key)} />;
                        })}
                    </Streak>
                </S.History>
            )}
        </S.Panel>
    );
}
