import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import { Emoji } from './Emoji';
import type { Arrival, Big, Chat, Point } from './useChat';

const WIDTH = 393;
/* a bubble's tail tip sits this far off its anchor */
const GAP = 4;
/* with envelopes the bubble stands on one, on the ring */
const ON_ENVELOPE = 12;
/* bubble height, stroke included */
const TALL = 36;
/* the top bar ends about here */
const HANG_FROM = 96;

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
      {arrival.text}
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
      aria-label={typing ? 'Saksham is typing' : `${arrival.text}. Open in chat`}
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
          {arrival.emoji ? <Emoji char={arrival.text} size={24} play={1} /> : arrival.text}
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
  const envelope = arrival.style === 'envelope' && !collapsed && arrival.phase !== 'typing';
  const anchor = collapsed ? spots.icon : spots.avatar(arrival.over);
  const tip = { x: anchor.x, y: anchor.top - (envelope ? ON_ENVELOPE : GAP) };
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
  const unfolds = envelope && !reduced;
  const there = unfolds ? { scaleY: arrival.phase === 'fold' ? 0 : 1, opacity: 1 } : { x: 0, y: 0, scale: 1, opacity: 1 };

  return (
    <motion.div
      className={`chat-anchor ${sideClass(arrival.side)}`}
      style={{ left: tip.x, top: tip.y, originY: 0, originX: 0 }}
      initial={reduced ? { opacity: 0 } : unfolds ? { scaleY: 0, opacity: 1 } : { opacity: 0, scale: 0.4 }}
      animate={leaving && !envelope ? gone : there}
      exit={{ opacity: 0 }}
      transition={
        reduced
          ? { duration: 0.2 }
          : unfolds
            ? { duration: timing.envelope.unfold, ease: 'easeOut' }
            : leaving
              ? files
                ? { duration: timing.speak.leave, ease: 'easeIn' }
                : { duration: timing.speak.shrink }
              : timing.grow
      }
    >
      {node}
      <Pill arrival={arrival} peek={collapsed} shown={shown} shift={shift} onOpen={onOpen} />
      <Tail />
    </motion.div>
  );
}

/* drops down a line from under the top bar and swings to rest */
function Hang({ arrival, screen, onOpen }: Common) {
  const spots = useSpots(screen, arrival.phase);
  const anchor = spots.avatar(arrival.over);
  const rest = anchor.top - GAP;
  const length = Math.max(8, rest - TALL - HANG_FROM);
  const { shown, shift, node } = useFit(arrival, anchor.x, false);
  const up = arrival.phase === 'leave';
  const { line, fall, swing, up: rise } = timing.drop;
  const away = -(rest + TALL);
  return (
    <motion.div className={`chat-hang ${sideClass(arrival.side)}`} style={{ left: anchor.x, top: rest - TALL - length }} exit={{ opacity: 0 }}>
      <motion.div
        className="chat-pendulum"
        animate={{ rotate: up ? 0 : [0, 6, -4, 2.5, -1, 0] }}
        transition={{ duration: swing, delay: up ? 0 : line + fall, ease: 'easeInOut' }}
      >
        <motion.span
          className="chat-line"
          style={{ height: length }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: up ? 0 : 1 }}
          transition={{ duration: up ? rise : line }}
          aria-hidden
        />
        <motion.div
          className="chat-weight"
          style={{ top: length + TALL }}
          initial={{ y: away }}
          animate={{ y: up ? away : 0 }}
          transition={up ? { duration: rise, ease: 'easeIn' } : { duration: fall, delay: line, ease: [0.5, 0, 0.9, 0.6] }}
        >
          {node}
          <Pill arrival={arrival} peek={false} shown={shown} shift={shift} onOpen={onOpen} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* body and flap, so the flap can open */
function Letter({ open }: { open: boolean }) {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden>
      <rect x="1" y="1" width="26" height="18" rx="3" />
      <motion.path d="M2 2H26L14 12Z" initial={false} animate={{ scaleY: open ? -0.8 : 1 }} transition={{ duration: 0.2 }} style={{ originY: 0 }} />
    </svg>
  );
}

