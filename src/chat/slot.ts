import type { Side } from '../components/atoms';

/* the badge's place on the avatar ring: the lower corner facing the middle of the hero */
export const SLOT = 0.854;
export const slotX = (side: Side) => (side === 'You' ? 0.854 : 0.146);
