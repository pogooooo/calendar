"use client";
import {useId,useRef,useState,type CSSProperties,type Ref} from 'react';
import {Check,Info,RotateCcw,X} from 'lucide-react';
import {useTheme} from 'styled-components';
import useWidgetStore,{type WidgetKind,type WidgetSettings,type BgMode} from '@/store/useWidgetStore';
import useSettingStore from '@/store/useSettingStore';
import {normalizeWidgetAppearance,resolveWidgetEffect,type WidgetAppearance} from '@/lib/widgetAppearance';
import {DEFAULT_WIDGET_GLASS_BLUR,normalizeWidgetBackground,normalizeWidgetColor,type WidgetBgSettings} from '@/lib/widgetBackground';
import {useWidgetMeta} from '@/hooks/useWidgetMeta';
import {useMotionHeldByOs} from '@/hooks/useThemeMotion';
import {useDesktopShell} from '@/hooks/usePresentation';
import {useSwapMotion} from '@/hooks/useMotion';
import {usePickTheme} from '@/styles/themed';
import * as Celestial from './celestial/CelestialWidgetAppearance.styles';
import * as Maple from './maple/MapleWidgetAppearance.styles';
import * as Ocean from './ocean/OceanWidgetAppearance.styles';
import * as Gem from './gem/GemWidgetAppearance.styles';
import type { WidgetPreviewSize } from '@/hooks/useWidgetPreviewDesktop';
import WidgetAppearancePreview from './WidgetAppearancePreview';

const STYLES={celestial:Celestial,maple:Maple,ocean:Ocean,gem:Gem};
const SECTIONS=['background','ornaments','motion'] as const;
type Section=typeof SECTIONS[number];

/** A temporary draft lets users clear a number before typing its replacement. */
function RangeControl({label,value,onChange,max=100,unit='%',disabled=false,low,high}:{label:string;value:number;onChange:(value:number)=>void;max?:number;unit?:string;disabled?:boolean;low:string;high:string}){
    const id=useId();
    const [draft,setDraft]=useState({source:value,text:String(value)});
    const text=draft.source===value?draft.text:String(value);
    const commit=(raw:string)=>{
        setDraft({source:value,text:raw});
        if(raw!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0&&Number(raw)<=max)onChange(Number(raw));
    };
    return <div className="range-control" data-disabled={disabled||undefined}>
        <div className="range-label"><label htmlFor={id}>{label}</label><div className="numeric-value">
            <input type="number" aria-label={label+' '+unit} min={0} max={max} step={1} value={text} disabled={disabled}
                onChange={event=>commit(event.target.value)} onBlur={()=>{
                    const next=text===''||!Number.isFinite(Number(text))?value:Math.max(0,Math.min(max,Number(text)));
                    setDraft({source:next,text:String(next)});if(next!==value)onChange(next);
                }} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}}}/><span aria-hidden>{unit}</span>
        </div></div>
        <input id={id} type="range" min={0} max={max} step={1} value={value} disabled={disabled} style={{'--range-fill':`${value/max*100}%`} as CSSProperties} onChange={event=>onChange(Number(event.target.value))}/>
        <div className="range-ends" aria-hidden><span>{low}</span><span>{high}</span></div>
    </div>;
}

function ColorControl({ label, pickerLabel, value, errorMessage, onChange, inputRef }: {
    label: string;
    pickerLabel: string;
    value: string;
    errorMessage: string;
    inputRef?: Ref<HTMLInputElement>;
    onChange: (value: string) => void;
}) {
    const id = useId();
    const [draft, setDraft] = useState({ source: value, text: value, invalid: false });
    const text = draft.source === value ? draft.text : value;
    const invalid = draft.source === value && draft.invalid;
    const commit = (raw: string, blur = false) => {
        const color = normalizeWidgetColor(raw);
        setDraft({ source: color ?? value, text: blur && color ? color : raw, invalid: blur && !color });
        if (color && color !== value) onChange(color);
    };
    return <div className="color-control">
        <label htmlFor={id}>{label}</label>
        <div className="color-inputs">
            <input type="color" aria-label={pickerLabel} value={value} onChange={event => commit(event.target.value, true)} />
            <input ref={inputRef} id={id} type="text" spellCheck={false} maxLength={7} value={text}
                aria-invalid={invalid} aria-describedby={invalid ? id + '-error' : undefined}
                onChange={event => commit(event.target.value)} onBlur={() => commit(text, true)}
                onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
        </div>
        {invalid && <p className="error" id={id + '-error'} role="alert">{errorMessage}</p>}
    </div>;
}

