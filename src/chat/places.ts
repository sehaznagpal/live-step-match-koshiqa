import type { Who } from './useChat';

export type Point = { x: number; y: number };

export const WIDTH = 393;
export const columns: Record<Who, number> = { me: 112, opp: 281 };
export const stackX: Record<Who, number> = { me: 40, opp: 353 };
const side: Record<Who, string> = { me: 'side-you', opp: 'side-opp' };

/* a box in the phone's own pixels, whatever the phone is scaled to */
export const boxOf = (screen: Element, el: Element) => {
  const s = screen.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const k = s.width / WIDTH;
  return { x: (r.left - s.left + r.width / 2) / k, y: (r.top - s.top + r.height / 2) / k, top: (r.top - s.top) / k, bottom: (r.bottom - s.top) / k };
};

export const part = (screen: Element, who: Who, name: 'hero-avatar' | 'bar') => screen.querySelector<HTMLElement>(`.hero .player.${side[who]} .${name}`);

export function places(screen: Element, collapsed: boolean) {
  const at = (who: Who) => {
    if (collapsed) {
      const mini = { x: who === 'me' ? 96 : 297, y: 144 };
      return { avatar: { x: who === 'me' ? 40 : 353, y: 64 }, bubble: mini, podium: mini, stack: { x: who === 'me' ? 40 : 353, y: 64 } };
    }
    const avatar = boxOf(screen, part(screen, who, 'hero-avatar') ?? screen);
    const bar = boxOf(screen, part(screen, who, 'bar') ?? screen);
    return {
      avatar: { x: columns[who], y: avatar.y },
      /* the bubble's bottom edge */
      bubble: { x: columns[who], y: Math.max(140, avatar.top - 12) },
      podium: { x: columns[who], y: Math.min(bar.top + 120, 424) },
      stack: { x: stackX[who], y: avatar.y },
    };
  };
  return { me: at('me'), opp: at('opp') };
}

export type Places = ReturnType<typeof places>;
