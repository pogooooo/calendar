import { DefaultTheme } from "styled-components";
import { THEME_FAMILIES, type ThemeFamily } from "./themed";
import { causticNet } from "./ocean/shoreArt";
import { GEM_THEME_AVAILABLE } from "./themeAvailability";
import { DEFAULT_STONE, gemThemeWithColor } from "@/features/gem/color";

const commonStyles = {
    fontSizes: {
        h1: '2.5rem',
        h2: '2rem',
        h3: '1.5rem',
        h4: '1.25rem',
        body: '1rem',
        caption: '0.875rem',
        label: '0.75rem',
    },
    fontWeights: {
        light: 300,
        regular: 400,
        medium: 500,
        bold: 700,
    },
    lineHeights: {
        body: 1.5,
        heading: 1.2,
    },
};

/**
 * 갈래마다 글꼴 셋. display 는 제목·머리글, numeral 은 시각·날짜 숫자, body 는 본문(설정에서 고른 글꼴이 덮어쓴다).
 * Orbit 은 next/font 가 번들에 넣어 --font-orbit 변수로 건네주고(이름이 해시라 변수로만 닿는다),
 * Maple 의 두 글꼴은 한글 조각이 커서 번들에 넣지 않고 켤 때 Google Fonts 에서 받는다 (lib/fonts.ts 의 THEME_FONTS).
 */
/**
 * Celestial: 한글·숫자는 Orbit. 라틴 글자만 Cinzel(로마 비문 대문자) — Orbit 의 라틴 글꼴은 대소문자가 섞여
 * "CROnOS"·"SUn mOn" 처럼 깨져 보였다. Cinzel 은 글자만 받아(text=) 숫자·한글은 Orbit 으로 넘어간다.
 */
const CELESTIAL_FONTS = {
    display: "'Cinzel', var(--font-orbit), 'Orbit', serif",
    numeral: "var(--font-orbit), 'Orbit', serif",
    // 'Inter' 는 받지 않아 OS 글꼴로 떨어졌다 — 라틴이 Inter 바탕인 Pretendard 를 받아 한글까지 한 결로
    body: "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif",
};
/**
 * 바다: 요즘 한글 화면의 기본 글꼴 Pretendard 하나로 짠다(제목은 굵기·자간으로). 큰 라틴 제목만 Instrument Serif,
 * 작은 꼬리표는 Geist Mono — 이 둘은 water.ts 의 SERIF·MONO 로 따로 쓴다. 모두 켤 때 받는다 (lib/fonts.ts THEME_FONTS).
 */
const PRETENDARD = "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Segoe UI', sans-serif";
const OCEAN_FONTS = {
    display: PRETENDARD,
    numeral: PRETENDARD,
    body: PRETENDARD,
};
/**
 * Maple: 제목은 고운바탕(한글 명조), 큰 숫자는 Cormorant Garamond, 본문은 Pretendard — 본문까지 명조면 작은 글이 흐렸고,
 * 예전의 'Inter' 는 받지도 않아 OS 글꼴로 떨어졌다.
 */
const MAPLE_FONTS = {
    display: "'Gowun Batang', 'Nanum Myeongjo', 'Noto Serif KR', serif",
    numeral: "'Cormorant Garamond', 'Times New Roman', serif",
    body: PRETENDARD,
};

const CELESTIAL: ThemeFamily = 'celestial';
const MAPLE: ThemeFamily = 'maple';
const OCEAN: ThemeFamily = 'ocean';
const GEM: ThemeFamily = 'gem';

const GEM_FONTS = {
    display: "'Cormorant Garamond', 'Gowun Batang', 'Batang', Georgia, serif",
    numeral: "'Cormorant Garamond', Georgia, serif",
    body: PRETENDARD,
};

