import { chat as timing } from '../motion';
import { part } from './places';
import type { Who } from './useChat';

/* individual transform properties, so these sit on top of the hero's own animations */
const play = (el: HTMLElement | null, frames: PropertyIndexedKeyframes) => {
  if (!el) return;
  el.animate(frames, { duration: timing.react * 1000, easing: 'ease-out' });
};

export const react = (screen: Element) => ({
  hop: (who: Who) => play(part(screen, who, 'hero-avatar'), { translate: ['0', '0 -8px', '0 0', '0 -4px', '0'] }),
  jump: (who: Who) => play(part(screen, who, 'hero-avatar'), { translate: ['0', '0 4px', '0 -12px', '0'], scale: ['1', '1.08 0.92', '0.92 1.08', '1'] }),
  flinch: (who: Who) => play(part(screen, who, 'hero-avatar'), { rotate: ['0deg', '-4deg', '4deg', '-4deg', '4deg', '0deg'] }),
  squash: (who: Who) => play(part(screen, who, 'hero-avatar'), { scale: ['1', '1.1 0.9', '0.96 1.04', '1'] }),
  bounce: (who: Who) => {
    const bar = part(screen, who, 'bar');
    if (bar) bar.style.transformOrigin = '50% 100%';
    play(bar, { scale: ['1', '1.04 0.96', '0.98 1.02', '1'] });
  },
  shake: (who: Who) => play(part(screen, who, 'bar'), { translate: ['0', '-4px', '4px', '-4px', '0'] }),
});
