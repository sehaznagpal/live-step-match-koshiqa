import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { takeover } from '../motion';
import { ShoeIcon, type ShoeFlame } from '../components/atoms';
import { Match, MATCH_HEAD, ShoeVariantContext, type ShoeVariants } from '../components/variants';

const { release, total, fade, shake, line, readyFor, back, land, catching, smooth } = takeover;

const CX = 196.5;
const CY = 320;

const NAV = { x: 197, y: 768 };
const atNav = { x: NAV.x - CX, y: NAV.y - CY, scale: 58 / 140 };

const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;
const fire = (i: number) => `var(--fire-${['core', 'mid', 'tip'][i % 3]})`;
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

function EmbersIn({ to, until }: { to: { x: number; y: number }; until: number }) {
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const angle = ((i + scatter(i, 0.618)) / 30) * Math.PI * 2;
        const x = clamp(to.x + Math.cos(angle) * 320, 393) - to.x;
        const y = clamp(to.y + Math.sin(angle) * 520, 852) - to.y;
        const delay = scatter(i, 0.414) * takeover.embers.spread;
        return (
          <motion.circle
            key={i}
            cx={to.x}
            cy={to.y}
            r={2.5 + scatter(i, 0.733) * 3}
            fill={fire(i)}
            initial={{ x, y, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0] }}
            transition={{ duration: until - delay, delay, ease: smooth, opacity: { duration: until - delay, delay, times: takeover.embers.opacityTimes } }}
          />
        );
      })}
    </>
  );
}

function Burst({ angle, reach = 190, fall = 0 }: { angle: (i: number) => number; reach?: number; fall?: number }) {
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const a = angle(i);
        const far = reach * (0.6 + scatter(i, 0.577) * 0.6);
        return (
          <motion.circle
            key={i}
            cx={CX}
            cy={CY}
            r={2 + scatter(i, 0.271) * 3}
            fill={fire(i)}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: Math.cos(a) * far, y: Math.sin(a) * far + fall, opacity: [0, 1, 0] }}
            transition={{ duration: takeover.burst.duration, delay: release, ease: takeover.burst.ease }}
          />
        );
      })}
    </>
  );
}

function Sparks({ degrees }: { degrees: (i: number) => number }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`translate(${CX} ${CY}) rotate(${degrees(i)})`}>
          <motion.rect
            y="-1.5"
            width={10 + scatter(i, 0.733) * 14}
            height="3"
            rx="1.5"
            fill={fire(i)}
            initial={{ x: 70, opacity: 0 }}
            animate={{ x: 150 + scatter(i, 0.618) * 70, opacity: [0, 1, 0] }}
            transition={{ duration: takeover.sparks.duration, delay: release, ease: takeover.sparks.ease }}
          />
        </g>
      ))}
    </>
  );
}

function Shockwave({ stroke }: { stroke: string }) {
  return (
    <motion.circle
      cx={CX}
      cy={CY}
      fill="none"
      stroke={stroke}
      strokeWidth="6"
      initial={{ r: 60, opacity: 0 }}
      animate={{ r: 420, opacity: [0, 1, 0] }}
      transition={{ duration: takeover.shockwave.duration, delay: release, ease: takeover.shockwave.ease, opacity: { duration: takeover.shockwave.duration, delay: release, times: takeover.shockwave.opacityTimes } }}
    />
  );
}

function Surge() {
  const ring = useId();
  return (
    <>
      <defs>
        <linearGradient id={ring} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--fire-core)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--fire-mid)' }} />
          <stop offset="1" style={{ stopColor: 'var(--fire-tip)' }} />
        </linearGradient>
      </defs>
      <EmbersIn to={{ x: CX, y: CY }} until={release} />
      <Shockwave stroke={`url(#${ring})`} />
      <Burst angle={(i) => (i / 26) * Math.PI * 2} />
    </>
  );
}

function Charge() {
  const at = { cx: CX, cy: CY, r: 92, until: release };
  return (
    <>
      <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: takeover.chargeFade.duration, delay: at.until }}>
        <circle cx={at.cx} cy={at.cy} r={at.r} fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="8" />
        <motion.circle
          cx={at.cx}
          cy={at.cy}
          r={at.r}
          fill="none"
          stroke="var(--you)"
          strokeWidth="8"
          strokeLinecap="round"
          transform={`rotate(-90 ${at.cx} ${at.cy})`}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: at.until, ease: smooth }}
        />
      </motion.g>
      <Shockwave stroke="#fff" />
      <Sparks degrees={(i) => i * 22.5 + scatter(i, 0.414) * 12} />
    </>
  );
}

