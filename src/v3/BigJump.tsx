// What happens when a sync adds a lot of points at once: numbers floating up
// from behind a bar, or for the biggest jumps a short celebration first.
import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { bigJump } from '../motion';
import { sideClass, type Side } from '../components/atoms';

export type BigJumpStyle = 'fly' | 'overlay' | 'off';
/** A jump that has just landed. `n` tells one from the next. */
export type Jump = { points: number; n: number };

/** The overlay is kept for jumps this big; smaller ones only fly. */
export const celebrateFrom = 200;

/** The small numbers each jump is shown as. */
const parts: Record<number, number[]> = { 240: [50, 100, 40, 50], 120: [50, 40, 30] };
/** Where each one rises, from the left of the 124px column: mostly beside the bar. */
const LANES = [-32, 108, -14, 122];

/** Rises out from behind the bar. `from` is the bar's new height. */
export function FlyingNumbers({ points, from }: { points: number; from: number }) {
  const reduced = useReducedMotion();
  const { duration, stagger, rise } = bigJump.fly;
  if (reduced) return null;
  return (
    <span className="v3-fly" style={{ bottom: from - 64 }} aria-hidden>
      {(parts[points] ?? [points]).map((part, i) => (
        <motion.span
          key={i}
          style={{ left: LANES[i % LANES.length] }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -rise, opacity: [0, 1, 1, 0] }}
          transition={{ duration, delay: i * stagger, ease: 'easeOut', opacity: { duration, delay: i * stagger, times: [0, 0.15, 0.7, 1] } }}
        >
          +{part}
        </motion.span>
      ))}
    </span>
  );
}

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

/** A light wash with the jump written large. Goes after a moment, or on a tap. */
export function JumpOverlay({ side, points, onDone }: { side: Side; points: number; onDone: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const timer = setTimeout(onDone, bigJump.overlay.hold * 1000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <motion.button
      type="button"
      className={`v3-jump-overlay ${sideClass(side)}`}
      onClick={onDone}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: bigJump.overlay.fade }}
    >
      {!reduced &&
        Array.from({ length: 16 }, (_, i) => (
          <motion.i
            key={i}
            className={i % 2 ? 'side-you' : 'side-opp'}
            style={{ left: `${6 + scatter(i, 0.618) * 88}%`, top: `${18 + scatter(i, 0.414) * 30}%` }}
            initial={{ y: -90, rotate: 0, opacity: 0 }}
            animate={{ y: 110 + scatter(i, 0.733) * 90, rotate: (i % 3 ? 1 : -1) * 260, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, delay: scatter(i, 0.271) * 0.35, ease: 'easeOut' }}
          />
        ))}
      <motion.strong
        initial={{ scale: reduced ? 1 : 0.7 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 18 }}
      >
        +{points} pts
      </motion.strong>
      <span>{side === 'You' ? 'Big jump from your latest sync' : 'Saksham just synced'}</span>
    </motion.button>
  );
}
