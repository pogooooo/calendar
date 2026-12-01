import styled from 'styled-components';

export const Panel = styled.section`
    width: min(100%, 880px);
    margin: 24px auto 48px;
    padding: clamp(20px, 4vw, 36px);
    scroll-margin-top: 88px;
    box-sizing: border-box;
    background: ${p => p.theme.colors.background};
    color: ${p => p.theme.colors.text};
    border: 1px solid ${p => p.theme.colors.border};
    border-radius: 16px;

    h2 {
        font-size: clamp(1.35rem, 4vw, 1.8rem);
        line-height: 1.4;
        margin: 8px 0 12px;
    }

    p {
        font-size: .95rem;
        line-height: 1.65;
        margin: 0;
        overflow-wrap: anywhere;
    }

    a:focus-visible {
        outline: 2px solid ${p => p.theme.colors.text};
        outline-offset: 4px;
    }
`;

export const Badge = styled.span`
    color: ${p => p.theme.colors.textSecondary};
    font-size: .8rem;
    font-weight: 650;
    letter-spacing: .08em;
`;

export const Steps = styled.ol`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    list-style: none;
    padding: 0;
    margin: 24px 0;

    @media (max-width: 700px) {
        grid-template-columns: 1fr;
    }
`;

export const Step = styled.li`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid ${p => p.theme.colors.border};

    h3 {
        font-size: 1rem;
        line-height: 1.5;
        margin: 0;
    }
`;

export const Button = styled.a`
    display: flex;
    width: fit-content;
    max-width: 100%;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    margin-top: auto;
    padding: 8px 14px;
    border: 1px solid ${p => p.theme.colors.border};
    border-radius: 8px;
    color: inherit;
    font-size: .88rem;
    font-weight: 600;
    text-align: center;
    text-decoration: none;

    ${Step}:first-child & {
        background: ${p => p.theme.colors.text};
        color: ${p => p.theme.colors.background};
    }

    &:hover {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
`;

export const Small = styled.p`
    && {
        font-size: .84rem;
        color: ${p => p.theme.colors.textSecondary};
    }

    a {
        color: inherit;
        text-underline-offset: 3px;
    }
`;

export const Page = styled.main`
    width: 100%;
    min-height: 100dvh;
    box-sizing: border-box;
    padding: 24px max(16px, env(safe-area-inset-left));
    background: ${p => p.theme.colors.background};
    color: ${p => p.theme.colors.text};

    & > a {
        color: inherit;
        display: inline-flex;
        align-items: center;
        min-height: 44px;
    }
`;
