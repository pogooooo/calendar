"use client";

import { memo } from "react";
import * as S from "./MapleChallengeSticker.styles";

const FRAME = "M13 5H43Q43 8 47 9Q48 13 52 13V43Q48 43 47 47Q43 48 43 51H13Q13 48 9 47Q8 43 4 43V13Q8 13 9 9Q13 8 13 5Z";
const INSET = "M15 9H41Q42 12 45 12Q46 15 48 15V41Q46 42 45 44Q42 44 41 47H15Q14 44 11 44Q10 42 8 41V15Q10 15 11 12Q14 12 15 9Z";
const LEAF = "M28 10C29.3 14.8 31.2 17.2 34 18.6L36 16.7C35.6 20.9 34.7 23.4 36.2 25.2C38.1 25.8 40.2 23.3 42.3 21.4L43.5 23.4L47 21.9C44.4 25.3 44.6 27.6 46 29.3C43.4 30.2 41.3 31.4 40.1 33.2L42.6 35.3C38.2 35 37 37.2 37 40C33.1 39.5 30.7 37.8 28 36.2C25.5 38 22.8 39.4 19 40C18.9 37 17.4 35 13.4 35.3L15.9 33.2C14.7 31.4 12.4 30.2 10 29.3C11.4 27.4 11.5 25.1 9 21.9L12.5 23.4L13.7 21.4C15.9 23.3 17.8 25.8 19.8 25.2C21.3 23.5 20.4 20.9 20 16.7L22 18.6C24.8 17.2 26.7 14.8 28 10Z";
const VEINS = "M28 17.5V35.8c0 4.1-1.2 6.6-3 8.5M28 33.3l-9.6-5.1m9.6 5.1 9.6-5.1M28 28.6l-4-6m4 6 4-6";

export const DynamicSticker = memo(function MapleChallengeSticker({ isFilled, idx }: { isFilled: boolean; idx: number }) {
    const turn = String(idx + 1);
    const tilt = ((idx * 7) % 11) - 5;

    return (
        <S.Sticker $filled={isFilled} viewBox="0 0 56 56" width="48" height="48" aria-hidden="true" focusable="false"
            data-maple-challenge-sticker={isFilled ? "done" : "open"}>
            <path className="paper" d={FRAME} />
            <path className="print-line" d={INSET} />
            {isFilled ? (
                <g transform={`rotate(${tilt} 28 28)`}>
                    <path className="filled-leaf" d={LEAF} />
                    <path className="leaf-shade" d="M28 13.5c1.6 4.5 3.2 5.9 5.5 7.2l1.8-1.4c-.7 4.2-.9 6.2 1 7.4 1.6.3 3.9-1.1 5.7-3l1.3 1.4 1.4-.5c-.5 2-.4 3.2.4 4.3-2.2 1-4.5 2.4-6.2 4.4l1 1c-2.2.3-3.3 1.7-3.8 3.9-2.8-.5-5.1-2-8.1-3.7Z" />
                    <path className="veins" d={VEINS} />
                </g>
            ) : (
                <>
                    <g transform="translate(18.2 8.1) scale(.35)">
                        <path className="leaf-impression" d={LEAF} />
                        <path className="leaf-impression" d="M28 19v20" />
                    </g>
                    <text className="turn" x="28" y="37" textAnchor="middle" fontSize={turn.length > 2 ? 13 : 17}>{turn}</text>
                    <path className="print-line" d="M18 41.5h6m8 0h6M27.2 41.5h1.6" />
                </>
            )}
        </S.Sticker>
    );
});
