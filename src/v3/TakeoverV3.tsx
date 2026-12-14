// v3's activation takeover: charge (gather inward), release (flash, shockwave, a
// short shake), settle, then fade back to the screen. One piece per variant.
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { takeoverV3 } from '../motion';
import { ShoeIcon, type ShoeFlame } from '../components/atoms';
import { ShoeVariantContext, type ShoeVariants } from '../components/variants';

const { release, total, fade, shake, line } = takeoverV3;
/** Starts and ends gently. */
const smooth = [0.4, 0, 0.2, 1] as const;
/** The shoe's centre on the 393 × 852 board. */
const CX = 196.5;
const CY = 320;
/** The nav Shoe button, and the shoe's size inside it. */
const NAV = { x: 197, y: 768 };
const atNav = { y: NAV.y - CY, scale: 58 / 140 };
/** When the shoe leaves the button, then heads back and lands in it. */
const lifts = { surge: 0.4, charge: 0.55, slam: 0.3 };
/** How long the nav shoe stays ready before its flame starts to grow. */
const readyFor = 0.35;
const back = 2.65;
const land = 3.2;

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;
const fire = (i: number) => `var(--fire-${['core', 'mid', 'tip'][i % 3]})`;
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

/** Embers drifting in from the edges, into a point. */
function EmbersIn({ to, until }: { to: { x: number; y: number }; until: number }) {
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const angle = ((i + scatter(i, 0.618)) / 30) * Math.PI * 2;
        const x = clamp(to.x + Math.cos(angle) * 320, 393) - to.x;
        const y = clamp(to.y + Math.sin(angle) * 520, 852) - to.y;
        const delay = scatter(i, 0.414) * 0.16;
        return (
          <motion.circle
            key={i}
            cx={to.x}
            cy={to.y}
            r={2.5 + scatter(i, 0.733) * 3}
            fill={fire(i)}
            initial={{ x, y, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0] }}
            transition={{ duration: until - delay, delay, ease: smooth, opacity: { duration: until - delay, delay, times: [0, 0.25, 0.9, 1] } }}
          />
        );
      })}
    </>
  );
}

/** Embers thrown outward. `angle` picks each one's direction, in radians. */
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
            transition={{ duration: 1.2, delay: release, ease: 'easeOut' }}
          />
        );
      })}
    </>
  );
}

/** Short streaks flying out along their direction, in degrees. */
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
            transition={{ duration: 0.95, delay: release, ease: 'easeOut' }}
          />
        </g>
      ))}
    </>
  );
}

/** One ring out from the centre at the release. */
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
      transition={{ duration: 1.1, delay: release, ease: 'easeOut', opacity: { duration: 1.1, delay: release, times: [0, 0.08, 1] } }}
    />
  );
}

function Surge({ nav }: { nav: boolean }) {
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
      <EmbersIn to={nav ? NAV : { x: CX, y: CY }} until={nav ? lifts.surge : release} />
      <Shockwave stroke={`url(#${ring})`} />
      <Burst angle={(i) => (i / 26) * Math.PI * 2} />
    </>
  );
}

/** A ring round the shoe that fills like a charge meter, then lets go. */
function Charge({ nav }: { nav: boolean }) {
  // Round the shoe, or round the button it is still in.
  const at = nav ? { cx: NAV.x, cy: NAV.y, r: 46, until: lifts.charge } : { cx: CX, cy: CY, r: 92, until: release };
  return (
    <>
      <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.3, delay: at.until }}>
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

/** A ring on the ground gathers as the shoe drops, then spreads where it lands. */
function Slam() {
  const ground = { cx: CX, cy: CY + 62, fill: 'none', stroke: '#fff' };
  // Out of the two sides: every other one to the left, spread 35° either way.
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
        transition={{ duration: 1, delay: release, ease: 'easeOut', opacity: { duration: 1, delay: release, times: [0, 0.08, 1] } }}
      />
      <Burst angle={(i) => (side(i) * Math.PI) / 180} reach={170} fall={40} />
      <Sparks degrees={side} />
    </>
  );
}

const effects = { surge: Surge, charge: Charge, slam: Slam };

