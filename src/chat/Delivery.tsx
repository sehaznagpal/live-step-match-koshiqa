/* the two styles that deliver a message: an envelope that docks on the receiver's ring, and a pill from the island */
import { Words } from './Words';
import { plain } from './data';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import { Emoji } from './Emoji';
import { SLOT, slotX } from './slot';
import type { Arrival, Point } from './useChat';

const WIDTH = 393;
export type Common = { arrival: Arrival; screen: HTMLElement; docked: boolean; onOpen: (id: number) => void };

function place(screen: HTMLElement) {
  const box = screen.getBoundingClientRect();
  const k = box.width / WIDTH;
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { left: (r.left - box.left) / k, top: (r.top - box.top) / k, width: r.width / k, height: r.height / k };
  };
  const at = (selector: string) => rect(screen.querySelector(selector)!);
  const avatar = (side: Side) => at(`.hero .player.${sideClass(side)} .hero-avatar`);
  const icon = at('.chat-button');
  return {
    avatar,
    slot: (side: Side): Point => {
      const a = avatar(side);
      return { x: a.left + a.width * slotX(side), y: a.top + a.height * SLOT };
    },
    icon: { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2 },
    island: at('.top-bar').top + at('.top-bar').height + 4,
    /* what a message may never sit on */
    taken: [...screen.querySelectorAll('.hero .player .score, .hero .lead-circle')].map(rect),
  };
}

/* the text's width, measured off screen; the whole message on the 4px grid */
function useWidth(arrival: Arrival) {
  const [width, setWidth] = useState(96);
  const sizer = useRef<HTMLSpanElement>(null);
  /* 8 before the avatar, the avatar, 8, the text, 12, and the stroke */
  useLayoutEffect(() => setWidth(Math.ceil((sizer.current!.offsetWidth + 52) / 4) * 4), [arrival.text]);
  const node = (
    <span className="chat-measure" ref={sizer} aria-hidden>
      {arrival.emoji ? <i /> : <Words text={arrival.text} />}
    </span>
  );
  return { width, node };
}

/* a run of steps, each starting when the last one ends */
function useSteps(active: boolean, times: number[]) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    let at = 0;
    const timers = times.map((t, i) => setTimeout(() => setStep(i + 1), (at += t) * 1000));
    return () => timers.forEach(clearTimeout);
  }, [active]);
  return step;
}

const eased = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;

/* points along one cubic curve, already eased, to be played linearly */
function curve(a: Point, b: Point, c: Point, d: Point, ease: (t: number) => number) {
  const points = Array.from({ length: 25 }, (_, i) => {
    const t = ease(i / 24);
    const u = 1 - t;
    const mix = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    return { x: mix('x'), y: mix('y') };
  });
  return { x: points.map((p) => p.x), y: points.map((p) => p.y) };
}

const arc = (from: Point, to: Point, lift: number) => {
  const top = Math.max(56, Math.min(from.y, to.y) - lift);
  return curve(from, { x: from.x + (to.x - from.x) / 4, y: top }, { x: from.x + ((to.x - from.x) * 3) / 4, y: top }, to, eased);
};

export const Flap = ({ open }: { open: boolean }) => (
  <motion.svg className="chat-flap" viewBox="0 0 28 12" preserveAspectRatio="none" initial={false} animate={{ rotateX: open ? 180 : 0 }} transition={{ duration: timing.envelope.flap }} aria-hidden>
    <path d="M1 1L14 11L27 1Z" />
  </motion.svg>
);

const Face = ({ side }: { side: Side }) => <img src={`/assets/avatar-${side === 'You' ? 'you' : 'opp'}.jpg`} width={20} height={20} alt="" />;

