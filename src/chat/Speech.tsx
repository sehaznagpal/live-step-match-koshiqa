import { Words } from './Words';
import { plain } from './data';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import { Emoji } from './Emoji';
import { Envelope, Island } from './Delivery';
import type { Arrival, Big, Chat } from './useChat';

const WIDTH = 393;
/* a bubble's tail tip sits this far off its anchor */
const GAP = 4;

type Spots = { avatar: (side: Side) => { x: number; top: number; y: number }; icon: { x: number; top: number; y: number } };
type Common = { arrival: Arrival; screen: HTMLElement; collapsed: boolean; docked: boolean; onOpen: (id: number) => void };

function measure(screen: HTMLElement): Spots {
  const box = screen.getBoundingClientRect();
  const k = box.width / WIDTH;
  const at = (selector: string) => {
    const r = screen.querySelector(selector)!.getBoundingClientRect();
    return { x: (r.left - box.left + r.width / 2) / k, top: (r.top - box.top) / k, y: (r.top - box.top + r.height / 2) / k };
  };
  return { avatar: (side) => at(`.hero .player.${sideClass(side)} .hero-avatar`), icon: at('.chat-button') };
}

/* measured again as each phase starts and while the page scrolls, so things stay attached */
function useSpots(screen: HTMLElement, phase: string) {
  const [spots, setSpots] = useState(() => measure(screen));
  useEffect(() => {
    const update = () => setSpots(measure(screen));
    update();
    const scroller = screen.querySelector('.scroller')!;
    scroller.addEventListener('scroll', update);
    return () => scroller.removeEventListener('scroll', update);
  }, [phase]);
  return spots;
}

/* the text's width, measured off screen, and how far to nudge so it stays on the phone */
function useFit(arrival: Arrival, x: number, peek: boolean) {
  const [width, setWidth] = useState(0);
  const sizer = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => setWidth(sizer.current!.offsetWidth), [arrival.text, peek]);
  const shown = arrival.phase === 'typing' ? 52 : width;
  const shift = Math.min(Math.max(x - shown / 2, 8), WIDTH - 8 - shown) - (x - shown / 2);
  const node = (
    <span className="chat-sizer" ref={sizer} aria-hidden>
      {peek && <i />}
      <Words text={arrival.text} />
    </span>
  );
  return { shown, shift, node };
}

function Pill({ arrival, peek, shown, shift, onOpen }: { arrival: Arrival; peek: boolean; shown: number; shift: number; onOpen: (id: number) => void }) {
  const reduced = useReducedMotion();
  const typing = arrival.phase === 'typing';
  return (
    <motion.button
      type="button"
      className="chat-speech"
      aria-label={typing ? 'Saksham is typing' : `${plain(arrival.text)}. Open in chat`}
      disabled={typing || arrival.phase === 'leave'}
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
          {peek && <img src={`/assets/avatar-${arrival.side === 'You' ? 'you' : 'opp'}.jpg`} width={20} height={20} alt="" />}
          {arrival.emoji ? <Emoji char={arrival.text} size={24} play={1} /> : <Words text={arrival.text} />}
        </motion.span>
      )}
    </motion.button>
  );
}

function Tail() {
  return (
    <svg className="chat-tail" width="16" height="12" viewBox="0 0 16 12" aria-hidden>
      <path className="fill" d="M0 0H16L8 9Z" />
      <path className="edge" d="M1 2L8 10L15 2" />
    </svg>
  );
}

/* grows from the tail tip; also the dots, the peek by the chat icon and the reduced-motion crossfade */
function Bubble({ arrival, screen, collapsed, docked, onOpen }: Common) {
  const reduced = useReducedMotion();
  const spots = useSpots(screen, arrival.phase);
  const anchor = collapsed ? spots.icon : spots.avatar(arrival.over);
  const tip = { x: anchor.x, y: anchor.top - GAP };
  const { shown, shift, node } = useFit(arrival, tip.x, collapsed);
  const leaving = arrival.phase === 'leave';
  /* his words are filed into chat unless the thread is already showing them */
  const files = arrival.from === 'opp' && !docked;
  const { icon } = spots;
  const gone = reduced
    ? { opacity: 0 }
    : files
      ? { x: icon.x - tip.x, y: [0, -24, icon.y - tip.y], scale: 0.2, opacity: [1, 1, 0] }
      : { y: 16, scale: 0, opacity: 0 };
  const there = { x: 0, y: 0, scale: 1, opacity: 1 };

  return (
    <motion.div
      className={`chat-anchor ${sideClass(arrival.side)}`}
      style={{ left: tip.x, top: tip.y, originY: 0, originX: 0 }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
      animate={leaving ? gone : there}
      exit={{ opacity: 0 }}
      transition={
        reduced ? { duration: 0.2 } : leaving ? (files ? { duration: timing.speak.leave, ease: 'easeIn' } : { duration: timing.speak.shrink }) : timing.grow
      }
    >
      {node}
      <Pill arrival={arrival} peek={collapsed} shown={shown} shift={shift} onOpen={onOpen} />
      <Tail />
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

export function Speech({ chat, screen: ref, collapsed, docked, onOpen }: { chat: Chat; screen: RefObject<HTMLDivElement | null>; collapsed: boolean; docked: boolean; onOpen: (id: number) => void }) {
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  useEffect(() => setScreen(ref.current), []);
  const a = chat.arrival;
  let message: ReactNode = null;
  let delivery: ReactNode = null;
  if (screen && a) {
    const props = { arrival: a, screen, collapsed, docked, onOpen };
    const key = `${a.id}-${a.side}-${!!a.read}`;
    if (collapsed) {
      /* by the chat icon only his messages show, the same in every style */
      if (a.from === 'opp' && a.phase !== 'typing') message = <Bubble key={`${key}-peek`} {...props} />;
    } else if (a.phase === 'typing') message = <Bubble key={`${key}-dots`} {...props} />;
    else if (a.style === 'envelope') delivery = <Envelope key={key} {...props} />;
    /* opening what I sent only turns his badge into the tick */
    else if (a.style === 'dropin') delivery = a.read ? null : <Island key={key} {...props} />;
    else if (!a.emoji) message = <Bubble key={key} {...props} />;
  }
  return (
    <>
      <div className={`chat-speeches${docked ? ' is-docked' : ''}`}>
        <AnimatePresence>{message}</AnimatePresence>
        <AnimatePresence>{delivery}</AnimatePresence>
      </div>
      <div className="chat-effects">{chat.big && !reduced && <Grown key={chat.big.n} big={chat.big} onDone={chat.endBig} />}</div>
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </>
  );
}