/** 갈래마다 하나. 설정 화면에 보이는 이름·설명·미리보기 그림이 여기서 나온다. */
const FAMILY_META: Record<ThemeFamily, { label: string; description: string; preview?: Record<string, string> }> = {
    celestial: { label: 'Celestial', description: 'Celestial tarot in gold line-work — arcana, stars and Roman numerals' },
    ocean: { label: 'ocean', description: 'Rippling sunlight over the shallows, with clear glass and a hint of sea foam' },
    // 미리보기 그림(눌린 잎과 회중시계)은 2026-10-15 다시 그리며 걷었다 — 이제 다른 갈래처럼 색으로 그린 축소판
    maple: { label: 'Maple', description: 'Autumn maple — a branch of red and gold leaves over warm paper, leaves drifting down' },
    gem: { label: 'Gem', description: 'Polished amethyst, quartz, and a fine gold setting' },
};

const celestial: DefaultTheme = {
    name: 'celestial',
    family: CELESTIAL,
    mode: 'light',
    ...commonStyles,
    fonts: CELESTIAL_FONTS,
    colors: {
        background: '#EAE6DC',
        primary: '#D4AF37',
        accent: '#D9C68E',
        surface: '#F2EEE4',
        text: '#292D3B',
        textSecondary: '#565A69',
        border: '#B9AE92',
        success: '#4E8A6D',
        error: '#A13D4B',
        weekend: '#A04E56',
    },
    preview: { cell: '#F2EEE4', event: '#D9C68E' },
};

const celestialDark: DefaultTheme = {
    name: 'celestial-dark',
    family: CELESTIAL,
    mode: 'dark',
    ...commonStyles,
    fonts: CELESTIAL_FONTS,
    colors: {
        background: '#121725',
        primary: '#D9BD78',
        accent: '#FAE7B5',
        surface: '#1B2233',
        text: '#F0EDE5',
        textSecondary: '#A5AABD',
        border: '#D4AF37',
        success: '#4E8A6D',
        error: '#A13D4B',
        weekend: '#D98A8E',
    },
    preview: { cell: '#1E1E1E', event: '#4A3D1C' },
};

/* ── Maple — 가을 노트: 따뜻한 종이 바탕에 깨끗한 카드, 단풍 붉음 하나 (2026-10-15 다시 그림 — 사용자: "maple 이 안 예쁘다")
 *    예전의 도장 틀·찢은 종이·마스킹테이프·먹 테·놋쇠 판 같은 그림 조각은 걷었다(src/styles/maple/ink.ts). ── */

const maple: DefaultTheme = {
    name: 'maple',
    family: MAPLE,
    mode: 'light',
    ...commonStyles,
    fonts: MAPLE_FONTS,
    colors: {
        background: '#EAE0D0',   // 따뜻한 종이
        primary: '#A83F28',      // 단풍 붉음
        accent: '#E2A54D',       // 호박빛
        surface: '#F3EBD9',      // 카드
        text: '#2E241F',         // 짙은 밤색
        textSecondary: '#68594E',
        border: '#C8B8A5',       // 옅은 갈색 선
        success: '#5F8A5A',
        error: '#A93F2E',
        weekend: '#B04A5E',
    },
    preview: { cell: '#F3EBD9', event: '#D6AE70' },
    line: '#7A6B60',
};

const mapleDark: DefaultTheme = {
    name: 'maple-dark',
    family: MAPLE,
    mode: 'dark',
    ...commonStyles,
    fonts: MAPLE_FONTS,
    colors: {
        background: '#1A1512',   // 밤의 호두나무
        primary: '#E27B53',      // 잉걸 주황
        accent: '#E8B567',
        surface: '#241E1A',
        text: '#F2E9DE',
        textSecondary: '#A99A8D',
        border: '#4A3E35',
        success: '#8FAE7E',
        error: '#D96A5C',
        weekend: '#DE8E96',
    },
    preview: { cell: '#241E1A', event: '#5C4027' },
    line: '#A99A8D',
};

/**
 * Maple 빈티지 — 오래 둔 가을 노트: 누렇게 바랜 종이(가장자리 그늘·얼룩·굵은 섬유, MapleGround), 세피아 먹,
 * 바랜 벽돌빛 단풍과 묵은 호박빛. 단풍 그림은 모두 빛바랜 사진처럼 톤을 눌러 그린다(ink.ts 의 agedArt).
 * 짜임은 Maple 그대로 — 재료만 바뀐다 (2026-10-17 — 사용자: "낙엽에 빈티지 테마도 추가해줘")
 */
