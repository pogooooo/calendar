import type { InteractionMotion } from '../interactionMotion';

export const lagoonControls = "button, a[href], summary, [role='button'], [role='tab'], [role='option'], [role='menuitem'], [role='switch'], [role='checkbox'], input:is([type='checkbox'],[type='radio'])";

export const press: InteractionMotion = {
    frames: [{ scale: '1' }, { scale: '.94', offset: .22 }, { scale: '1.025', offset: .58 }, { scale: '1' }],
    duration: 400,
    easing: 'cubic-bezier(.2, .7, .3, 1)',
};
