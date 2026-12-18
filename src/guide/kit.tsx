import { createContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../motion';
import type { Style } from '../chat/useChat';
import type { SummaryStyle } from '../screen/Content';

/* what the live screen is showing right now, so the guide shows the same */
export const LiveLook = createContext<{ summary: SummaryStyle; chatStyle: Style }>({ summary: 'rows', chatStyle: 'speak' });

export const fmt = (n: number) => n.toLocaleString('en-US');

/* the beats of a scene, each lasting its own time, run once; the result is the beat now playing, and
   times.length once the scene is done. Reduced motion starts there */
export function useBeats(times: number[]) {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(reduced ? times.length : 0);
  useEffect(() => {
    if (reduced) return;
    let sum = 0;
    const timers = times.map((t, i) => setTimeout(() => setAt(i + 1), (sum += t)));
    return () => timers.forEach(clearTimeout);
  }, []);
  return at;
}

export function Caption({ beats, at }: { beats: string[]; at: number }) {
  const i = Math.min(at, beats.length - 1);
  return (
    <div className="g-caption-chip">
      <AnimatePresence initial={false}>
        <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={timing.exit}>
          {i + 1} · {beats[i]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* comes into place; reduced motion shows it already there */
export function Pop({ delay = 0, from = { opacity: 0, y: 12 }, className, style, children }: { delay?: number; from?: Record<string, number>; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className} style={style} initial={reduced ? false : from} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} transition={{ ...timing.enter, delay }}>
      {children}
    </motion.div>
  );
}

/* a number that runs up to its value */
export function Tick({ to, from = 0, delay = 0, duration = timing.count }: { to: number; from?: number; delay?: number; duration?: number }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? to : from);
  const [start] = useState(from);
  useEffect(() => {
    if (reduced) return setN(to);
    let frame = 0;
    const begun = performance.now() + delay * 1000;
    const run = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - begun) / (duration * 1000)));
      setN(Math.round(start + (to - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <>{fmt(n)}</>;
}

/* the one thing to remember: the card comes up, then Torty rises from behind it and nods once */
export function KeyPoint({ line, delay = 0 }: { line: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className="g-key" initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...timing.enter, delay: reduced ? 0 : delay }}>
      <motion.span className="g-key-torty" initial={reduced ? false : { y: 12, rotate: -10 }} animate={{ y: 0, rotate: 0 }} transition={{ ...timing.spring, delay: delay + 0.32 }}>
        <motion.img src="/assets/torty-face.png" width={48} height={48} alt="Torty" animate={reduced ? undefined : { rotate: [0, 3, 0] }} transition={{ delay: delay + 0.9, duration: 0.4 }} />
      </motion.span>
      <p>
        <small>Key point</small>
        {line}
      </p>
    </motion.div>
  );
}

/* a tap, without a hand: a neutral circle that spreads and fades */
export const Ripple = ({ x, y }: { x: number; y: number }) => (
  <motion.span className="g-ripple" style={{ left: x, top: y }} initial={{ scale: 0.2, opacity: 0.5 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} />
);

/* the hint that a demo is now yours */
export const TryIt = ({ show }: { show: boolean }) => (show ? <Pop className="g-try">Try it</Pop> : null);

export const Face = ({ side, size = 64 }: { side: 'you' | 'opp'; size?: number }) => <img className={`g-face side-${side}`} src={`/assets/avatar-${side}.jpg`} width={size} height={size} alt="" />;

export const paths = {
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5',
  link: 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  check: 'M5 12.5l4.5 4.5L19 7',
  cross: 'M6 6l12 12M18 6L6 18',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
  flag: 'M6 21V4h11l-2.5 4L17 12H6',
};

export const Icon = ({ d, size = 24 }: { d: keyof typeof paths; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={paths[d]} />
  </svg>
);
