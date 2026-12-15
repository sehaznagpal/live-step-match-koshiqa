import { useEffect, useRef, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { countUp, fadeUp } from '../motion';

const plain = (n: number) => n.toLocaleString('en-US');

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

  return <motion.span className="count">{text}</motion.span>;
}

export function FadeUp({
  children,
  delay,
  distance,
  duration,
  className,
}: {
  children: ReactNode;
  delay: number;
  distance: number;
  duration: number;
  className: string;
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