export function Envelope({ arrival, screen, docked, onOpen }: Common) {
  const reduced = !!useReducedMotion();
  const { fly, settle, grow, flap, card, arc: toChat, cross } = timing.envelope;
  const [spots] = useState(() => place(screen));
  const { width, node } = useWidth(arrival);
  const mine = arrival.side === 'You';
  const { phase } = arrival;
  const slot = spots.slot(arrival.over);
  const home = spots.avatar(arrival.side);
  const start = arrival.read ? slot : mine ? (docked && arrival.origin ? arrival.origin : spots.icon) : { x: home.left + home.width / 2, y: home.top + home.height / 2 };

  const opening = phase === 'speak' || phase === 'flip';
  const step = useSteps(opening, [grow, flap]);
  /* 0 closed, 1 grown, 2 flap up, 3 the card */
  const stage = !opening ? 0 : reduced ? 3 : step + 1;
  const isCard = stage === 3 && !arrival.emoji;

  /* centred on the badge, growing toward the middle of the hero, clear of scores and the pill */
  const from = arrival.over === 'You' ? -16 : 16 - width;
  const left = slot.x + from;
  const y = spots.taken.reduce((at, o) => (o.left < left + width && o.left + o.width > left && o.top < at + 16 && o.top + o.height > at - 16 ? o.top - 20 : at), slot.y);

  const rest = 5 / 7;
  let animate: Record<string, number | number[]> = { x: slot.x, y: slot.y, scale: isCard ? 1 : stage ? 8 / 7 : rest, rotate: 0, opacity: reduced && arrival.emoji ? 0 : 1 };
  let transition: object = reduced ? { duration: cross } : timing.grow;
  if (phase === 'travel') {
    const path = arc(start, slot, 96);
    const lean = slot.x > start.x ? 1 : -1;
    const n = path.x.length;
    const total = fly + settle;
    animate = {
      x: [...path.x, slot.x, slot.x],
      y: [...path.y, slot.y, slot.y],
      scale: [...path.x.map((_, i) => 1 - (1 - rest) * eased(i / (n - 1))), rest * 1.06, rest],
      rotate: [...path.x.map((_, i) => lean * 12 * Math.sin((Math.PI * i) / (n - 1))), 0, 0],
      opacity: 1,
    };
    const times = [...path.x.map((_, i) => ((i / (n - 1)) * fly) / total), (fly + 0.01) / total, 1];
    transition = { duration: total, times, ease: 'linear' };
  } else if (phase === 'leave') {
    /* mine turns into the badge already there; incoming rests where it is if the thread shows it */
    if (mine || docked || reduced) {
      animate = { ...animate, opacity: 0 };
      transition = { duration: mine && arrival.away && !arrival.read ? 0.01 : cross };
    } else {
      const path = arc(slot, spots.icon, 24);
      animate = { x: path.x, y: path.y, scale: 0.5, opacity: [1, 1, 0] };
      transition = { duration: toChat, ease: 'linear' };
    }
  }

  return (
    <>
      {phase !== 'travel' && !arrival.read && !reduced && (
        <motion.span
          className={`chat-ripple ${sideClass(arrival.side)}`}
          style={{ left: slot.x, top: slot.y }}
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      )}
      {node}
      <motion.div
        className={`chat-letter ${sideClass(arrival.side)}`}
        initial={reduced ? { x: slot.x, y: slot.y, opacity: 0 } : { x: start.x, y: start.y, scale: arrival.read ? rest : 1, opacity: arrival.read ? 1 : 0 }}
        animate={animate}
        exit={{ opacity: 0 }}
        transition={transition}
      >
        <motion.button
          type="button"
          className="chat-letter-body"
          aria-label={`${plain(arrival.text)}. Open in chat`}
          disabled={!isCard}
          initial={reduced && !arrival.emoji ? { width, height: 32, borderRadius: 16, left: from, top: y - slot.y - 16 } : false}
          animate={isCard ? { width, height: 32, borderRadius: 16, left: from, top: y - slot.y - 16 } : { width: 28, height: 20, borderRadius: 4, left: -14, top: -10 }}
          transition={reduced ? { duration: 0 } : { ...timing.grow, duration: card }}
          onClick={() => onOpen(arrival.id)}
        >
          {!isCard && <Flap open={stage >= 2} />}
          {isCard && (
            <motion.span className="chat-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : timing.textIn }}>
              <Face side={arrival.side} />
              <Words text={arrival.text} />
            </motion.span>
          )}
        </motion.button>
      </motion.div>
    </>
  );
}

