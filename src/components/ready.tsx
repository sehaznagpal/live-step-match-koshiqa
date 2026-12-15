import { motion, useReducedMotion } from 'framer-motion';
import { flameReady } from '../motion';

export type ReadyStyle = 'dim' | 'full';

const MIDDLE = 'translate(88 80)';

const fromBase = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const;

const SOFT = 'M0 6C-13 6-17-8-11-20C-7-28-2-32 0-44C1-47 5-47 6-43C9-33 17-26 16-13C15-2 10 6 0 6Z';

function DimFlame() {
  const reduced = useReducedMotion();
  const { scale, y, opacity, duration, ease } = flameReady.breathe;
  return (
    <g transform={MIDDLE}>
      <motion.g
        initial={{ y: y[0], opacity: opacity[0] }}
        animate={reduced ? undefined : { scale, y, opacity }}
        transition={{ duration, repeat: Infinity, ease }}
        style={fromBase}
      >
        <path d={SOFT} fill="var(--fire-mid)" transform="rotate(18)" />
      </motion.g>
    </g>
  );
}

export const readyEffects = { dim: DimFlame, full: null };
