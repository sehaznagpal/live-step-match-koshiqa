import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../motion';
import { Emoji } from '../chat/Emoji';

export const fmt = (n: number) => n.toLocaleString('en-US');

/* the beats of a scene, run once; with reduced motion it starts on the last */
export function useScene(times: number[]) {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(reduced ? times.length : 0);
  useEffect(() => {
    if (reduced) return;
    const timers = times.map((t, i) => setTimeout(() => setAt(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);
  return at;
}

/* springs into place; reduced motion shows it already there */
export function Pop({ delay = 0, from = { opacity: 0, scale: 0.6 }, className, style, children }: { delay?: number; from?: Record<string, number>; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className} style={style} initial={reduced ? false : from} animate={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }} transition={{ ...timing.spring, delay }}>
      {children}
    </motion.div>
  );
}

/* a number that runs up to its value */
export function Tick({ to, from = 0, delay = 0, duration = 1 }: { to: number; from?: number; delay?: number; duration?: number }) {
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

/* an animated emoji that plays twice, then rests on its first frame */
export function Noto({ char, size = 24, still }: { char: string; size?: number; still?: number }) {
  const [play, setPlay] = useState(1);
  return <Emoji char={char} size={size} still={still} play={play} onDone={() => play < 2 && setPlay(2)} />;
}

const spots = [
  { left: 12, top: 12 },
  { right: 12, top: 12 },
  { left: 16, bottom: 88 },
];

export const Drift = ({ chars }: { chars: string[] }) => (
  <div className="g-drifts" aria-hidden>
    {chars.map((char, i) => (
      <span key={char} className="g-drift" style={{ ...spots[i], animationDelay: `${i * -1.6}s` }}>
        <Noto char={char} />
      </span>
    ))}
  </div>
);

export const Torty = ({ line }: { line: string }) => (
  <Pop delay={2} className="g-torty" from={{ opacity: 0, y: 16, scale: 0.8 }}>
    <img src="/assets/torty-face.png" width={40} height={40} alt="Torty" />
    <p>{line}</p>
  </Pop>
);

/* the hint that a demo is now yours */
export const TryIt = ({ show }: { show: boolean }) => (show ? <Pop className="g-try">Try it</Pop> : null);

export const Face = ({ side, size = 64 }: { side: 'you' | 'opp'; size?: number }) => <img className={`g-face side-${side}`} src={`/assets/avatar-${side}.jpg`} width={size} height={size} alt="" />;