/** How the shoe gets to the centre; each lands at the release. */
const arrivals: Record<ShoeVariants['takeover'], object> = {
  surge: {
    initial: { scale: 2.2, opacity: 0 },
    animate: { scale: [2.2, 0.9, 1.07, 1], opacity: 1 },
    transition: {
      duration: 0.65,
      delay: release - 0.3,
      times: [0, 0.46, 0.72, 1],
      ease: 'easeInOut',
      opacity: { duration: 0.2, delay: release - 0.3 },
    },
  },
  charge: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: [0.85, 0.92, 1.16, 1], opacity: 1 },
    transition: { duration: release + 0.4, times: [0, 0.67, 0.84, 1], ease: 'easeInOut', opacity: { duration: 0.3 } },
  },
  slam: {
    initial: { y: -460, opacity: 1 },
    animate: { y: [-460, 0, -12, 0] },
    transition: { duration: 0.9, delay: release - 0.61, times: [0, 0.68, 0.84, 1], ease: ['easeIn', 'easeOut', 'easeInOut'] },
  },
};

/** Out of the nav button, to the centre for the release, and back into it. */
function fromNav(variant: ShoeVariants['takeover']) {
  const lift = lifts[variant];
  const slam = variant === 'slam';
  // Slam climbs past the centre, spinning, and drops onto it.
  const moments = slam ? [0, lift, release - 0.18, release, back, land, total] : [0, lift, release, release + 0.22, back, land, total];
  const times = moments.map((t) => t / total);
  const rise = slam ? [-64, 0] : [0, 0];
  const { y, scale } = atNav;
  return {
    initial: { y, scale, opacity: 1, rotate: 0 },
    animate: {
      y: [y, y, ...rise, 0, y, y],
      scale: [scale, scale, ...(slam ? [1.25, 1] : [1.18, 1]), 1, scale, scale],
      rotate: slam ? [0, 0, 360, 360, 360, 360, 360] : 0,
      opacity: 1,
    },
    transition: {
      duration: total,
      times,
      ease: 'easeInOut' as const,
    },
  };
}

/** A quick band of light across the shoe, clipped to its shape. */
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
          transition={{ duration: 0.7, delay: release + 0.35, ease: 'easeInOut' }}
        />
      </g>
    </svg>
  );
}

export function TakeoverV3({ time, onCovered, onDone }: { time: string; onCovered: () => void; onDone: () => void }) {
  const choices = useContext(ShoeVariantContext);
  const variant = choices?.takeover ?? 'surge';
  const nav = choices?.from === 'nav';
  const reduced = useReducedMotion();
  const Effect = effects[variant];
  // Out of the nav button the shoe starts ready, then charges up to a full flame. A full one stays full.
  const morph = nav && !reduced && choices?.ready !== 'full';
  const [flame, setFlame] = useState<ShoeFlame>(morph ? 'ready' : 'live');
  const root = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };
  // A tap goes straight to where it would have ended.
  const skip = () => {
    callbacks.current.onCovered();
    callbacks.current.onDone();
  };

  useEffect(() => {
    const ms = (s: number) => s * 1000;
    const timers = [
      ...(morph ? [setTimeout(() => setFlame('igniting'), ms(readyFor))] : []),
      // At the release the live screen switches to boosted, and the whole screen shakes.
      setTimeout(() => {
        callbacks.current.onCovered();
        setFlame('live');
        if (reduced) return;
        root.current?.parentElement?.animate(
          ['0px, 0px', '2px, -1px', '-2px, 1px', '1px, 1px', '-1px, 0px', '0px, 0px'].map((at) => ({ transform: `translate(${at})` })),
          { duration: ms(shake) },
        );
      }, ms(release)),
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
      transition={{ duration: fade, delay: total - fade, ease: 'easeInOut' }}
    >
      <motion.div className="takeover-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: 'easeOut' }} />
      {!reduced && (
        <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
          <Effect nav={nav} />
        </svg>
      )}
      <motion.div className="takeover-shoe" {...(reduced ? {} : nav ? fromNav(variant) : arrivals[variant])}>
        <ShoeIcon size={140} flame={flame} grow={release - readyFor} />
        {variant === 'surge' && !reduced && <Shine />}
      </motion.div>
      {variant === 'charge' && !reduced && (
        <motion.div
          className="takeover-flash"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0] }}
          transition={{ duration: 0.45, delay: release - 0.08, times: [0, 0.3, 1], ease: 'easeInOut' }}
        />
      )}
      <motion.p
        className="takeover-line"
        initial={{ opacity: 0, y: reduced ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...line, ease: 'easeOut' }}
      >
        2× Shoe on · {time}
      </motion.p>
    </motion.div>
  );
}