const mapleVintage: DefaultTheme = {
    name: 'maple-vintage',
    family: MAPLE,
    mode: 'light',
    variant: 'vintage',
    ...commonStyles,
    fonts: MAPLE_FONTS,
    colors: {
        background: '#E7DABF',   // 바랜 종이
        primary: '#96452A',      // 바랜 벽돌빛 단풍
        accent: '#BB9150',       // 묵은 호박빛
        surface: '#F2E8D3',      // 누런 카드
        text: '#38291E',         // 세피아 먹
        textSecondary: '#76624C',
        border: '#CBB894',
        success: '#69774A',      // 올리브
        error: '#983A2A',
        weekend: '#9A4A3B',
    },
    preview: { cell: '#E4D6B9', event: '#C39C60', today: '#96452A' },
    line: '#76624C',
};

/**
 * 이름 규칙: 갈래 이름이 밝은 벌, 거기에 '-벌 이름'(dark·vintage)을 붙인 것이 다른 벌이다.
 * ThemeProviderWrapper 가 이 규칙으로 찾는다.
 */
export const themes: Record<string, DefaultTheme> = {
    celestial,
    'celestial-dark': celestialDark,
    maple,
    'maple-dark': mapleDark,
    'maple-vintage': mapleVintage,
    gem: {
        name: 'gem', family: GEM, mode: 'light', ...commonStyles, fonts: GEM_FONTS,
        colors: {
            background: '#EDE2EC', surface: '#F5ECF2', text: '#301235', textSecondary: '#58405B',
            primary: '#65416D', accent: '#A47B55', border: '#B799B4', success: '#38674C', error: '#852D55', weekend: '#763A59',
        },
        preview: {
            cell: '#D1B4D2', event: '#4B2A56', today: '#A47B55',
            bg: 'linear-gradient(#e9cde766, #d5b2d670), var(--gem-calendar-map) center / cover, #d1b4d2',
        },
        line: '#957594',
    },
    'gem-dark': {
        name: 'gem-dark', family: GEM, mode: 'dark', ...commonStyles, fonts: GEM_FONTS,
        colors: {
            background: '#221625', surface: '#33223B', text: '#F9EFF7', textSecondary: '#D3BBD0',
            primary: '#DCB9DF', accent: '#E4C499', border: '#8B698C', success: '#9AD5AE', error: '#F4A2C3', weekend: '#EAB0C9',
        },
        preview: {
            cell: '#51365B', event: '#6B4275', today: '#E4C499',
            bg: 'linear-gradient(#3a224b7a, #302035bd), var(--gem-calendar-map) center / cover, #33223b',
        },
        line: '#AA84A6',
    },
    /* 맑은 물 아래 흰 모래 — 옅은 바다 안개빛 바탕에 물빛이 어른거리고, 판은 무채색 반투명 유리. 색은 깊은 청록 하나만 */
    ocean: {
        name: 'ocean', family: OCEAN, mode: 'light', ...commonStyles,
        scrollbarUsesPrimary: true,
        fonts: OCEAN_FONTS,
          colors: { background:'#D6E7E4', primary:'#146E82', accent:'#62A7AE', surface:'#E6F1EE', text:'#193F48', textSecondary:'#456973', border:'#A6C5C7', success:'#287253', error:'#A84434', weekend:'#A14D3D' },
        preview: {
            cell: '#E8F0EA', event: '#88B8A8', today: '#0F6262',
            bg: `${causticNet({ size: 160, freq: 0.03, seed: 11, alpha: 0.28 })} 0 0 / 160px 160px, linear-gradient(180deg, #3B8589, #6BAFA8 45%, #BDD6C7)`,
            rail: 'rgba(224, 236, 228, 0.88)',
        }, line:'#DCE3E0',
    },
    /* 밤바다에서 헤엄 — 먹빛 물 위에 달빛 물결, 판은 짙은 반투명 유리, 색은 맑은 물빛 하나 */
    'ocean-dark': {
        name: 'ocean-dark', family: OCEAN, mode: 'dark', ...commonStyles,
        scrollbarUsesPrimary: true,
        fonts: OCEAN_FONTS,
        colors: { background:'#0A1213', primary:'#6CCDC2', accent:'#3A9890', surface:'#121B1C', text:'#E5ECEA', textSecondary:'#93A29F', border:'#26312F', success:'#67C7A2', error:'#EE8774', weekend:'#EE917D' },
        preview: {
            cell: 'rgba(255,255,255,0.06)', event: '#1F5A56', today: '#6CCDC2',
            bg: `${causticNet({ size: 160, freq: 0.03, seed: 11, alpha: 0.35, color: '150 230 220' })} 0 0 / 160px 160px, linear-gradient(180deg, #072024, #0A2A2F 50%, #0E1F21)`,
            rail: 'rgba(10, 32, 37, 0.7)',
        }, line:'#26312F',
    },
};

