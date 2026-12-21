"use client";

import { useEffect, useState, useMemo, useRef } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import MainLayout from '@/components/layout/AppLayout';
import { useRouter } from 'next/navigation';
import { ScreenNavigationScope } from '@/components/navigation/useScreenNavigation';
import CalendarPage from '@/app/(main)/calendar/page';
import HomeView from '@/components/home/HomeView';
import ProjectPage from '@/app/(main)/project/page';
import CategoryPage from '@/components/category/CategoryPage';
import ChallengePage from '@/components/challenge/ChallengePage';
import AnniversaryPage from '@/app/(main)/anniversary/page';
import SettingsPage from '@/components/settings/SettingsPage';
import { AuthFetchScope } from '@/hooks/useAuthFetch';
import useTodoStore from '@/store/useTodoStore';
import useCategoryStore from '@/store/useCategoryStore';
import useProjectStore from '@/store/useProjectStore';
import useChallengeStore, { type ChallengeType } from '@/store/useChallengeStore';
import useAnniversaryStore from '@/store/useAnniversaryStore';
import useSettingStore from '@/store/useSettingStore';
import useDailyStore from '@/store/useDailyStore';
import { labelKey, wallNow } from '@/lib/dateKey';
import { addDaysToKey } from '@/lib/timezone';
import { bustFetchCache } from '@/lib/fetchOnce';
import DesktopWidgetStudio from './DesktopWidgetStudio';
import { DialogProvider } from '@/components/dialog/DialogProvider';
import { THEME_FAMILIES } from '@/styles/themed';
import type { TodoType, CategoryType, AuthFetch } from '@/types';
import type {ProjectTaskType} from '@/store/useProjectStore';