function Slam() {
  const ground = { cx: CX, cy: CY + 62, fill: 'none', stroke: '#fff' };

  const side = (i: number) => (i % 2) * 180 + (scatter(i, 0.618) - 0.5) * 70;
  return (
    <>
      <motion.ellipse
        {...ground}
        strokeWidth="2"
        initial={{ rx: 150, ry: 34, opacity: 0 }}
        animate={{ rx: 50, ry: 11, opacity: [0, 0.5, 0] }}
        transition={{ duration: release, ease: smooth }}
      />
      <motion.ellipse
        {...ground}
        strokeWidth="4"
        initial={{ rx: 50, ry: 11, opacity: 0 }}
        animate={{ rx: 230, ry: 52, opacity: [0, 0.9, 0] }}
        transition={{ duration: takeover.slamRing.duration, delay: release, ease: takeover.slamRing.ease, opacity: { duration: takeover.slamRing.duration, delay: release, times: takeover.slamRing.opacityTimes } }}
      />
      <Burst angle={(i) => (side(i) * Math.PI) / 180} reach={170} fall={40} />
      <Sparks degrees={side} />
    </>
  );
}

const TOUCH = { x: CX + 22, y: CY + 18 };

function Catch() {
  return <Burst angle={(i) => (i / 26) * Math.PI * 2} reach={110} />;
}

function LitMatch({ from }: { from: { x: number; y: number } }) {
  const all = release + takeover.match.tail;

  const at = (point: { x: number; y: number }) => ({ x: point.x - MATCH_HEAD.x, y: point.y - MATCH_HEAD.y });
  const start = { x: from.x - 24, y: from.y - 24 };
  const touch = at(TOUCH);
  return (
    <motion.div
      className="takeover-match"
      initial={{ ...start, opacity: 1, rotate: 0 }}
      animate={{
        x: [start.x, touch.x, touch.x, touch.x + 30],
        y: [start.y, touch.y, touch.y, touch.y + 16],
        rotate: [0, 28, 20, 8],
        opacity: [1, 1, 1, 0],
      }}
      transition={{ duration: all, times: [0, release / all, (release + takeover.match.letGo) / all, 1], ease: takeover.match.ease }}
      style={{ originX: MATCH_HEAD.x / 48, originY: MATCH_HEAD.y / 48 }}
    >
      <Match lit />
    </motion.div>
  );
}

function findMatch() {
  const knob = document.querySelector<HTMLElement>('.phone [data-match-origin]');
  const screen = knob?.closest('.screen');
  if (!knob || !screen) return null;
  const box = knob.getBoundingClientRect();
  const board = screen.getBoundingClientRect();
  const k = board.width / 393;
  return { knob, x: (box.left + box.width / 2 - board.left) / k, y: (box.top + box.height / 2 - board.top) / k };
}

const effects = { surge: Surge, charge: Charge, slam: Slam, matchstick: Catch };

const arrivals: Record<ShoeVariants['takeover'], object> = {
  surge: {
    initial: { scale: 2.2, opacity: 0 },
    animate: { scale: [2.2, 0.9, 1.07, 1], opacity: 1 },
    transition: {
      duration: takeover.arrive.surge.duration,
      delay: release - takeover.arrive.surge.lead,
      times: takeover.arrive.surge.times,
      ease: takeover.arrive.surge.ease,
      opacity: { duration: takeover.arrive.surge.opacity, delay: release - takeover.arrive.surge.lead },
    },
  },
  charge: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: [0.85, 0.92, 1.16, 1], opacity: 1 },
    transition: {
      duration: release + takeover.arrive.charge.tail,
      times: takeover.arrive.charge.times,
      ease: takeover.arrive.charge.ease,
      opacity: { duration: takeover.arrive.charge.opacity },
    },
  },
  matchstick: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: takeover.arrive.matchstick,
  },
  slam: {
    initial: { y: -460, opacity: 1 },
    animate: { y: [-460, 0, -12, 0] },
    transition: {
      duration: takeover.arrive.slam.duration,
      delay: release - takeover.arrive.slam.lead,
      times: takeover.arrive.slam.times,
      ease: takeover.arrive.slam.ease,
    },
  },
};

function findOrigin() {
  const marked = document.querySelector<HTMLElement>('.phone [data-shoe-origin]');
  const shoe = marked?.querySelector('.shoe-icon');
  const screen = marked?.closest('.screen');
  if (!marked || !shoe || !screen) return null;
  const box = shoe.getBoundingClientRect();
  const board = screen.getBoundingClientRect();

  const k = board.width / 393;
  return {
    marked,
    x: (box.left + box.width / 2 - board.left) / k - CX,
    y: (box.top + box.height / 2 - board.top) / k - CY,
    scale: box.width / k / 140,
  };
}