/* ── 설정 화면이 읽어 가는 목록 ─────────────────────────────────────────
   예전에는 SettingsPage 에 THEMES 배열이 따로 있었다. 값은 여기, 이름과
   미리보기 색은 저기 — 한쪽만 고치면 조용히 어긋났다. 이제 한 곳에서 만든다. */

export interface ThemeGround {
    /** CSS background 값 — 색 하나거나, 그림을 쓰는 갈래는 그라데이션·무늬 */
    bg: string;
    rail: string;
    ink: string;
    dimInk: string;
    cell: string;
    event: string;
    accent: string;
}

export interface ThemeChoice {
    /** 갈래 이름. 저장되는 값이다. */
    id: ThemeFamily;
    label: string;
    description: string;
    /** 이 갈래가 가진 벌들. 첫 번째가 기본이다. */
    options: string[];
    /** 벌마다의 축소판 미리보기 색 */
    grounds: Record<string, ThemeGround>;
    /** 벌마다의 미리보기 그림 (있는 갈래만). 없으면 grounds 색으로 축소판을 그린다 */
    preview?: Record<string, string>;
}

export const groundOf = (t: DefaultTheme): ThemeGround => ({
    bg: t.preview.bg ?? t.colors.background,
    rail: t.preview.rail ?? t.colors.surface,
    ink: t.colors.text,
    dimInk: t.colors.textSecondary,
    cell: t.preview.cell,
    event: t.preview.event,
    accent: t.preview.today ?? t.colors.primary,
});

/** 벌 이름 — 갈래 이름 그대로면 'light', 아니면 '갈래-' 뒤의 이름(dark·vintage) */
const optionOf = (t: DefaultTheme) => (t.name === t.family ? 'light' : t.name.slice(t.family.length + 1));
/** 벌의 차례 — 밝게가 앞(설정 화면의 기본 선택), 그다음 어둡게, 결이 다른 벌은 뒤에 */
const OPTION_ORDER = ['light', 'dark', 'vintage'];
const rankOf = (option: string) => {
    const i = OPTION_ORDER.indexOf(option);
    return i < 0 ? OPTION_ORDER.length : i;
};

export function listThemes(gemColor = DEFAULT_STONE): ThemeChoice[] {
    return THEME_FAMILIES.filter(family => family !== GEM || GEM_THEME_AVAILABLE).map((family) => {
        const variants = Object.values(themes).filter((t) => t.family === family);
        const ordered = [...variants].sort((a, b) => rankOf(optionOf(a)) - rankOf(optionOf(b)));

        const grounds: Record<string, ThemeGround> = {};
        ordered.forEach((t) => { grounds[optionOf(t)] = groundOf(gemThemeWithColor(t, gemColor)); });

        return {
            id: family,
            label: FAMILY_META[family].label,
            description: FAMILY_META[family].description,
            options: ordered.map(optionOf),
            grounds,
            preview: FAMILY_META[family].preview,
        };
    });
}

export default celestial;
