import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../motion';

/* the four ways a picture is annotated: a pointer (or a span, from two targets to one pill), a marker
   sat on a threshold, and a tag that names a feature. All sit in the positioned parent's own pixels,
   come in on beat n and stay. "delay" lets the thing they describe finish moving first */

export type Point = [number, number];
type Tone = 'you' | 'opp' | 'ink' | 'lost' | 'soft';
type Side = 'left' | 'right' | 'up' | 'down';
type Beat = { n: number; at: number; delay?: number };

/* a right-angled elbow with a 4px corner: "v" goes vertical first, "h" horizontal first, "curve" bends
   the whole way */
function path([px, py]: Point, [tx, ty]: Point, bend: 'v' | 'h' | 'curve') {
  const [cx, cy] = bend === 'h' ? [tx, py] : [px, ty];
  if (bend === 'curve') return `M${px} ${py}Q${cx} ${cy} ${tx} ${ty}`;
  const first = Math.hypot(cx - px, cy - py);
  const second = Math.hypot(tx - cx, ty - cy);
  if (!first || !second) return `M${px} ${py}L${tx} ${ty}`;
  const r = Math.min(4, first, second);
  return `M${px} ${py}L${cx + ((px - cx) / first) * r} ${cy + ((py - cy) / first) * r}Q${cx} ${cy} ${cx + ((tx - cx) / second) * r} ${cy + ((ty - cy) / second) * r}L${tx} ${ty}`;
}

function Pill({ on, delay, className, x, y, children }: { on: boolean; delay: number; className: string; x: number; y: number; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.b className={`g-pill ${className}`} style={{ left: x, top: y }} initial={reduced ? false : { opacity: 0, scale: 0.9 }} animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }} transition={on ? { ...timing.spring, delay } : timing.exit}>
      {children}
    </motion.b>
  );
}

export function Callout({ n, at, delay = 0, from, to, bend = 'v', place = 'right', tone = 'ink', children }: Beat & { from: Point[]; to: Point; bend?: 'v' | 'h' | 'curve'; place?: Side; tone?: Tone; children?: ReactNode }) {
  const reduced = useReducedMotion();
  const on = at >= n - 1;
  return (
    <span className="g-call">
      <svg width="1" height="1" aria-hidden>
        {from.map((p, i) => (
          <g key={i}>
            <motion.path d={path(p, to, bend)} initial={reduced ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ pathLength: { duration: 0.28, delay: delay + 0.08, ease: timing.enter.ease }, opacity: { duration: 0.01, delay: delay + 0.08 } }} />
            <motion.circle cx={p[0]} cy={p[1]} r="2" initial={reduced ? false : { scale: 0 }} animate={{ scale: on ? 1 : 0 }} transition={{ ...timing.spring, delay }} />
          </g>
        ))}
      </svg>
      {children && (
        <Pill on={on} delay={delay + 0.36} className={`is-${tone} at-${place}`} x={to[0]} y={to[1]}>
          {children}
        </Pill>
      )}
    </span>
  );
}

export function Marker({ n, at, delay = 0, x, y, tone = 'ink', children }: Beat & { x: number | string; y: number; tone?: Tone; children: ReactNode }) {
  const reduced = useReducedMotion();
  const on = at >= n - 1;
  return (
    <span className="g-call" style={{ left: x }}>
      <motion.b className={`g-pill is-marker is-${tone} at-center`} style={{ top: y }} initial={reduced ? false : { opacity: 0, scale: 0.9 }} animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }} transition={{ ...timing.spring, delay }}>
        {children}
      </motion.b>
    </span>
  );
}

export function Chip({ n, at, delay = 0, x, y, tail, children }: Beat & { x: number; y: number; tail: Side; children: ReactNode }) {
  const reduced = useReducedMotion();
  const on = at >= n - 1;
  return (
    <span className="g-call">
      <motion.b className={`g-pill g-chip at-center tail-${tail}`} style={{ left: x, top: y }} initial={reduced ? false : { opacity: 0, y: 8 }} animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ duration: 0.3, ease: timing.enter.ease, delay }}>
        {children}
      </motion.b>
    </span>
  );
}
