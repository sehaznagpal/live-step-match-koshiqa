import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass } from '../components/atoms';
import { Emoji } from './Emoji';
import type { Arrival, Big, Chat, Ends } from './useChat';

const WIDTH = 393;
/* a bubble's tail tip sits this far off its anchor */
const GAP = 4;

type Point = { x: number; y: number };
type Place = { tip: Point; icon: Point };

/* the anchor is the speaker's avatar, or the chat icon once the hero has scrolled away */
function measure(screen: HTMLElement, arrival: Arrival, collapsed: boolean): Place {
  const box = screen.getBoundingClientRect();
  const k = box.width / WIDTH;
  const at = (selector: string) => {
    const r = screen.querySelector(selector)!.getBoundingClientRect();
    return { x: (r.left - box.left + r.width / 2) / k, top: (r.top - box.top) / k, y: (r.top - box.top + r.height / 2) / k };
  };
  const icon = at('.chat-button');
  const anchor = collapsed ? icon : at(`.hero .player.${sideClass(arrival.side)} .hero-avatar`);
  return { tip: { x: anchor.x, y: anchor.top - GAP }, icon };
}

function Bubble({ arrival, screen, collapsed, docked, ends, onOpen }: { arrival: Arrival; screen: HTMLElement; collapsed: boolean; docked: boolean; ends: Ends; onOpen: (id: number) => void }) {
  const reduced = useReducedMotion();
  const [place, setPlace] = useState(() => measure(screen, arrival, collapsed));
  const [width, setWidth] = useState(0);
  const sizer = useRef<HTMLSpanElement>(null);
  const typing = arrival.phase === 'typing';
  const leaving = arrival.phase === 'leave';

  useLayoutEffect(() => setWidth(sizer.current!.offsetWidth), [arrival.text, collapsed]);
  /* stays attached while the page scrolls under it */
  useEffect(() => {
    const update = () => setPlace(measure(screen, arrival, collapsed));
    update();
    const scroller = screen.querySelector('.scroller')!;
    scroller.addEventListener('scroll', update);
    return () => scroller.removeEventListener('scroll', update);
  }, [arrival.phase, collapsed]);

  const { tip, icon } = place;
  const shown = typing ? 48 : width;
  /* kept inside the phone; the tail still points at the anchor */
  const shift = Math.min(Math.max(tip.x - shown / 2, 8), WIDTH - 8 - shown) - (tip.x - shown / 2);
  /* his words are filed into chat unless the thread is already showing them */
  const files = arrival.from === 'opp' && !docked && (collapsed || ends === 'fly');
  const away = { duration: timing.speak.leave, ease: 'easeIn' as const };
  const gone = reduced
    ? { opacity: 0 }
    : files
      ? { x: icon.x - tip.x, y: [0, -24, icon.y - tip.y], scale: 0.2, opacity: [1, 1, 0] }
      : { y: 16, scale: 0, opacity: 0 };

  return (
    <motion.div
      className={`chat-anchor ${sideClass(arrival.side)}`}
      style={{ left: tip.x, top: tip.y }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
      animate={leaving ? gone : { x: 0, y: 0, scale: 1, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.2 }}
      transition={reduced ? { duration: 0.2 } : leaving ? (files ? { ...away, y: { duration: timing.speak.leave } } : { duration: timing.speak.shrink }) : timing.grow}
    >
      <span className="chat-sizer" ref={sizer} aria-hidden>
        {collapsed && <i />}
        {arrival.text}
      </span>
      <motion.button
        type="button"
        className="chat-speech"
        aria-label={typing ? 'Saksham is typing' : `${arrival.text}. Open in chat`}
        disabled={typing || leaving}
        initial={false}
        animate={{ width: shown || 'auto', marginLeft: shift }}
        transition={reduced ? { duration: 0 } : timing.grow}
        onClick={() => onOpen(arrival.id)}
      >
        {typing ? (
          <span className="chat-dots">
            {[0, 1, 2].map((i) => (
              <motion.i key={i} animate={reduced ? undefined : { y: [0, -4, 0] }} transition={{ duration: 0.6, delay: i * 0.12, repeat: Infinity, repeatDelay: 0.24 }} />
            ))}
          </span>
        ) : (
          <motion.span className="chat-words" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: timing.textIn }}>
            {collapsed && <img src={`/assets/avatar-${arrival.side === 'You' ? 'you' : 'opp'}.jpg`} width={20} height={20} alt="" />}
            {arrival.emoji ? <Emoji char={arrival.text} size={24} play={1} /> : arrival.text}
          </motion.span>
        )}
      </motion.button>
      <span className="chat-tail" aria-hidden />
    </motion.div>
  );
}

