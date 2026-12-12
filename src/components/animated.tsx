import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { countUp, fadeUp, refresh } from '../motion';

/** Refresh state: `syncing` shimmers the numbers, `synced` means the new data is in. */
export const SyncContext = createContext({ syncing: false, synced: false });

const plain = (n: number) => n.toLocaleString('en-US');

/**
 * A number that animates to its value. With `fromZero` it also counts up the
 * first time `start` is true; after that it only moves when the value changes.
 */
export function CountUp({
  value,
  format = plain,
  fromZero = false,
  start = true,
  delay = 0,
  duration = countUp.duration,
}: {
  value: number;
  format?: (n: number) => string;
  fromZero?: boolean;
  start?: boolean;
  delay?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const { syncing } = useContext(SyncContext);
  const number = useMotionValue(fromZero && !reduced ? 0 : value);
  const text = useTransform(() => format(Math.round(number.get())));
  const started = useRef(false);
  const landed = useRef(false);

  useEffect(() => {
    if (start) started.current = true;
    if (!started.current) return;
    if (reduced) {
      number.set(value);
      return;
    }
    const controls = animate(number, value, {
      duration,
      ease: countUp.ease,
      delay: landed.current ? 0 : delay,
      onComplete: () => {
        landed.current = true;
      },
    });
    return () => controls.stop();
  }, [value, start, reduced]);

  const shimmer = syncing && !reduced;
  return (
    <motion.span
      className={`count${shimmer ? ' shimmer' : ''}`}
      initial={false}
      animate={{ maskPosition: shimmer ? ['100% 0%', '0% 0%'] : '0% 0%' }}
      transition={shimmer ? refresh.shimmer : { duration: 0 }}
    >
      {text}
    </motion.span>
  );
}

/** Fades an element up into place when it appears. */
export function FadeUp({
  children,
  delay = 0,
  distance = fadeUp.distance,
  duration = fadeUp.duration,
  className,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: fadeUp.ease }}
    >
      {children}
    </motion.div>
  );
}
