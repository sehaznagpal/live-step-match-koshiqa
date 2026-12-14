// What a Shoe that is not live does (v3). Drawn on the 145px artboard of
// shoe.svg, behind the shoe: everything comes from the middle, where the live
// flame comes out.
import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'dim' | 'full';

/** Hidden inside the shoe's outline, so effects appear as they clear it. */
const MIDDLE = 'translate(88 80)';

const fromBase = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const;

/** A small soft tongue, leaning the way the live flame does. */
const SOFT = 'M0 6C-13 6-17-8-11-20C-7-28-2-32 0-44C1-47 5-47 6-43C9-33 17-26 16-13C15-2 10 6 0 6Z';

/** The soft tongue: it rises and settles in one unbroken loop. */
function DimFlame() {
  const reduced = useReducedMotion();
  const { scale, y, opacity, duration } = flameReady.breathe;
  return (
    <g transform={MIDDLE}>
      <motion.g
        initial={{ y: y[0], opacity: opacity[0] }}
        animate={reduced ? undefined : { scale, y, opacity }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
        style={fromBase}
      >
        <path d={SOFT} fill="var(--fire-mid)" transform="rotate(18)" />
      </motion.g>
    </g>
  );
}

/** `full` has nothing of its own: ShoeIcon draws the live flame. */
export const readyEffects = { dim: DimFlame, full: null };
