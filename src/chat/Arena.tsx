import { useEffect, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { Pressable } from '../components/atoms';
import { ring, spoken } from './data';
import { boxOf, part, places, stackX, type Point } from './places';
import { tone } from './Bubble';
import type { Chat, Style, Who } from './useChat';

/* about 14 characters, cut between words */
const short = (text: string) => {
  if (text.length <= 14) return text;
  const cut = text.slice(0, 13);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 4 ? cut.lastIndexOf(' ') : 12).replace(/[ ,]+$/, '')}…`;
};

/* long-press my avatar: six emoji around it, tap or drag one at Saksham */
function Ring({ screen, chat }: { screen: HTMLElement; chat: Chat }) {
  const reduced = useReducedMotion();
  const [centre, setCentre] = useState<Point | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let held = false;
    let picked: HTMLButtonElement | null = null;
    let from = 0;
    const emote = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('.chat-ring-emote') ?? null;
    const down = (e: PointerEvent) => {
      picked = emote(e);
      from = e.clientX;
      const avatar = (e.target as Element).closest?.('.hero .side-you .hero-avatar');
      if (!avatar) return;
      e.preventDefault();
      avatar.releasePointerCapture?.(e.pointerId);
      timer = setTimeout(() => {
        const box = boxOf(screen, avatar);
        held = true;
        setCentre({ x: box.x, y: box.y });
      }, timing.longPress * 1000);
    };
    const move = (e: PointerEvent) => {
      if (held || picked) picked = emote(e) ?? picked;
    };
    const up = (e: PointerEvent) => {
      clearTimeout(timer);
      const over = emote(e);
      /* released on an emoji, or flung off towards Saksham */
      if (picked && (held || over !== picked) && (over === picked || e.clientX - from > 48)) picked.click();
      held = false;
      picked = null;
    };
    const menu = (e: Event) => (e.target as Element).closest('.hero-avatar, .chat-ring') && e.preventDefault();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setCentre(null);
    screen.addEventListener('pointerdown', down);
    screen.addEventListener('contextmenu', menu);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      screen.removeEventListener('pointerdown', down);
      screen.removeEventListener('contextmenu', menu);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', key);
    };
  }, [screen]);

  if (!centre) return null;
  return (
    <>
      <div className="chat-ring-outside" onClick={() => setCentre(null)} />
      <div className="chat-ring" role="group" aria-label="Throw an emoji">
        {ring.map((emoji, i) => {
          const angle = (i / ring.length) * Math.PI * 2 - Math.PI / 2;
          const to = { x: Math.round((centre.x + Math.cos(angle) * 72) / 4) * 4, y: Math.round((centre.y + Math.sin(angle) * 72) / 4) * 4 };
          return (
            <motion.div key={emoji} className="chat-actor" initial={reduced ? { ...to, opacity: 0 } : { ...centre, scale: 0.4, opacity: 0 }} animate={{ ...to, scale: 1, opacity: 1 }} transition={reduced ? { duration: timing.leave } : timing.spring}>
              <div className="chat-hang">
                <Pressable
                  className="chat-ring-emote"
                  aria-label={spoken(emoji)}
                  disabled={!!chat.cooling}
                  onClick={() => {
                    chat.send(emoji);
                    setCentre(null);
                  }}
                >
                  {emoji}
                </Pressable>
              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

/* the stack tabs live inside the scroller, so they travel with the hero */
export function Arena({ chat, style, screen: ref, scroller, points, onHistory }: { chat: Chat; style: Style; screen: RefObject<HTMLDivElement | null>; scroller: RefObject<HTMLDivElement | null>; points: string; onHistory: () => void }) {
  const [tops, setTops] = useState<Record<Who, number>>();
  useEffect(() => {
    const measure = () => {
      const screen = ref.current;
      if (!screen || !part(screen, 'me', 'hero-avatar')) return;
      const spot = places(screen, false);
      const scrolled = scroller.current?.scrollTop ?? 0;
      setTops({ me: spot.me.stack.y + scrolled, opp: spot.opp.stack.y + scrolled });
    };
    const timers = [700, 1400].map((ms) => setTimeout(measure, ms));
    return () => timers.forEach(clearTimeout);
  }, [points]);

  return (
    <div className="chat-arena">
      {tops &&
        (['me', 'opp'] as const).map((who) => {
          const stack = chat.stack(who);
          if (!stack) return null;
          const name = who === 'me' ? 'You' : 'Saksham';
          return (
            <Pressable
              key={who}
              className={`chat-stack ${tone(who)}`}
              style={{ left: stackX[who] - 36, top: Math.round(tops[who] / 4) * 4 - 28 }}
              aria-label={`${name}: ${spoken(stack.text)}${stack.more ? `, and ${stack.more} more` : ''}. Open history`}
              onClick={onHistory}
            >
              <span key={stack.id} className="chat-stack-in">
                {short(stack.text)}
                {stack.more > 0 && <b> +{stack.more}</b>}
              </span>
            </Pressable>
          );
        })}
      {style === 'flick' && ref.current && <Ring screen={ref.current} chat={chat} />}
    </div>
  );
}
