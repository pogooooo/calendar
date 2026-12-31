import styled from 'styled-components';

export const Water = styled.div`
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: -1;
    background: url('/themes/ocean/shore-${p=>p.theme.mode}.webp') center / cover;
`;
