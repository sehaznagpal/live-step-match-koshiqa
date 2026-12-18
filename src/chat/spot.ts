import type { MouseEvent } from 'react';
import type { Spot } from './useChat';

const WIDTH = 393;

/* where an emoji sits and where it was tapped, in the phone's own pixels */
export function spot(e: MouseEvent<HTMLElement>): [HTMLElement, Spot] {
  const source = e.currentTarget.querySelector<HTMLElement>('.chat-noto') ?? e.currentTarget;
  const screen = source.closest('.screen')!.getBoundingClientRect();
  const k = screen.width / WIDTH;
  const r = source.getBoundingClientRect();
  const size = r.width / k;
  /* a keyboard press has no point, so it grows from the middle */
  const x = e.detail ? (e.clientX - screen.left) / k : (r.left + r.width / 2 - screen.left) / k;
  const y = e.detail ? (e.clientY - screen.top) / k : (r.top + r.height / 2 - screen.top) / k;
  return [source, { x, y, size, left: (r.left - screen.left) / k, top: (r.top - screen.top) / k }];
}

/* the middle of what was tapped: where a message of mine sets off from */
export function origin(el: HTMLElement) {
  const screen = el.closest('.screen')!.getBoundingClientRect();
  const k = screen.width / WIDTH;
  const r = el.getBoundingClientRect();
  return { x: (r.left - screen.left + r.width / 2) / k, y: (r.top - screen.top + r.height / 2) / k };
}
