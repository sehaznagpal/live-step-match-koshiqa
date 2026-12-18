import { createContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../motion';
import type { Style } from '../chat/useChat';
import type { LiveHighlight } from '../screen/LiveHighlight';

/* what the live screen is showing right now, so the guide shows the same */
export const LiveLook = createContext<{ chatStyle: Style; highlight: LiveHighlight }>({ chatStyle: 'speak', highlight: 'jitter' });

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

/* one scene: every beat listed along the top, the picture centred under them */
export function Scene({ beats, at, className = '', children }: { beats?: string[]; at?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`g-scene ${className}`}>
      {beats && (
        <ol className="g-beats">
          {beats.map((beat, i) => (
            <li key={beat} className={at! > i ? 'is-done' : at === i ? 'is-active' : ''} aria-current={at === i ? 'step' : undefined}>
              {at! > i ? <Icon d="check" size={12} /> : <i>{i + 1}</i>}
              {beat}
            </li>
          ))}
        </ol>
      )}
      <div className={`g-body${beats ? '' : ' is-bare'}`}>{children}</div>
    </div>
  );
}

/* the one extra question a step answers */
export function Faq({ q, lines, float, open: held, onToggle }: { q: string; lines: string[]; float?: boolean; open?: boolean; onToggle?: () => void }) {
  const [own, setOwn] = useState(false);
  const open = held ?? own;
  const reduced = useReducedMotion();
  return (
    <div className={`g-faq${float ? ' is-float' : ''}`}>
      <button type="button" aria-expanded={open} onClick={onToggle ?? (() => setOwn((v) => !v))}>
        <span>{q}</span>
        <motion.span className="g-plus" initial={false} animate={{ rotate: open ? 45 : 0 }} transition={reduced ? { duration: 0 } : timing.spring}>
          <Icon d="plus" size={16} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="g-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={reduced ? { duration: 0 } : timing.spring}>
            <div>
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </motion.div>
        )}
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

/* a number on its way to a new value, so two places can show the same one */
export function useCount(to: number, from = to, delay = 0) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? to : from);
  const now = useRef(n);
  now.current = n;
  useEffect(() => {
    if (reduced) return setN(to);
    const start = now.current;
    const begun = performance.now() + delay * 1000;
    let frame = requestAnimationFrame(function run(time) {
      const t = Math.min(1, Math.max(0, (time - begun) / (timing.count * 1000)));
      setN(Math.round(start + (to - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return n;
}

export function Tick({ to, from = 0, delay = 0 }: { to: number; from?: number; delay?: number }) {
  return <>{fmt(useCount(to, from, delay))}</>;
}

/* the one thing to remember: the card comes up, then Torty rises from behind it and nods once. It
   keeps its place from the start, so nothing shifts when it arrives */
export function KeyPoint({ line, show = true, delay = 0 }: { line: string; show?: boolean; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="g-key">
      {show && (
        <motion.div initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...timing.enter, delay: reduced ? 0 : delay }}>
          <motion.span className="g-key-torty" initial={reduced ? false : { y: 12, rotate: -10 }} animate={{ y: 0, rotate: 0 }} transition={{ ...timing.spring, delay: delay + 0.32 }}>
            <motion.img src="/assets/torty-face.png" width={48} height={48} alt="Torty" animate={reduced ? undefined : { rotate: [0, 3, 0] }} transition={{ delay: delay + 0.9, duration: 0.4 }} />
          </motion.span>
          <p>
            <small>Key point</small>
            {line}
          </p>
        </motion.div>
      )}
    </div>
  );
}

/* a tap, without a hand: a neutral circle that spreads and fades */
export const Ripple = ({ x, y }: { x: number | string; y: number | string }) => (
  <motion.span className="g-ripple" style={{ left: x, top: y }} initial={{ scale: 0.2, opacity: 0.4 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} />
);

export const Face = ({ side, size = 64 }: { side: 'you' | 'opp'; size?: number }) => <img className={`g-face side-${side}`} src={`/assets/avatar-${side}.jpg`} width={size} height={size} alt="" />;

export const paths = {
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5',
  link: 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7.5 6 7.5 4.8S9 3 10 3.6 12 7 12 7s1-2.800 2-3.4 2.5 0 2.5 1.2S15 7 12 7z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  sync: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  one: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-1 6l2-1v8',
  ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12',
  heart: 'M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z',
  tap: 'M9 11V5a1.5 1.5 0 0 1 3 0v5l5 1.200a2 2 0 0 1 1.5 2.3L17.5 20h-7L6 14.5a1.5 1.5 0 0 1 2.300-1.8L9 13.500',
  check: 'M5 12.5l4.5 4.5L19 7',
  cross: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',
};

export const Icon = ({ d, size = 24 }: { d: keyof typeof paths; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={paths[d]} />
  </svg>
);
