// What a Shoe that is not live does (v3). Drawn on the 145px artboard of
// shoe.svg, behind the shoe: everything rises from the middle, where the live
// flame comes out.
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'spark-flame' | 'sparks' | 'dim';
export type UsedStyle = 'none' | 'wisps';

/** Hidden inside the shoe's outline, so effects appear as they clear it. */
const MIDDLE = 'translate(88 80)';

const fromBase = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const;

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

/** Direction in degrees (-90 is straight up), travel and length. */
const SPARKS = [
  { angle: -112, reach: 36, length: 9 },
  { angle: -86, reach: 44, length: 11 },
  { angle: -62, reach: 38, length: 8 },
];

/** Two or three small sparks going up, once. */
function Rise({ count }: { count: number }) {
  return (
    <g transform={MIDDLE}>
      {SPARKS.slice(0, count).map(({ angle, reach, length }, i) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <motion.rect
            y="-2"
            width={length}
            height="4"
            rx="2"
            fill={i === 1 ? 'var(--fire-mid)' : 'var(--fire-tip)'}
            initial={{ x: 8, opacity: 0 }}
            animate={{ x: reach, opacity: [0, 1, 0] }}
            transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
          />
        </g>
      ))}
    </g>
  );
}

/** A small soft tongue, leaning the way the live flame does. */
const SOFT = 'M0 6C-13 6-17-8-11-20C-7-28-2-32 0-44C1-47 5-47 6-43C9-33 17-26 16-13C15-2 10 6 0 6Z';

function Sparks() {
  const flick = useEvery(flameReady.sparks);
  return flick ? <Rise key={flick} count={flick % 2 ? 3 : 2} /> : null;
}

/** Sparks, a pause, a dim flame that grows and settles, a pause, and round again. */
function SparkFlame() {
  const beat = useEvery(flameReady.alternate);
  if (!beat) return null;
  if (beat % 2) return <Rise key={beat} count={beat % 4 === 1 ? 3 : 2} />;
  return (
    <g transform={`${MIDDLE} rotate(18)`}>
      <motion.path
        key={beat}
        d={SOFT}
        fill="var(--fire-mid)"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: [0.3, 1.05, 0.92, 0.3], opacity: [0, 0.7, 0.65, 0] }}
        transition={{ duration: 1.9, times: [0, 0.3, 0.65, 1], ease: 'easeInOut' }}
        style={fromBase}
      />
    </g>
  );
}

/** The soft tongue, always there, breathing. */
function DimFlame() {
  const reduced = useReducedMotion();
  const { scale, duration } = flameReady.breathe;
  return (
    <g transform={`${MIDDLE} rotate(18)`} opacity="0.6">
      <motion.path
        d={SOFT}
        fill="var(--fire-mid)"
        animate={reduced ? undefined : { scale }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
        style={fromBase}
      />
    </g>
  );
}

/** Two short, thin wisps: what is left of a used Shoe. */
function Wisps() {
  const reduced = useReducedMotion();
  return (
    <g transform={MIDDLE}>
      {['M-6-6c-4-4 4-7 0-11s2-7 1-9', 'M12-2c4-4-3-7 1-11s-2-7 1-9'].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke="#a9adb5"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ y: 0, opacity: reduced ? 0.35 : 0 }}
          animate={reduced ? undefined : { y: [2, -16], opacity: [0, 0.5, 0] }}
          transition={{ duration: 4.4, delay: i * 2.2, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </g>
  );
}

export const readyEffects = { 'spark-flame': SparkFlame, sparks: Sparks, dim: DimFlame };
export const usedEffects = { none: null, wisps: Wisps };