function fromSheet(variant: ShoeVariants['takeover'], origin: { x: number; y: number; scale: number }) {
  const slam = variant === 'slam';

  const { slamLead, settle } = takeover.travel;
  const moments = slam ? [0, release - slamLead, release, back, land, total] : [0, release, release + settle, back, land, total];
  const rise = slam ? [-64, 0] : [0, 0];
  return {
    initial: { x: origin.x, y: origin.y, scale: origin.scale, opacity: 1, rotate: 0 },
    animate: {
      x: [origin.x, 0, 0, 0, atNav.x, atNav.x],
      y: [origin.y, ...rise, 0, atNav.y, atNav.y],
      scale: [origin.scale, ...(slam ? [1.25, 1] : [1.18, 1]), 1, atNav.scale, atNav.scale],
      rotate: slam ? [0, 360, 360, 360, 360, 360] : 0,
    },
    transition: { duration: total, times: moments.map((t) => t / total), ease: takeover.travel.ease },
  };
}

function Shine() {
  const mask = useId();
  const light = useId();
  return (
    <svg className="takeover-shine" viewBox="0 0 145 145" aria-hidden>
      <defs>
        <mask id={mask} style={{ maskType: 'alpha' }}>
          <use href="/assets/shoe.svg#base" width="145" height="145" />
        </mask>
        <linearGradient id={light}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask={`url(#${mask})`}>
        <motion.rect
          y="-20"
          width="50"
          height="185"
          fill={`url(#${light})`}
          initial={{ x: -90 }}
          animate={{ x: 190 }}
          transition={{ duration: takeover.shine.duration, delay: release + takeover.shine.after, ease: takeover.shine.ease }}
        />
      </g>
    </svg>
  );
}

export function Takeover({ time, onCovered, onDone }: { time: string; onCovered: () => void; onDone: () => void }) {
  const choices = useContext(ShoeVariantContext);
  const variant = choices?.takeover ?? 'surge';
  const reduced = useReducedMotion();
  const Effect = effects[variant];
  const [origin] = useState(() => (choices?.from === 'sheet' && !reduced ? findOrigin() : null));
  const matched = variant === 'matchstick' && !reduced;
  const [match] = useState(() => (matched ? findMatch() : null));

  useLayoutEffect(() => {
    if (origin) origin.marked.style.visibility = 'hidden';
    if (match) match.knob.style.visibility = 'hidden';
  }, []);

  const morph = !matched && origin !== null && choices?.ready !== 'full';

  const [flame, setFlame] = useState<ShoeFlame>(matched ? 'off' : morph ? 'ready' : 'live');
  const root = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };

  const skip = () => {
    callbacks.current.onCovered();
    callbacks.current.onDone();
  };

  useEffect(() => {
    const ms = (s: number) => s * 1000;
    const timers = [
      ...(morph ? [setTimeout(() => setFlame('igniting'), ms(readyFor))] : []),

      setTimeout(() => {
        callbacks.current.onCovered();
        setFlame(matched ? 'igniting' : 'live');
        if (reduced) return;
        root.current?.parentElement?.animate(
          ['0px, 0px', '2px, -1px', '-2px, 1px', '1px, 1px', '-1px, 0px', '0px, 0px'].map((at) => ({ transform: `translate(${at})` })),
          { duration: ms(shake) },
        );
      }, ms(release)),
      ...(matched ? [setTimeout(() => setFlame('live'), ms(release + catching))] : []),
      setTimeout(() => callbacks.current.onDone(), ms(total)),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      ref={root}
      className="takeover"
      role="status"
      onClick={skip}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: fade, delay: total - fade, ease: takeover.fadeOut.ease }}
    >
      <motion.div className="takeover-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={takeover.backdrop} />
      {!reduced && (
        <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
          <Effect />
        </svg>
      )}
      <motion.div className="takeover-shoe" {...(reduced ? {} : origin ? fromSheet(variant, origin) : arrivals[variant])}>
        <ShoeIcon size={140} flame={flame} grow={matched ? catching : release - readyFor} />
        {variant === 'surge' && !reduced && <Shine />}
      </motion.div>
      {match && <LitMatch from={match} />}
      {variant === 'charge' && !reduced && (
        <motion.div
          className="takeover-flash"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0] }}
          transition={{ duration: takeover.flash.duration, delay: release - takeover.flash.lead, times: takeover.flash.times, ease: takeover.flash.ease }}
        />
      )}
      <motion.p
        className="takeover-line"
        initial={{ opacity: 0, y: reduced ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={line}
      >
        2× Shoe on · {time}
      </motion.p>
    </motion.div>
  );
}