export default function WidgetAppearanceSettings({kind,size,onDone}:{kind:WidgetKind;size?:WidgetPreviewSize;onDone:()=>void}){
    const id=useId(),ko=useSettingStore(state=>state.locale)==='ko';
    const text=(korean:string,english:string)=>ko?korean:english;
    const waterPreview=usePickTheme({celestial:false,maple:false,ocean:true,gem:false});
    const S=usePickTheme(STYLES),{label}=useWidgetMeta()[kind];
    const theme=useTheme();
    const desktop = useDesktopShell();
    const backgroundInput = useRef<HTMLInputElement>(null);
    const [appliedToAll, setAppliedToAll] = useState(false);
    const settings=useWidgetStore(state=>state[kind]);
    const a=normalizeWidgetAppearance(settings.appearance),bg=normalizeWidgetBackground(settings.bg);
    const [initial]=useState(()=>({appearance:normalizeWidgetAppearance(settings.appearance),bg:normalizeWidgetBackground(settings.bg)}));
    const [section,setSection]=useState<Section>('background');
    const [saveError,setSaveError]=useState(false);
    const [colorReset,setColorReset]=useState(0);
    const panel=useRef<HTMLDivElement>(null),retry=useRef<null|(()=>void)>(null);
    useSwapMotion(section, panel, {order: SECTIONS});
    const appMotion=useSettingStore(state=>state.motion),heldByOs=useMotionHeldByOs();
    const effectiveMotion=heldByOs?'off':resolveWidgetEffect(appMotion,a.effect);
    const changed=JSON.stringify(initial)!==JSON.stringify({appearance:a,bg});
    const colorHelp = text('#328F9B처럼 여섯 자리 색상 코드를 입력해 주세요.', 'Enter a six-digit color such as #328F9B.');
    const textColorMode = bg.textColorMode ?? (bg.autoTextColor ? 'auto' : 'theme');
    const glassGloss = bg.gloss ?? true;

    const runSave=(action:()=>void)=>{
        retry.current=action;
        try{action();setSaveError(false);retry.current=null;}catch{setSaveError(true);}
    };
    const save = (patch: Partial<WidgetSettings>) => runSave(() => {
        useWidgetStore.getState().update(kind, patch);
        setAppliedToAll(false);
    });
    const applyBackground = () => {
        const input = backgroundInput.current;
        if (input && !normalizeWidgetColor(input.value)) {
            input.focus();
            return;
        }
        runSave(() => {
            useWidgetStore.getState().applyBackgroundToAll(kind);
            setAppliedToAll(true);
        });
    };
    const change=(appearance?:Partial<WidgetAppearance>,background?:Partial<WidgetBgSettings>)=>{
        const current=useWidgetStore.getState()[kind];
        save({...(appearance?{appearance:normalizeWidgetAppearance({...normalizeWidgetAppearance(current.appearance),...appearance})}:{}),
            ...(background?{bg:normalizeWidgetBackground({...normalizeWidgetBackground(current.bg),...background})}:{})});
    };
    const chooseSection=(next:Section)=>{setSection(next);panel.current?.scrollTo({top:0});};
    const applyLook=(look:'theme'|'ornaments'|'content')=>{
        change({design:look==='content'?'simple':'ornate',...(look==='content'?{}:{intensity:1})},look==='theme'?{mode:'theme',opacity:.92}:{opacity:0});
    };
    const selectedLook=bg.opacity===0?(a.design==='simple'?'content':a.intensity===1?'ornaments':null)
        :bg.mode==='theme'&&bg.opacity===.92&&a.design==='ornate'&&a.intensity===1?'theme':null;
    const sectionLabels={background:text('배경','Background'),ornaments:text('장식','Ornaments'),motion:text('움직임','Motion')};
    const motionLabels={inherit:text('앱 설정 따르기','Follow app'),full:text('풍성하게','Full'),gentle:text('잔잔하게','Gentle'),off:text('끄기','Off')};
    const gentleDescription=waterPreview ? text('느린 물결과 가벼운 굴절','Slow tide and soft refraction') : text('짧고 가벼운 반응','Brief, subtle feedback');
    let motionHint=text('위젯에 포인터가 들어올 때의 반응에 적용됩니다. 장식과 투명도는 바뀌지 않습니다.','Applies to widget interaction feedback without changing ornaments or opacity.');
    if(waterPreview){
        if(a.design==='simple'||a.intensity===0) motionHint=text('수면 효과를 보려면 장식 탭에서 테마 장식을 켜고 불투명도를 올려 주세요.','Enable theme ornaments and raise their opacity to see the water.');
        else if(effectiveMotion==='off') motionHint=text('물빛 무늬를 한 장면으로 고정합니다.','The water holds still, including under the pointer.');
        else motionHint=text('포인터를 움직이면 물빛이 휘고, 누르면 그 자리에서 파문이 퍼집니다.','Move to bend the light, or press to send a ripple across the water.');
    }
    if(heldByOs) motionHint=text('기기의 움직임 줄이기 설정으로 멈춰 있습니다.','Device reduced-motion settings currently stop animation.');
    else if(appMotion==='off') motionHint=text('앱에서 움직임을 꺼 두어 이 위젯도 멈춰 있습니다.','App motion is off, so this widget is also still.');
    else if(appMotion==='gentle'&&a.effect==='full') motionHint=text('앱 설정이 잔잔하게여서 위젯에도 잔잔하게 적용됩니다.','The app limits widget motion to Gentle.');
    const sectionValues={background:`${Math.round(bg.opacity*100)}%`,ornaments:a.design==='simple'?text('숨김','Hidden'):`${Math.round(a.intensity*100)}%`,motion:motionLabels[effectiveMotion]};

    return <S.Surface data-widget-appearance={kind}>
        <header className="settings-head"><div><span className="eyebrow">{text('위젯 꾸미기','Widget appearance')}</span><h3>{label}</h3></div>
            <span className="scope" title={text(`이 기기의 ${label} 위젯에 적용됩니다.`,`Applies to ${label} on this device.`)}>{desktop ? text('개별 설정','Individual settings') : text('이 위젯만','This widget only')}</span>
            <button type="button" className="icon-button" aria-label={text('위젯 설정 닫기','Close widget settings')} onClick={onDone}><X size={18}/></button>
        </header>
        <div className="settings-workspace">
            <WidgetAppearancePreview kind={kind} label={label} appearance={a} bg={bg} size={size}
                previewMotion={section === 'motion' ? effectiveMotion : undefined}/>
            <div className="settings-editor">
                <div className="section-tabs" role="tablist" aria-label={text('위젯 설정 항목','Widget settings sections')}>
                    {SECTIONS.map(value=><button type="button" key={value} role="tab" aria-label={sectionLabels[value]} aria-describedby={`${id}-${value}-value`} id={`${id}-${value}-tab`} aria-selected={section===value} aria-controls={`${id}-${value}-panel`} tabIndex={section===value?0:-1}
                        onClick={()=>chooseSection(value)} onKeyDown={event=>{
                            const index=SECTIONS.indexOf(value);const target=event.key==='ArrowRight'?SECTIONS[(index+1)%3]:event.key==='ArrowLeft'?SECTIONS[(index+2)%3]:event.key==='Home'?SECTIONS[0]:event.key==='End'?SECTIONS[2]:null;
                            if(target){event.preventDefault();chooseSection(target);event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#${CSS.escape(id+'-'+target+'-tab')}`)?.focus();}
                        }}><span>{sectionLabels[value]}</span><small id={`${id}-${value}-value`}>{sectionValues[value]}</small></button>)}
                </div>
                <div ref={panel} className="settings-controls" role="tabpanel" id={`${id}-${section}-panel`} aria-labelledby={`${id}-${section}-tab`} tabIndex={0}>
                    {section==='background'&&<>
                        <fieldset><legend>{text('빠른 스타일','Quick styles')}</legend><div className="quick-looks">
                            {(['theme','ornaments','content'] as const).map(value=><button key={value} type="button" aria-pressed={selectedLook===value} onClick={()=>applyLook(value)}>
                                <strong>{({theme:text('테마 배경','Theme'),ornaments:text('장식만','Ornaments only'),content:text('내용만','Content only')})[value]}</strong>
                                <small>{({theme:text('배경과 장식','Backdrop + detail'),ornaments:text('배경 없이 장식','No backdrop'),content:text('배경·장식 숨김','No backdrop or detail')})[value]}</small>
                            </button>)}
                        </div></fieldset>
                        <p className="field-help">{text('배경과 장식을 함께 바꾸는 빠른 설정입니다. 움직임 강도는 유지됩니다.','These presets change backdrop and ornaments together, while keeping your motion preference.')}</p>
                        <RangeControl label={text('배경 불투명도','Background opacity')} value={Math.round(bg.opacity*100)} onChange={value=>change(undefined,{opacity:value/100})} low={text('투명하게','Transparent')} high={text('선명하게','Opaque')}/>
                        {bg.opacity===0&&<div className="context-note"><Info size={15}/><span>{text('배경은 숨겨져 있습니다. 불투명도를 올리면 선택한 배경이 보입니다.','The backdrop is hidden. Increase opacity to see the selected backdrop.')}</span></div>}
                        <fieldset><legend>{text('배경 종류','Backdrop type')}</legend><div className="choices three">
                            {(['theme','glass','custom'] as BgMode[]).map(value=><button key={value} type="button" aria-pressed={bg.mode===value} onClick={()=>change(undefined,{mode:value,...(value==='glass'&&bg.mode!=='glass'&&bg.opacity===0?{opacity:.92}:{})})}>
                                {S!==Celestial && <Check size={13} className="selected-mark" aria-hidden/>}<span className="choice-label">{value==='theme'?text('테마','Theme'):value==='glass'?text('유리','Glass'):text('색상','Color')}</span>
                            </button>)}
                        </div></fieldset>
                        {bg.mode==='glass'&&<>
                            <RangeControl label={text('유리 흐림','Glass blur')} value={Math.round(bg.glassBlur??DEFAULT_WIDGET_GLASS_BLUR)} max={40} unit="px" onChange={value=>change(undefined,{glassBlur:value})} low={text('또렷하게','Clear')} high={text('부드럽게','Soft')}/>
                            <div className="switch-row"><label htmlFor={id+'-gloss'}>{text('표면 반사광','Surface gloss')}</label><button id={id+'-gloss'} type="button" role="switch" aria-label={text('표면 반사광','Surface gloss')} aria-checked={glassGloss} onClick={()=>change(undefined,{gloss:!glassGloss})}><span/>{glassGloss?text('켜짐','On'):text('꺼짐','Off')}</button></div>
                        </>}
                        {bg.mode==='custom'&&<ColorControl inputRef={backgroundInput} key={'background-'+colorReset} label={text('배경 색상','Background color')}
                            pickerLabel={text('배경 색상 선택','Choose background color')} value={bg.customColor}
                            errorMessage={colorHelp} onChange={customColor=>change(undefined,{customColor})}/>}
                        {desktop && <fieldset>
                            <legend>{text('모든 위젯 배경', 'All widget backgrounds')}</legend>
                            <p className="field-help">{text('닫힌 위젯에도 적용됩니다. 글자색, 장식, 움직임은 각 위젯의 설정을 따릅니다.', 'Includes closed widgets. Each keeps its own text color, ornaments and motion.')}</p>
                            <div className="choices">
                                <button type="button" onClick={applyBackground}>{text('이 배경을 모든 위젯에 적용', 'Apply this background to all widgets')}</button>
                            </div>
                        </fieldset>}
                        <fieldset><legend>{text('글자색','Text color')}</legend><div className="choices three">
                            {(['auto','theme','custom'] as const).map(mode=><button key={mode} type="button" aria-pressed={textColorMode===mode}
                                onClick={()=>change(undefined,{textColorMode:mode,autoTextColor:mode==='auto',
                                    textColor:mode==='custom'?bg.textColor??normalizeWidgetColor(theme.colors.text)??'#202020':bg.textColor})}>
                                <span className="choice-label">{mode==='auto'?text('자동 대비','Auto contrast'):mode==='theme'?text('테마 기본','Theme default'):text('직접 지정','Custom')}</span>
                            </button>)}
                        </div></fieldset>
                        {textColorMode==='custom'&&bg.textColor&&<ColorControl key={'text-'+colorReset} label={text('글자색 코드','Text color code')}
                            pickerLabel={text('글자색 선택','Choose text color')} value={bg.textColor}
                            errorMessage={colorHelp} onChange={textColor=>change(undefined,{textColor})}/>}
                    </>}
                    {section==='ornaments'&&<>
                        <h4>{text('장식 표시와 진하기','Ornament visibility and opacity')}</h4>
                        <div className="choices two option-cards">
                            <button type="button" aria-pressed={a.design==='ornate'} onClick={()=>change({design:'ornate'})}><strong>{text('테마 장식','Theme ornaments')}</strong><small>{text('테마 문양과 가장자리 장식','Theme motifs and trim')}</small></button>
                            <button type="button" aria-pressed={a.design==='simple'} onClick={()=>change({design:'simple'})}><strong>{text('장식 숨기기','Hide ornaments')}</strong><small>{text('정보를 또렷하게','Focus on information')}</small></button>
                        </div>
                        <RangeControl label={text('장식 불투명도','Ornament opacity')} value={Math.round(a.intensity*100)} disabled={a.design==='simple'} onChange={value=>change({intensity:value/100})} low={text('숨김','Hidden')} high={text('선명하게','Vivid')}/>
                        <div className="context-note"><Info size={15}/><span>{a.design==='simple'?text('테마 장식을 켜면 진하기를 조절할 수 있습니다.','Enable ornaments to adjust their opacity.'):text('장식만 바뀝니다. 배경과 글자의 진하기는 유지됩니다.','Only ornaments change; backdrop and text stay the same.')}</span></div>
                    </>}
                    {section==='motion'&&<>
                        <h4>{text('움직임 강도','Motion intensity')}</h4>
                        <div className="choices two option-cards">
                            {(['inherit','full','gentle','off'] as const).map(value=><button key={value} type="button" aria-pressed={a.effect===value} onClick={()=>change({effect:value})}><strong>{motionLabels[value]}</strong><small>{({inherit:text('앱과 같은 움직임','Use the app preference'),full:text('테마 반응을 풍부하게','Rich theme feedback'),gentle:gentleDescription,off:text('장식은 그대로, 움직임 없이','Keep detail without motion')})[value]}</small></button>)}
                        </div>
                        <div className="motion-summary"><span>{text('현재 적용','Currently applied')}</span><strong>{motionLabels[effectiveMotion]}</strong></div>
                        <div className="context-note"><Info size={15}/><span>{motionHint}</span></div>
                    </>}
                </div>
            </div>
        </div>
        <footer className="settings-foot">
            <div className="save-status" role={saveError?'alert':'status'}>
                {saveError ? <>
                    <Info size={15}/><span>{text('기기에 저장하지 못했습니다.','Could not save on this device.')}</span>
                    <button type="button" onClick={() => { if (retry.current) runSave(retry.current); }}>{text('재시도','Retry')}</button>
                </> : <>
                    <Check size={15}/><span>{appliedToAll ? text('모든 위젯에 배경을 적용했습니다.', 'Background applied to all widgets.') : text('이 기기에 자동 저장','Saved on this device')}</span>
                </>}
            </div>
            <button type="button" className="undo" disabled={!changed&&!saveError} title={text('이 위젯의 설정을 설정창을 열기 전 상태로 되돌립니다.','Restore this widget’s settings from when this panel opened.')} aria-label={text('이 위젯을 설정창을 열기 전 상태로 되돌리기','Restore this widget’s settings from when this panel opened')} onClick={()=>{save(initial);setColorReset(value=>value+1);}}>{S!==Celestial && <RotateCcw size={15}/>}<span>{text('열기 전으로','Undo changes')}</span></button>
            <button type="button" className="done" onClick={onDone}>{text('닫기','Close')}</button>
        </footer>
    </S.Surface>;
}