export function Island({ arrival, screen, docked, onOpen }: Common) {
  const reduced = !!useReducedMotion();
  const { appear, widen, glide, squash, chat: toChat, lift } = timing.drop;
  const [spots] = useState(() => place(screen));
  const { width, node } = useWidth(arrival);
  const mine = arrival.side === 'You';
  const { phase } = arrival;
  /* 0 the small island, 1 widening, 2 gliding, 3 landing */
  const step = useSteps(!reduced, [appear, widen, glide]);
  const at = reduced ? 3 : step;

  const wide = width;
  const island = { x: WIDTH / 2, y: spots.island + 16 };
  const avatar = spots.avatar(arrival.over);
  const land = {
    x: Math.min(Math.max(avatar.left + avatar.width / 2, 8 + wide / 2), WIDTH - 8 - wide / 2),
    y: Math.max(island.y, avatar.top - 20),
  };
  const near = 'var(--surface-inverse)';
  const fill = 'var(--side-strong)';

  let animate: Record<string, string | number | number[] | string[]>;
  let transition: object = timing.grow;
  if (at === 0) {
    animate = { x: island.x, y: island.y, width: 36, height: 12, backgroundColor: near, scale: 1, opacity: 1 };
    transition = { duration: appear };
  } else if (at === 1) {
    animate = { x: island.x, y: island.y, width: wide, height: 32, backgroundColor: fill, scale: 1, opacity: 1 };
    transition = { ...timing.grow, duration: widen };
  } else {
    animate = { x: land.x, y: land.y, width: wide, height: 32, backgroundColor: fill, scale: 1, opacity: 1 };
    if (at === 2) {
      const dx = land.x - island.x;
      const dy = land.y - island.y;
      const path = curve(island, { x: island.x + dx * 0.9, y: island.y + dy * 0.2 }, { x: land.x, y: island.y + dy * 0.6 }, land, out);
      animate = { ...animate, x: path.x, y: path.y };
      transition = { duration: glide, ease: 'linear' };
    } else if (!reduced) {
      animate = { ...animate, scaleY: [1, 0.94, 1] };
      transition = { duration: squash };
    }
  }
  if (phase === 'flip') {
    animate = { ...animate, opacity: 0 };
    transition = { duration: 0.2 };
  } else if (phase === 'leave') {
    if (arrival.emoji && !arrival.away) animate = { ...animate, opacity: 0 };
    else if (reduced || (!mine && docked)) animate = { ...animate, opacity: 0 };
    else if (!mine) animate = { x: spots.icon.x, y: spots.icon.y, width: wide, height: 32, scale: 0.2, opacity: [1, 1, 0] };
    else if (arrival.away) {
      const slot = spots.slot(arrival.over);
      animate = { x: slot.x, y: slot.y, width: 20, height: 16, scale: 1, opacity: [1, 1, 0] };
    } else animate = { x: island.x, y: island.y, width: 36, height: 12, scale: 1, opacity: [1, 1, 0] };
    transition = { duration: reduced || docked ? 0.2 : mine ? lift : toChat, ease: 'easeIn' };
  }
  const small = at === 0 || (phase === 'leave' && mine && !reduced);

  return (
    <>
      {node}
      <motion.button
        type="button"
        className={`chat-island ${sideClass(arrival.side)}`}
        aria-label={`${plain(arrival.text)}. Open in chat`}
        disabled={phase !== 'speak'}
        initial={reduced ? { ...animate, opacity: 0 } : { x: island.x, y: island.y, width: 36, height: 12, backgroundColor: near, scale: 0.6, opacity: 0 }}
        animate={animate}
        exit={{ opacity: 0 }}
        transition={reduced ? { duration: 0.2 } : transition}
        /* framer centres nothing, so the pill is pulled back by half itself */
        transformTemplate={(_, generated) => `${generated} translate(-50%, -50%)`}
        onClick={() => onOpen(arrival.id)}
      >
        {!small && (
          <motion.span className="chat-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : timing.textIn }}>
            <Face side={arrival.side} />
            {arrival.emoji ? <Emoji char={arrival.text} size={24} play={1} /> : <Words text={arrival.text} />}
          </motion.span>
        )}
      </motion.button>
    </>
  );
}