/* carries the message from one player to the other */
function Envelope({ arrival, screen, docked }: Common) {
  const spots = useSpots(screen, arrival.phase);
  const mine = arrival.side === 'You';
  /* where it lands, and where it waits if he has not opened the app */
  const to = spots.avatar(arrival.over);
  const land: Point = { x: to.x, y: to.top };
  const badge: Point = { x: to.x + 30, y: to.y + 30 };
  const home = spots.avatar(arrival.side);
  const start: Point = arrival.read ? badge : mine ? (docked && arrival.origin ? arrival.origin : spots.icon) : { x: home.x, y: home.y };
  const { fly, bounce, unfold } = timing.envelope;
  const peak = Math.max(56, Math.min(start.y, land.y) - 48);
  const tilt = land.x > start.x ? 16 : -16;
  const { phase } = arrival;
  const open = phase === 'speak' || phase === 'flip';

  let animate: Record<string, number | number[]> = { x: land.x, y: land.y, scale: 1, opacity: 1, rotate: 0 };
  let transition: object = { duration: unfold };
  if (phase === 'travel' && !arrival.read) {
    const whole = fly + bounce;
    const times = [0, fly / 2 / whole, fly / whole, (fly + bounce / 2) / whole, 1];
    animate = { x: [start.x, (start.x + land.x) / 2, land.x, land.x, land.x], y: [start.y, peak, land.y, land.y - 8, land.y], rotate: [0, tilt, 0, 0, 0], scale: 1, opacity: 1 };
    transition = { duration: whole, times, ease: 'linear' };
  } else if (phase === 'flip') animate = { ...animate, opacity: 0 };
  else if (phase === 'leave') {
    if (mine && !arrival.read) animate = { x: badge.x, y: badge.y, scale: 0.7, opacity: [1, 1, 0] };
    else if (mine || docked || arrival.emoji) animate = { ...animate, opacity: 0 };
    else animate = { x: spots.icon.x, y: [land.y, land.y - 24, spots.icon.y], scale: 0.6, opacity: [1, 1, 0] };
    transition = { duration: arrival.emoji ? timing.flip.turn : timing.speak.leave, ease: 'easeIn' };
  }

  return (
    <motion.span
      className={`chat-letter ${sideClass(arrival.side)}`}
      initial={{ x: start.x, y: start.y, scale: arrival.read ? 0.7 : 1, opacity: arrival.read ? 1 : 0 }}
      animate={animate}
      exit={{ opacity: 0 }}
      transition={transition}
    >
      <Letter open={open} />
    </motion.span>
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
  let envelope: ReactNode = null;
  if (screen && a) {
    const props = { arrival: a, screen, collapsed, docked, onOpen };
    const key = `${a.id}-${a.side}-${!!a.read}`;
    if (collapsed) {
      /* by the chat icon only his messages show, the same in every style */
      if (a.from === 'opp' && a.phase !== 'typing') message = <Bubble key={`${key}-peek`} {...props} />;
    } else if (a.phase === 'typing') message = <Bubble key={`${key}-dots`} {...props} />;
    else if (a.style === 'envelope' && !reduced) {
      envelope = <Envelope key={key} {...props} />;
      if (!a.emoji && (a.phase === 'speak' || a.phase === 'fold')) message = <Bubble key={key} {...props} />;
    } else if (!a.emoji) {
      /* crossfades only: an envelope message still shows over the receiver */
      if (a.phase !== 'travel' || !reduced) message = a.style === 'dropin' && !reduced ? <Hang key={key} {...props} /> : <Bubble key={key} {...props} />;
    }
  }
  return (
    <>
      <div className={`chat-speeches${docked ? ' is-docked' : ''}`}>
        <AnimatePresence>{message}</AnimatePresence>
        <AnimatePresence>{envelope}</AnimatePresence>
      </div>
      <div className="chat-effects">{chat.big && !reduced && <Grown key={chat.big.n} big={chat.big} onDone={chat.endBig} />}</div>
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </>
  );
}
