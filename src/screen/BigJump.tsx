import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { bigJump } from '../motion';
import { sideClass, type Side } from '../components/atoms';

export type BigJumpStyle = 'fly' | 'overlay';

export type Jump = { points: number; n: number };

export const celebrateFrom = 50;

const parts: Record<number, number[]> = { 240: [50, 100, 40, 50], 120: [50, 40, 30] };

const LANES = [-32, 108, -14, 122];

export function FlyingNumbers({ points, from }: { points: number; from: number }) {
  const reduced = useReducedMotion();
  const { duration, stagger, rise, ease, opacityTimes } = bigJump.fly;
  if (reduced) return null;
  return (
    <span className="fly" style={{ bottom: from - 64 }} aria-hidden>
      {(parts[points] ?? [points]).map((part, i) => (
        <motion.span
          key={i}
          style={{ left: LANES[i % LANES.length] }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -rise, opacity: [0, 1, 1, 0] }}
          transition={{ duration, delay: i * stagger, ease, opacity: { duration, delay: i * stagger, times: opacityTimes } }}
        >
          +{part}
        </motion.span>
      ))}
    </span>
  );
}

const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

export function JumpOverlay({ side, points, onDone }: { side: Side; points: number; onDone: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const timer = setTimeout(onDone, bigJump.overlay.hold * 1000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <motion.button
      type="button"
      className={`jump-overlay ${sideClass(side)}`}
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
            transition={{ duration: bigJump.overlay.confetti.duration, delay: scatter(i, 0.271) * bigJump.overlay.confetti.spread, ease: bigJump.overlay.confetti.ease }}
          />
        ))}
      <motion.strong
        initial={{ scale: reduced ? 1 : 0.7 }}
        animate={{ scale: 1 }}
        transition={bigJump.overlay.pop}
      >
        +{points} pts
      </motion.strong>
      <span>{side === 'You' ? 'Big jump from your latest sync' : 'Saksham just synced'}</span>
    </motion.button>
  );
}
