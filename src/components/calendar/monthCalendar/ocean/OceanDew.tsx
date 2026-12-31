import * as S from "./OceanDew.styles";
import { useT } from "@/i18n/useT";
import useSettingStore from "@/store/useSettingStore";

// Each mask includes a clear centre. Never fade the whole cell or obscure a task.
export function Dew({count, seed=0, label, free}: {count:number; seed?:number; label?:string; free?:boolean}) {
    const profile = [0,2,1,3,2,0,1][seed % 7];
    return <S.Water aria-hidden title={label} data-free={free || undefined} data-desk-dew=""
        style={{"--anchor": (14 + seed * 37 % 44) + "%", "--offset": [-4,3,-2,4,-4][seed%5]+"px",
                "--phase": -(seed % 13) + "s", "--time": (8 + seed % 6) + "s"} as React.CSSProperties}>
        <b style={{"--lens": "var(--dew"+profile+")"} as React.CSSProperties} />
        {count > 1 && <b style={{"--lens":"var(--dew4)"} as React.CSSProperties}/>}
    </S.Water>;
}

export function OceanKey({showChallenges}: {showChallenges?:boolean}) {
    const t=useT();
    const ko=useSettingStore(s=>s.locale==="ko");
    return <S.Key>
        <i aria-hidden/><span>{ko?"선택한 날짜":"Selected date"}</span>
        {showChallenges && <><span>{t.popup.challenges} {t.alert.stateDone}</span> <Dew count={1}/>{ko?"1개":"1"}<Dew count={2}/>{ko?"2개 이상":"2+"}</>}
    </S.Key>;
}
