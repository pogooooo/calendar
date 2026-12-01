'use client';

import { useId } from 'react';
import useSettingStore from '@/store/useSettingStore';
import { ANDROID_STORE_URL, ANDROID_TEST_GROUP_URL, ANDROID_TEST_URL } from '@/lib/androidTesting';
import * as S from './AndroidTestSignup.styles';

const copy = {
    en: {
        badge: 'ANDROID · CLOSED TEST',
        title: 'Join the Android closed test',
        description: 'Use the same Google account for all three steps, including the Play Store on your phone.',
        help: 'If Google Play says the app is unavailable, check your group membership and the account selected in Google Play.',
        steps: [
            ['Join the Google Group', 'Sign in with the Google account you use on your Android phone and select Join group.', 'Open Google Group'],
            ['Opt in on Google Play', 'Open the test page and select Become a tester.', 'Join the test'],
            ['Install CRONOS', 'After opting in, open the Play Store listing on your phone and install the app.', 'Open Google Play'],
        ],
    },
    ko: {
        badge: 'ANDROID · 비공개 테스트',
        title: 'Android 비공개 테스트 참여',
        description: '아래 세 단계와 휴대폰의 Play 스토어에서 같은 Google 계정을 사용해 주세요.',
        help: '설치할 수 없다는 메시지가 나오면 그룹에 가입했는지, Play 스토어에 같은 계정으로 로그인했는지 확인해 주세요.',
        steps: [
            ['Google 그룹 가입', '휴대폰에서 사용하는 Google 계정으로 로그인하고 ‘그룹 가입’을 선택해 주세요.', '품앗이 그룹 열기'],
            ['Google Play 테스트 참여', '테스트 참여 페이지에서 ‘테스터 되기’를 선택해 주세요.', '테스트 참여 페이지 열기'],
            ['CRONOS 설치', '테스트 참여가 완료되면 휴대폰의 Play 스토어에서 앱을 설치해 주세요.', 'Google Play에서 설치'],
        ],
    },
} as const;

const destinations = [ANDROID_TEST_GROUP_URL, ANDROID_TEST_URL, ANDROID_STORE_URL] as const;

export default function AndroidTestSignup() {
    const id = useId();
    const locale = useSettingStore(state => state.locale);
    const { badge, title, description, steps, help } = locale === 'en' ? copy.en : copy.ko;

    return (
        <S.Panel id="android-test" aria-labelledby={id}>
            <S.Badge>{badge}</S.Badge>
            <h2 id={id}>{title}</h2>
            <p>{description}</p>
            <S.Steps>
                {steps.map(([heading, instruction, label], index) => (
                    <S.Step key={heading}>
                        <h3>{index + 1}. {heading}</h3>
                        <p>{instruction}</p>
                        <S.Button href={destinations[index]} target="_blank" rel="noopener noreferrer">{label}</S.Button>
                    </S.Step>
                ))}
            </S.Steps>
            <S.Small>{help} <a href="mailto:cronos.support@gmail.com">cronos.support@gmail.com</a></S.Small>
        </S.Panel>
    );
}
