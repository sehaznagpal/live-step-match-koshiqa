// What a Shoe that is not live does (v3). Drawn on the 145px artboard of
// shoe.svg, behind the shoe: everything rises from the middle, where the live
// flame comes out.
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'spark-flame' | 'sparks' | 'dim' | 'full';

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
  { angle: -90, reach: 58, length: 17 },
  { angle: -114, reach: 50, length: 14 },
  { angle: -66, reach: 52, length: 15 },
  { angle: -134, reach: 44, length: 13 },
  { angle: -46, reach: 46, length: 13 },
];

/** A short burst of four or five sparks going up. */
function Rise({ count }: { count: number }) {
  return (
    <g transform={MIDDLE}>
      {SPARKS.slice(0, count).map(({ angle, reach, length }, i) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <motion.rect
            y="-3.5"
            width={length}
            height="7"
            rx="3.5"
            fill={`var(--fire-${['core', 'mid', 'tip'][i % 3]})`}
            initial={{ x: 8, opacity: 0 }}
            animate={{ x: reach, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.8, delay: i * 0.06, ease: 'easeOut', opacity: { duration: 0.8, delay: i * 0.06, times: [0, 0.1, 0.65, 1] } }}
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
  return flick ? <Rise key={flick} count={flick % 2 ? 5 : 4} /> : null;
}

/** Sparks, a pause, a dim flame that grows and settles, a pause, and round again. */
function SparkFlame() {
  const beat = useEvery(flameReady.alternate);
  if (!beat) return null;
  if (beat % 2) return <Rise key={beat} count={beat % 4 === 1 ? 5 : 4} />;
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

/** `full` has nothing of its own: ShoeIcon draws the live flame. */
export const readyEffects = { 'spark-flame': SparkFlame, sparks: Sparks, dim: DimFlame, full: null };