/** Isolated data and network scope. No preview write can reach a user's API. */
export default function DesignStudio() {
    const router = useRouter();
    const [ready, setReady] = useState(false);
    const [screen, setScreen] = useState(()=>typeof window==='undefined'?'calendar':new URLSearchParams(location.search).get('screen')??'calendar');
    const [empty, setEmpty] = useState(()=>typeof window!=='undefined'&&new URLSearchParams(location.search).get('empty')==='1');
    const [failure, setFailure] = useState(false);
    const failureRef = useRef(false);
    const [saved, setSaved] = useState(false);
    const theme = useSettingStore(s=>s.theme);
    const motion = useSettingStore(s=>s.motion);
    const fontSize = useSettingStore(s=>s.fontSize);
    const day = useMemo(()=>labelKey(wallNow()),[]);
    const categories = useMemo<CategoryType[]>(()=>[
        {id:'studio-work',name:'업무',color:'#387A9A'}, {id:'studio-life',name:'일상',color:'#B56B38'},
    ],[]);
    const fixture = useMemo<TodoType[]>(()=>{
        const todos: TodoType[] = [
            '팀 주간 회의와 다음 분기 서비스 출시 일정 검토', '병원 예약 · 검사 결과 확인', '완료한 기획안 전달',
            '반복 일정 · 저녁 산책 30분', '디자인 시스템 접근성과 한국어 줄바꿈 최종 확인', '친구와 저녁 약속',
            '이번 달 정산 자료와 영수증 정리', '서점에서 주문한 책 찾아오기',
        ].map((title,i)=>({id:`studio-${i}`,title,categoryId:categories[i%2].id,isAllDay:i===6,repeat:i===3?1:0,
            startAt:`${day}T${String(9+i).padStart(2,'0')}:00:00+09:00`,endAt:`${day}T${String(10+i).padStart(2,'0')}:00:00+09:00`,
            memo:'테스트 데이터입니다. 실제 계정에는 저장되지 않습니다.',completions:i===2?[{targetDate:`${day}T00:00:00.000Z`}]:[],
        }));
        const [year, month] = day.split('-').map(Number);
        const rangeStart = new Date(Date.UTC(year, month, -2)).toISOString().slice(0, 10);
        const rangeEnd = new Date(Date.UTC(year, month, 5)).toISOString().slice(0, 10);
        return [...todos, {
            id:'studio-month-boundary',
            title:'월 경계를 넘는 서비스 배포 검토',
            categoryId:categories[0].id,
            startAt:`${rangeStart}T09:00:00+09:00`,
            endAt:`${rangeEnd}T18:00:00+09:00`,
            isAllDay:true,
            repeat:0,
            completions:[],
        }];
    },[categories,day]);
    const request: AuthFetch = useMemo(()=>async(url,init={})=>{
        const method=init.method??'GET';
        const p=new URL(url,'http://preview.local').pathname;
        if(method!=='GET') {
            // Fail one request, then let the same retained draft be retried without closing its dialog.
            if(failureRef.current) { failureRef.current=false; setFailure(false); return Response.json({error:'프리뷰 저장 오류'}, {status:503}); }
            await new Promise(r=>setTimeout(r,1800));
            setSaved(true);
            const input=typeof init.body==='string'?JSON.parse(init.body):{};
            if(method==='POST' && p==='/api/challenge/completion') {
                // The real endpoint returns the completion array, not a challenge object.
                // The store has already applied the requested state optimistically.
                return Response.json(useChallengeStore.getState().challenges.find(c=>c.id===input.challengeId)?.completions??[]);
            }
            if(method==='PATCH' && p==='/api/anniversary') {
                const item=useAnniversaryStore.getState().anniversaries.find(a=>a.id===input.id);
                if(!item) return Response.json({error:'Not found'}, {status:404});
                return Response.json({...item,...input});
            }
            return Response.json({id:`studio-new-${Date.now()}`,...input,completions:[]});
        }
        const data=p==='/api/todo'?useTodoStore.getState().todos:p==='/api/category'?categories:
            p==='/api/project'?useProjectStore.getState().projects:p==='/api/challenge'?useChallengeStore.getState().challenges:
            p==='/api/anniversary'?useAnniversaryStore.getState().anniversaries:
            p==='/api/dailyTask'?useDailyStore.getState().tasks:p==='/api/dailyMemo'?{content:useDailyStore.getState().memo}:{};
        return Response.json(data);
    },[categories]);

    useEffect(()=>{
        const old = useSettingStore.getState();
        const previousData = {todos:useTodoStore.getState().todos,categories:useCategoryStore.getState().categories,projects:useProjectStore.getState().projects,challenges:useChallengeStore.getState().challenges,anniversaries:useAnniversaryStore.getState().anniversaries,daily:useDailyStore.getState()};
        const raw=localStorage.getItem('setting-store');
        const q=new URLSearchParams(location.search);
        useSettingStore.setState({timezone:'Asia/Seoul'});
        const family=THEME_FAMILIES.find(theme=>theme===q.get('theme'));
        if(family) useSettingStore.setState({theme:family});
        if(q.get('mode')) useSettingStore.getState().setThemeOption(family??old.theme,q.get('mode')!);
        const isEmpty=q.get('empty')==='1';
        const widgetPreview=q.get('screen')==='widget';
        const dateInMonth = (dayOfMonth: number) => `${day.slice(0, 7)}-${String(dayOfMonth).padStart(2, "0")}`;
        const monthlyRanges: TodoType[] = [
            { title: "서비스 배포 준비", from: 2, to: 8 },
            { title: "자료 검토", from: 3, to: 3 },
            { title: "겨울 여행", from: 11, to: 14 },
            { title: "프로젝트 리뷰", from: 17, to: 19 },
            { title: "연말 정리", from: 21, to: 24 },
            { title: "다음 달 계획", from: 27, to: 29 },
        ].map(({ title, from, to }, index) => ({
            id: `studio-range-${index}`, title, categoryId: categories[index % 2].id,
            startAt: `${dateInMonth(from)}T09:00:00+09:00`,
            endAt: `${dateInMonth(to)}T18:00:00+09:00`,
            isAllDay: from !== to, repeat: 0, completions: [],
        }));
        let previewTodos = widgetPreview && q.get("ranges") === "1" ? monthlyRanges : fixture;
        const streakPreview = q.get("screen") === "calendar" && q.get("streaks") === "1";
        if (streakPreview) {
            const titles = ["산책", "독서", "점심", "운동", "", "준비", "수업", "회의", "", "저녁", "구매", "정리",
                "여행", "요가", "촬영", "회의", "미팅", "", "수정", "점심", "운동", "자료", "", "발표", "휴가"];
            previewTodos = titles.flatMap((title, i) => {
                const date = dateInMonth(i + 1);
                return title ? [{
                    ...fixture[0], id: `studio-day-${i}`, title,
                    startAt: `${date}T09:00:00+09:00`, endAt: `${date}T10:00:00+09:00`,
                    completions: [1, 3, 7, 10, 14, 15, 16, 19].includes(i + 1) ? [{ targetDate: `${date}T00:00:00Z` }] : [],
                }] : [];
            });
            for (const d of [16, 17]) previewTodos.push({
                ...fixture[1], id: `studio-extra-${d}`, title: "일정 검토",
                startAt: `${dateInMonth(d)}T14:00:00+09:00`, endAt: `${dateInMonth(d)}T15:00:00+09:00`,
            });
        }
        if (q.get("planner") === "1") {
            const times = [["09:10","09:40"],["09:35","10:10"],["10:20","10:30"],["11:00","12:00"]];
            previewTodos = previewTodos.map((todo, index) => {
                const range = times[index];
                if (!range) return todo;
                return {...todo, startAt:`${day}T${range[0]}:00+09:00`, endAt:`${day}T${range[1]}:00+09:00`};
            });
        }
        useTodoStore.setState({todos:isEmpty ? [] : previewTodos});
        useCategoryStore.setState({categories});
        const timelineFixture: ProjectTaskType[] = Array.from({length:13},(_,index)=>{
            const [start,end]=index===0?[3,4]:index===1?[3,5]:index===2?[4,6]:index===12?[6,8]:[9+(index-3)*2,10+(index-3)*2];
            const date=(value:number)=>`${day.slice(0,7)}-${String(value).padStart(2,'0')}`;
            return {id:`studio-timeline-${index+1}`,projectId:'studio-project',title:`할 일 ${index+1} · ${index===12?'배포 전 접근성과 한국어 긴 제목의 표시 확인':'서비스 개편 일정 검토'}`,
                status:index===1?'in_progress':index===3?'done':'todo',priority:'medium',startAt:`${date(start)}T09:00:00+09:00`,endAt:`${date(end)}T18:00:00+09:00`};
        });
        timelineFixture[12].blockedBy=[timelineFixture[0]];
        const projectTasks=q.get('timeline')==='dense'?timelineFixture.map(task=>({...task,startAt:timelineFixture[0].startAt,endAt:timelineFixture[12].endAt})):q.get('timeline')==='many'?timelineFixture:[{id:'studio-task',title:'캘린더와 위젯의 정보 위계 점검',status:'todo',priority:'high',projectId:'studio-project'}];
        const projectMenuSamples = q.get('projects') === 'menu'
            ? ['이용 안내 개편', '콘텐츠 작업 일정', '다음 분기 자료와 발표용 문서 정리', '가을 작업 기록', '회의와 검토', '자료 보관'].map((title, index) => ({
                id: `studio-project-${index + 2}`, title, status: 'doing' as const, categoryId: categories[index % categories.length].id, tasks: [],
            }))
            : [];
        useProjectStore.setState({projects:isEmpty?[]:[{id:'studio-project',title:'서비스 개편 · 사용자 경험 개선 프로젝트',status:'doing',categoryId:categories[0].id,startAt:`${day}T00:00:00+09:00`,endAt:`${day}T23:59:00+09:00`,tasks:projectTasks}, ...projectMenuSamples]});
        const challengeId='studio-challenge';
        const challengeStart=widgetPreview?addDaysToKey(day,-6):day;
        const completions=widgetPreview?[-6,-4,-2,0].map(offset=>({
            id:`studio-record-${offset}`,challengeId,targetDate:`${addDaysToKey(day,offset)}T00:00:00Z`,
        })):[];
        let previewChallenges: ChallengeType[] = [{id:challengeId,title:'물 2L 마시기',startAt:`${challengeStart}T00:00:00+09:00`,interval:1,targetCount:30,categoryId:categories[1].id,completions}];
        if (streakPreview) {
            // Different challenges on days 8 and 9. One continuous streak with mixed totals on 14–17.
            const records = [[1, 2, 3, 5, 6, 7, 8, 12, 14, 15, 16, 17, 19], [2, 9, 10, 11, 15, 17]];
            previewChallenges = records.map((completed, i) => ({
                id: `streak-${i}`, title: i ? "물 마시기" : "독서", categoryId: categories[i].id,
                startAt: `${dateInMonth(1)}T00:00:00+09:00`, interval: 1, targetCount: 31,
                completions: completed.map(d => ({
                    id: `record-${i}-${d}`, challengeId: `streak-${i}`, targetDate: `${dateInMonth(d)}T00:00:00Z`,
                })),
            }));
        }
        useChallengeStore.setState({challenges: isEmpty ? [] : previewChallenges});
        useAnniversaryStore.setState({anniversaries:isEmpty?[]:[{id:'studio-anniversary',title:'함께한 날',month:Number(day.slice(5,7)),day:Number(day.slice(8,10))}]});
        const quickTasks=widgetPreview&&!isEmpty?[
            {id:'studio-quick-notes',text:'회고 메모 정리',isDone:false,date:`${day}T00:00:00+09:00`},
            {id:'studio-quick-materials',text:'다음 주 자료 붙이기',isDone:true,date:`${day}T00:00:00+09:00`},
        ]:[];
        useDailyStore.setState({tasks:quickTasks,memo:'읽는 영역과 조작 영역을 분리해 확인합니다.',memoDate:day});
        bustFetchCache();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- The studio must seed external stores before mounting data consumers.
        setReady(true);
        return ()=>{
            // Client navigation must not carry sample records into the real application.
            useTodoStore.setState({todos:previousData.todos});
            useCategoryStore.setState({categories:previousData.categories});
            useProjectStore.setState({projects:previousData.projects});
            useChallengeStore.setState({challenges:previousData.challenges});
            useAnniversaryStore.setState({anniversaries:previousData.anniversaries});
            useDailyStore.setState(previousData.daily);
            bustFetchCache();
            useSettingStore.setState({theme:old.theme,themeOptions:old.themeOptions,gemColor:old.gemColor,motion:old.motion,mobileAppearance:old.mobileAppearance,fontSize:old.fontSize,fontWeight:old.fontWeight,font:old.font,timezone:old.timezone});
            if(raw===null) localStorage.removeItem('setting-store');
            else localStorage.setItem('setting-store',raw);
        };
    },[categories,day,fixture]);

    useEffect(() => {
        const restore = () => setScreen(new URLSearchParams(location.search).get('screen') ?? 'calendar');
        window.addEventListener('popstate', restore);
        return () => window.removeEventListener('popstate', restore);
    }, []);

    function navigate(path: string) {
        const target = new URL(path, location.origin);
        const nextScreen = target.pathname === '/' ? 'home' : target.pathname.slice(1);
        if (!['home', 'calendar', 'project', 'challenge', 'anniversary', 'category', 'settings', 'widget'].includes(nextScreen)) {
            router.push(path);
            return;
        }
        const url = new URL(location.href);
        for (const key of ['date', 'id', 'tab', 'add']) url.searchParams.delete(key);
        target.searchParams.forEach((value, key) => url.searchParams.set(key, value));
        url.searchParams.set('screen', nextScreen);
        if (url.href !== location.href) history.pushState(null, '', url);
        setScreen(nextScreen);
    }

    if(!ready) return <p>디자인 프리뷰 준비 중</p>;
    const content=screen==='home'?<HomeView/>:screen==='project'?<ProjectPage/>:screen==='challenge'?<ChallengePage/>:screen==='anniversary'?<AnniversaryPage/>:screen==='category'?<CategoryPage/>:screen==='settings'?<SettingsPage/>:screen==='widget'?<DialogProvider><DesktopWidgetStudio/></DialogProvider>:<CalendarPage/>;
    return <AuthFetchScope.Provider value={request}>
        <StudioInsets/>
        {screen!=='widget' && <Tools data-preview-tools>
            <span>로컬 샘플 · 실제 저장 없음</span>
            <select aria-label="프리뷰 화면" value={screen} onChange={e=>navigate('/'+e.target.value)}><option value="calendar">캘린더</option><option value="home">홈</option><option value="project">프로젝트</option><option value="challenge">챌린지</option><option value="anniversary">기념일</option><option value="category">카테고리</option><option value="settings">설정</option><option value="widget">데스크톱 위젯</option></select>
            <select aria-label="프리뷰 테마" value={theme} onChange={e=>useSettingStore.setState({theme:e.target.value})}>{THEME_FAMILIES.map(x=><option key={x}>{x}</option>)}</select>
            <button onClick={()=>{const s=useSettingStore.getState();s.setThemeOption(s.theme,s.themeOptions[s.theme]==='dark'?'light':'dark');}}>밝기</button>
            <select aria-label="프리뷰 모션" value={motion} onChange={e=>useSettingStore.getState().setMotion(e.target.value as 'full'|'gentle'|'off')}><option>full</option><option>gentle</option><option>off</option></select>
            <select aria-label="프리뷰 글자 크기" value={fontSize} onChange={e=>useSettingStore.getState().setFontSize(e.target.value)}><option value="sm">14px</option><option value="md">16px</option><option value="lg">18px</option><option value="xl">20px</option></select>
            <button onClick={()=>{setEmpty(!empty);useTodoStore.setState({todos:empty?fixture:[]});}}>빈 일정</button>
            <label><input type="checkbox" checked={failure} onChange={e=>{failureRef.current=e.target.checked;setFailure(e.target.checked);}}/>저장 오류</label>
            {saved && <span role="status">프리뷰 저장 완료</span>}
        </Tools>}
        <ScreenNavigationScope.Provider value={navigate}>
            {screen==='widget'?content:<MainLayout activePath={screen==='home'?'/':`/${screen}`}>{content}</MainLayout>}
        </ScreenNavigationScope.Provider>
    </AuthFetchScope.Provider>;
}
const Tools=styled.div`
    position:fixed;left:0;right:0;top:0;z-index:9000;display:flex;gap:8px;align-items:center;flex-wrap:wrap;
    padding:calc(6px + var(--native-inset-top,0px)) 10px 6px;background:#202735;color:#fff;font:12px/1.3 system-ui;
    button,select {font:12px system-ui;color:#fff;background:#344257;border:1px solid #6c7b91;border-radius:4px;min-height:28px;}
    & ~ [data-app-shell] {padding-top:calc(42px + var(--native-inset-top,0px)) !important;}
    @media(max-width:600px){gap:4px;font-size:10px; &>span:first-child{display:none;} &~[data-app-shell]{padding-top:calc(68px + var(--native-inset-top,0px)) !important;}}
`;
const StudioInsets=createGlobalStyle`
    html:has([data-preview-tools]) [role='dialog'] {max-height:calc(100dvh - 92px - var(--native-inset-top,0px)) !important;}
    html:has([data-preview-tools]) div:has(> [role='dialog']) {padding-top:calc(78px + var(--native-inset-top,0px)) !important;padding-bottom:12px !important;}
`;
