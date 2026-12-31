import * as S from "./GemDial.styles";

type Props = {
    completed: number;
    total?: number | null;
    label: string;
    percent?: boolean;
};

export default function GemDial({ completed, total, label, percent }: Props) {
    // No target means an open-ended record. Don't imply a percentage in that case.
    const goal = total && total > 0 ? total : null;
    const progress = goal ? Math.min(100, Math.round(completed / goal * 100)) : 0;
    const fraction = goal ? `${completed}/${goal}` : String(completed);
    return <S.Dial role="img" title={`${label} · ${fraction}`} aria-label={`${label} · ${fraction}`}>
        <svg viewBox="0 0 80 80" aria-hidden>
            <circle cx="40" cy="40" r="37" strokeWidth=".7" />
            <circle cx="40" cy="40" r="33" strokeWidth="3" opacity=".34" />
            <circle cx="40" cy="40" r="33" strokeWidth="3" pathLength="100"
                strokeDasharray={`${progress} 100`} transform="rotate(-90 40 40)" />
            <circle cx="40" cy="40" r="29" strokeWidth=".6" />
            <path d="M40 0l4 5-4 6-4-6zM40 72l3 4-3 4-3-4zM1 40l4-2 3 2-3 2zM79 40l-4-2-3 2 3 2z" />
        </svg>
        <b>{percent && goal ? `${progress}%` : fraction}</b>
    </S.Dial>;
}
