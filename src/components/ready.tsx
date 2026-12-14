// What an unused Shoe does while it waits (v3). Drawn on the 145px artboard of
// shoe.svg; everything but the glint sits behind the shoe.
import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'sparks' | 'glint' | 'wisps' | 'dim';

/** Counts up once every `min` to `max` seconds. */
function useEvery({ min, max }: { min: number; max: number }) {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setTimeout(() => setCount((n) => n + 1), (min + Math.random() * (max - min)) * 1000);
    return () => clearTimeout(timer);
  }, [reduced, count]);
  return count;
}

/** Flicked from the heel like a flint: direction in degrees, reach and length. */
const SPARKS = [
  { angle: -62, reach: 26, length: 11 },
  { angle: -30, reach: 30, length: 13 },
  { angle: -4, reach: 24, length: 9 },
];

function Sparks() {
  const flick = useEvery(flameReady.sparks);
  if (!flick) return null;
  return (
    <g key={flick} transform="translate(103 97)">
      {SPARKS.slice(0, flick % 2 ? 3 : 2).map(({ angle, reach, length }, i) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <motion.rect
            y="-2"
            width={length}
            height="4"
            rx="2"
            fill={i === 1 ? 'var(--fire-mid)' : 'var(--fire-tip)'}
            initial={{ x: 0, opacity: 0 }}
            animate={{ x: reach, opacity: [0, 1, 0] }}
            transition={{ duration: 0.55, delay: i * 0.06, ease: 'easeOut' }}
          />
        </g>
      ))}
    </g>
  );
}

/** Two thin smoke wisps rising from behind the shoe. */
function Wisps() {
  const reduced = useReducedMotion();
  return (
    <>
      {['M96 92c-9-10 7-17-1-28s5-17 0-26', 'M112 100c8-10-6-18 3-29s-3-18 4-27'].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke="#a9adb5"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ y: 0, opacity: reduced ? 0.4 : 0 }}
          animate={reduced ? undefined : { y: [8, -18], opacity: [0, 0.55, 0] }}
          transition={{ duration: 4.2, delay: i * 2.1, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </>
  );
}

/** One small rounded tongue behind the heel, breathing softly. */
function DimFlame() {
  const reduced = useReducedMotion();
  const { scale, duration } = flameReady.breathe;
  return (
    <g transform="translate(106 98) rotate(28)" opacity="0.6">
      <motion.path
        d="M0 4C-11 4-14-8-9-18C-6-25-2-29 0-37C1-40 4-40 5-36C7-28 14-22 13-11C12-2 8 4 0 4Z"
        fill="var(--fire-mid)"
        animate={reduced ? undefined : { scale }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}
      />
    </g>
  );
}

/** A silver shine across the shoe, clipped to its shape. */
function Glint() {
  const mask = useId();
  const light = useId();
  const sweep = useEvery(flameReady.glint);
  if (!sweep) return null;
  return (
    <>
      <defs>
        <mask id={mask} style={{ maskType: 'alpha' }}>
          <use href="/assets/shoe.svg#base" width="145" height="145" />
        </mask>
        <linearGradient id={light}>
          <stop offset="0" stopColor="#e4e8ee" stopOpacity="0" />
          <stop offset="0.5" stopColor="#eef1f6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#e4e8ee" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask={`url(#${mask})`}>
        <g transform="skewX(-18)">
          <motion.rect
            key={sweep}
            y="0"
            width="34"
            height="145"
            fill={`url(#${light})`}
            initial={{ x: -10 }}
            animate={{ x: 210 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          />
        </g>
      </g>
    </>
  );
}

export const readyEffects = {
  sparks: { Behind: Sparks, Front: null },
  glint: { Behind: null, Front: Glint },
  wisps: { Behind: Wisps, Front: null },
  dim: { Behind: DimFlame, Front: null },
};