const PIECES = ['var(--you)', 'var(--opp)', 'var(--you-mid)', 'var(--opp-mid)'];
const GROWN = 2.5;

/* a tapped emoji grows where it is, plays once and settles back */
function Grown({ big, onDone }: { big: Big; onDone: () => void }) {
  const [back, setBack] = useState(false);
  const origin = { x: big.x - big.left, y: big.y - big.top };
  /* nudged only as far as it takes to stay on the phone */
  const left = big.x - origin.x * GROWN;
  const nudge = Math.max(0, 4 - left) - Math.max(0, left + big.size * GROWN - (WIDTH - 4));

  useEffect(() => {
    big.source.style.visibility = 'hidden';
    const timer = setTimeout(() => setBack(true), (timing.tap + timing.flip.loop) * 1000);
    return () => {
      clearTimeout(timer);
      big.source.style.visibility = '';
    };
  }, []);

  return (
    <>
      <motion.span
        className="chat-grown"
        style={{ left: big.left, top: big.top, width: big.size, height: big.size, originX: `${origin.x}px`, originY: `${origin.y}px` }}
        initial={{ scale: 1, x: 0 }}
        animate={{ scale: back ? 1 : GROWN, x: back ? 0 : nudge }}
        transition={{ duration: timing.tap, ease: 'easeInOut' }}
        onAnimationComplete={() => back && onDone()}
      >
        <motion.span animate={big.emoji === '😂' ? { rotate: [0, 3, -3, 3, -3, 3, -3, 0] } : undefined} transition={{ duration: 1.2, delay: timing.tap }}>
          <Emoji char={big.emoji} size={big.size} play={1} />
        </motion.span>
      </motion.span>

      <span className={`chat-burst ${sideClass(big.side)}`} style={{ left: big.x, top: big.y }}>
        {big.emoji === '🎉' &&
          Array.from({ length: 24 }, (_, i) => {
            const angle = (i / 24) * Math.PI * 2;
            const reach = 48 + (i % 3) * 24;
            const x = Math.cos(angle) * reach;
            const y = Math.sin(angle) * reach;
            return (
              <motion.i
                key={i}
                className="chat-confetti"
                style={{ background: PIECES[i % 4] }}
                initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                animate={{ x: [0, x, x * 1.2], y: [0, y, y + 96], rotate: (i % 2 ? 1 : -1) * 180, opacity: [1, 1, 0] }}
                transition={{ duration: timing.confetti, times: [0, 0.4, 1], ease: 'easeOut' }}
              />
            );
          })}
        {big.emoji === '👏' &&
          [0, 1, 2].map((i) => (
            <motion.span key={i} className="chat-ring" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 2, opacity: [0, 0.6, 0] }} transition={{ duration: 1.2, delay: i * 0.24, ease: 'easeOut' }} />
          ))}
      </span>
    </>
  );
}

export function Speech({ chat, screen: ref, collapsed, docked, ends, onOpen }: { chat: Chat; screen: RefObject<HTMLDivElement | null>; collapsed: boolean; docked: boolean; ends: Ends; onOpen: (id: number) => void }) {
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  useEffect(() => setScreen(ref.current), []);
  const a = chat.arrival;
  /* by the chat icon only his messages show; on the avatar an emoji is the flip's job */
  const bubble = a && (collapsed ? a.from === 'opp' && a.phase !== 'typing' : a.phase === 'typing' || !a.emoji);
  return (
    <>
      <div className={`chat-speeches${docked ? ' is-docked' : ''}`}>
        <AnimatePresence>
          {screen && a && bubble && <Bubble key={`${a.side}-${a.text}-${collapsed}`} arrival={a} screen={screen} collapsed={collapsed} docked={docked} ends={ends} onOpen={onOpen} />}
        </AnimatePresence>
      </div>
      <div className="chat-effects">{chat.big && !reduced && <Grown key={chat.big.n} big={chat.big} onDone={chat.endBig} />}</div>
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </>
  );
}
