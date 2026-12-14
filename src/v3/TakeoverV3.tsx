// v3's activation takeover: charge (gather inward), release (flash, shockwave, a
// short shake), settle, then fade back to the screen. One piece per variant.
import { useContext, useEffect, useId, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { takeoverV3 } from '../motion';
import { ShoeIcon } from '../components/atoms';
import { ShoeVariantContext, type ShoeVariants } from '../components/variants';

const { release, total, fade, shake } = takeoverV3;
/** The shoe's centre on the 393 × 852 board. */
const CX = 196.5;
const CY = 320;

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;
const fire = (i: number) => `var(--fire-${['core', 'mid', 'tip'][i % 3]})`;
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

/** Embers drifting in from the edges, into the shoe. */
function EmbersIn() {
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const angle = ((i + scatter(i, 0.618)) / 30) * Math.PI * 2;
        const x = clamp(CX + Math.cos(angle) * 320, 393) - CX;
        const y = clamp(CY + Math.sin(angle) * 520, 852) - CY;
        const delay = scatter(i, 0.414) * 0.2;
        return (
          <motion.circle
            key={i}
            cx={CX}
            cy={CY}
            r={2.5 + scatter(i, 0.733) * 3}
            fill={fire(i)}
            initial={{ x, y, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0] }}
            transition={{ duration: release - delay, delay, ease: 'easeIn', opacity: { duration: release - delay, delay, times: [0, 0.2, 0.9, 1] } }}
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
            transition={{ duration: 0.75, delay: release, ease: 'easeOut' }}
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
            transition={{ duration: 0.6, delay: release, ease: 'easeOut' }}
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
      transition={{ duration: 0.65, delay: release, ease: 'easeOut', opacity: { duration: 0.65, delay: release, times: [0, 0.05, 1] } }}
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
      <EmbersIn />
      <Shockwave stroke={`url(#${ring})`} />
      <Burst angle={(i) => (i / 26) * Math.PI * 2} />
    </>
  );
}

/** A ring round the shoe that fills like a charge meter, then lets go. */
function Charge() {
  return (
    <>
      <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.15, delay: release }}>
        <circle cx={CX} cy={CY} r="92" fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="8" />
        <motion.circle
          cx={CX}
          cy={CY}
          r="92"
          fill="none"
          stroke="var(--you)"
          strokeWidth="8"
          strokeLinecap="round"
          transform={`rotate(-90 ${CX} ${CY})`}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: release, ease: 'easeIn' }}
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
        transition={{ duration: release, ease: 'easeIn' }}
      />
      <motion.ellipse
        {...ground}
        strokeWidth="4"
        initial={{ rx: 50, ry: 11, opacity: 0 }}
        animate={{ rx: 230, ry: 52, opacity: [0, 0.9, 0] }}
        transition={{ duration: 0.6, delay: release, ease: 'easeOut', opacity: { duration: 0.6, delay: release, times: [0, 0.05, 1] } }}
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
      duration: 0.35,
      delay: release - 0.16,
      times: [0, 0.45, 0.72, 1],
      opacity: { duration: 0.08, delay: release - 0.16 },
    },
  },
  charge: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: [0.85, 0.92, 1.16, 1], opacity: 1 },
    transition: { duration: release + 0.25, times: [0, 0.72, 0.85, 1], opacity: { duration: 0.2 } },
  },
  slam: {
    initial: { y: -460, opacity: 1 },
    animate: { y: [-460, 0, -12, 0] },
    transition: { duration: 0.62, delay: release - 0.42, times: [0, 0.68, 0.84, 1], ease: ['easeIn', 'easeOut', 'easeIn'] },
  },
};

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
          transition={{ duration: 0.4, delay: release + 0.25, ease: 'easeInOut' }}
        />
      </g>
    </svg>
  );
}

export function TakeoverV3({ time, onCovered, onDone }: { time: string; onCovered: () => void; onDone: () => void }) {
  const variant = useContext(ShoeVariantContext)?.takeover ?? 'surge';
  const reduced = useReducedMotion();
  const Effect = effects[variant];
  const root = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };

  useEffect(() => {
    const ms = (s: number) => s * 1000;
    const timers = [
      // At the release the live screen switches to boosted, and the whole screen shakes.
      setTimeout(() => {
        callbacks.current.onCovered();
        if (reduced) return;
        root.current?.parentElement?.animate(
          ['0px, 0px', '3px, -2px', '-3px, 2px', '2px, 2px', '-2px, -1px', '0px, 0px'].map((at) => ({ transform: `translate(${at})` })),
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
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: fade, delay: total - fade }}
    >
      <motion.div className="takeover-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} />
      {!reduced && (
        <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
          <Effect />
        </svg>
      )}
      <motion.div className="takeover-shoe" {...(reduced ? {} : arrivals[variant])}>
        <ShoeIcon size={140} />
        {variant === 'surge' && !reduced && <Shine />}
      </motion.div>
      {variant === 'charge' && !reduced && (
        <motion.div
          className="takeover-flash"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0] }}
          transition={{ duration: 0.22, delay: release - 0.03, times: [0, 0.25, 1] }}
        />
      )}
      <motion.p
        className="takeover-line"
        initial={{ opacity: 0, y: reduced ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: release + 0.2 }}
      >
        2× Shoe on · {time}
      </motion.p>
    </motion.div>
  );
}
