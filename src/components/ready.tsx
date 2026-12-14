// What a Shoe that is not live does (v3). Drawn on the 145px artboard of
// shoe.svg, behind the shoe: everything comes from the middle, where the live
// flame comes out.
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'dim' | 'sparks' | 'full';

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

/** A four-point star, centred on (0, 0). */
const STAR = 'M0-12Q2.5-2.5 12 0Q2.5 2.5 0 12Q-2.5 2.5-12 0Q-2.5-2.5 0-12Z';

/** Where each piece flies (-90 is straight up), how far, and its size and tilt. Stars and short lines in turn. */
const BURST = [
  { angle: -90, reach: 72, size: 1.15, tilt: 12 },
  { angle: -113, reach: 62, size: 1, tilt: 0 },
  { angle: -65, reach: 68, size: 1, tilt: 0 },
  { angle: -138, reach: 66, size: 0.9, tilt: -18 },
  { angle: -40, reach: 62, size: 1.05, tilt: 24 },
  { angle: -162, reach: 56, size: 1, tilt: 0 },
  { angle: -16, reach: 56, size: 1, tilt: 0 },
  { angle: -77, reach: 50, size: 0.7, tilt: -10 },
  { angle: -126, reach: 80, size: 0.65, tilt: 20 },
];

/** Stars and star lines bursting out from the middle, once. */
function Burst({ count }: { count: number }) {
  return (
    <g transform={MIDDLE}>
      {BURST.slice(0, count).map(({ angle, reach, size, tilt }, i) => {
        const colour = `var(--fire-${['mid', 'tip', 'core'][i % 3]})`;
        const line = i % 4 === 1 || i % 4 === 2;
        const timing = { duration: 0.85, delay: (i % 3) * 0.07, ease: 'easeOut' as const };
        return (
          <g key={angle} transform={`rotate(${angle})`}>
            <motion.g
              initial={{ x: 14, opacity: 0, scale: 0.4 }}
              animate={{ x: reach, opacity: [0, 1, 1, 0], scale: size }}
              transition={{ ...timing, opacity: { ...timing, times: [0, 0.1, 0.65, 1] } }}
            >
              {line ? (
                <path d="M-9 0H9" stroke={colour} strokeWidth="6" strokeLinecap="round" />
              ) : (
                <path d={STAR} fill={colour} transform={`rotate(${tilt - angle})`} />
              )}
            </motion.g>
          </g>
        );
      })}
    </g>
  );
}

/** A small soft tongue, leaning the way the live flame does. */
const SOFT = 'M0 6C-13 6-17-8-11-20C-7-28-2-32 0-44C1-47 5-47 6-43C9-33 17-26 16-13C15-2 10 6 0 6Z';

/** A burst as soon as it appears, then one every few seconds. */
function Sparks() {
  const reduced = useReducedMotion();
  const flick = useEvery(flameReady.sparks);
  return reduced ? null : <Burst key={flick} count={flick % 2 ? 8 : 9} />;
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
export const readyEffects = { dim: DimFlame, sparks: Sparks, full: null };
