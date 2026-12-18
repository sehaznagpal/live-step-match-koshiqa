import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { guide as timing } from '../motion';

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

/* shrinks its content, never crops it, when the room runs out (an answer opening, say) */
function Fit({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = outer.current!;
    const content = inner.current!;
    const fit = () => {
      const room = box.clientHeight - 24;
      content.style.transform = `scale(${Math.min(1, room / content.offsetHeight)})`;
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    watch.observe(content);
    fit();
    return () => watch.disconnect();
  }, []);
  return (
    <div className="g-graphic" ref={outer}>
      <div className="g-art" ref={inner}>
        {children}
      </div>
    </div>
  );
}

/* one scene: the picture centred in the room there is, with Torty under it when there's a thing to remember */
export function Scene({ className = '', tip, children }: { className?: string; tip?: { line: string; show: boolean; delay?: number }; children: ReactNode }) {
  return (
    <div className={`g-scene ${className}`}>
      <Fit>{children}</Fit>
      {tip && <Torty {...tip} />}
    </div>
  );
}

/* a callout on the picture: a dot on the target, a line drawn out from it, the words at its end. The
   anchor is x, y in the positioned parent. Ink while its beat (n) plays, grey after */
export function Callout({ n, at, x, y, dir, len = 16, children }: { n: number; at: number; x: number | string; y: number | string; dir: 'left' | 'right' | 'up' | 'down'; len?: number; children: ReactNode }) {
  const [dx, dy] = { left: [-len, 0], right: [len, 0], up: [0, -len], down: [0, len] }[dir];
  return (
    <span className={`g-call to-${dir}${at >= n - 1 ? ' is-in' : ''}${at === n - 1 ? ' is-active' : ''}`} style={{ left: x, top: y }}>
      <svg width="1" height="1" aria-hidden>
        <line x2={dx} y2={dy} pathLength="1" />
        <circle r="2" />
      </svg>
      <b style={dir === 'left' ? { right: len + 4 } : dir === 'right' ? { left: len + 4 } : dir === 'up' ? { bottom: len + 4 } : { top: len + 4 }}>{children}</b>
    </span>
  );
}

/* the one thing to remember: Torty rises in, then the words grow out of the tail. Its room is kept from
   the start, so nothing shifts when it arrives */
function Torty({ line, show, delay = 0 }: { line: string; show: boolean; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="g-torty">
      {show && (
        <>
          <motion.img src="/assets/torty-face.png" width={56} height={56} alt="Torty" initial={reduced ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...timing.spring, delay }} />
          <motion.p initial={reduced ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...timing.enter, duration: 0.2, delay: delay + 0.32 }}>
            {line}
          </motion.p>
        </>
      )}
    </div>
  );
}

/* the one extra question a step answers */
export function Faq({ q, lines }: { q: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className="g-faq">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{q}</span>
        <motion.span className="g-plus" initial={false} animate={{ rotate: open ? 45 : 0 }} transition={reduced ? { duration: 0 } : timing.spring}>
          <Icon d="plus" size={16} />
        </motion.span>
      </button>
      {open && (
        <motion.div className="g-answer" initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={timing.enter}>
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </motion.div>
      )}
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

/* part of a ring from "start" degrees (clockwise from the top), filled by "progress" (0 to 1). Each half
   is a half ring turned into view behind a clip, so only transforms move */
export function Ring({ size, thick, color, start = 0, sweep, progress }: { size: number; thick: number; color: string; start?: number; sweep: number; progress: MotionValue<number> }) {
  const halves = Math.ceil(sweep / 180);
  return (
    <>
      {Array.from({ length: halves }, (_, i) => (
        <Half key={i} size={size} thick={thick} color={color} from={start + i * 180} span={Math.min(180, sweep - i * 180)} before={i * 180} sweep={sweep} progress={progress} />
      ))}
    </>
  );
}

function Half({ size, thick, color, from, span, before, sweep, progress }: { size: number; thick: number; color: string; from: number; span: number; before: number; sweep: number; progress: MotionValue<number> }) {
  const rotate = useTransform(progress, (p) => Math.max(0, Math.min(span, p * sweep - before)));
  const opacity = useTransform(rotate, (r) => (r > 0 ? 1 : 0));
  return (
    <span className="g-half" style={{ width: size, height: size, rotate: `${from}deg` }}>
      <motion.i style={{ rotate, opacity, borderWidth: thick, borderColor: color }} />
    </span>
  );
}

export const Face = ({ side, size = 64 }: { side: 'you' | 'opp'; size?: number }) => <img className={`g-face side-${side}`} src={`/assets/avatar-${side}.jpg`} width={size} height={size} alt="" />;

export const paths = {
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5',
  link: 'M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3',
  calendar: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7.5 6 7.5 4.8S9 3 10 3.6 12 7 12 7s1-2.800 2-3.4 2.5 0 2.5 1.2S15 7 12 7z',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3.500 4M16 6h3a3 3 0 0 1-3.5 4M12 13v4M8 20h8M9.5 17h5',
  equal: 'M6 9h12M6 15h12',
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
