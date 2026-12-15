import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, type MotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion';

import { swipe } from '../motion';
import { ShoeIcon } from './atoms';
import type { ReadyStyle } from './ready';

export type ShoeVariants = {
  ready: ReadyStyle;
  from: 'centre' | 'sheet';
  button: 'swipe' | 'tap';
  takeover: 'surge' | 'charge' | 'slam' | 'matchstick';
};

export const ShoeVariantContext = createContext<ShoeVariants | null>(null);

export function useShoeVariants() {
  const variants = useContext(ShoeVariantContext);
  if (!variants) throw new Error('ShoeVariantContext is missing');
  return variants;
}

const FLAME =
  'M75 0C82.5 32.5 110 50 127.5 82.5C145 115 147.5 152.5 130 175C115 192.5 97.5 200 75 200C52.5 200 35 192.5 20 175C2.5 152.5 5 117.5 22.5 90C32.5 75 45 67.5 50 47.5C60 62.5 62.5 72.5 65 82.5C72.5 55 77.5 30 75 0Z';

export function Flame({ colour }: { colour: 'mid' | 'tip' }) {
  return (
    <svg viewBox="0 0 150 200" preserveAspectRatio="none" aria-hidden>
      <path
        d={FLAME}
        fill={`var(--fire-${colour})`}
      />
    </svg>
  );
}

export function ShoeEdge({ round = false }: { round?: boolean }) {
  return <span className={`shoe-edge edge-${round ? 'stroke is-round' : 'moving'}`} aria-hidden />;
}

const SPARK_EVERY = 9;

const TICK = { every: 0.15, pulse: 8, ignite: 30 };

const LABEL_FADE = 28;

const FIRE_LEAD = 0.09;

export const MATCH_HEAD = { x: 12, y: 25 };

export function Match({ lit = false }: { lit?: boolean }) {
  return (
    <svg className="match" viewBox="0 0 48 48" width="48" height="48" aria-hidden>
      {lit && (
        <g transform="translate(1.5 -2) scale(0.14)">
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 0.92, 1.08, 1], skewX: [0, 0, -6, 5, 0] }}
            transition={swipe.catch}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
          >
            <path d={FLAME} fill="var(--fire-tip)" />
            <path d={FLAME} fill="var(--fire-mid)" transform="translate(27 76) scale(0.64 0.62)" />
          </motion.g>
        </g>
      )}
      <path d="M16 25H45" stroke="#e2bd86" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="12" cy="25" rx="10" ry="8" fill={lit ? 'var(--fire-tip)' : 'var(--you-strong)'} />
      <ellipse cx="9" cy="22" rx="3.5" ry="2.2" fill={lit ? 'var(--fire-core)' : 'var(--you)'} />
    </svg>
  );
}

const KNOB = 48;

const KNOB_SHOE = 84;
const INSET = 4;

export function SwipeButton({
  label,
  onDone,
  disabled = false,
  match = false,
  level,
}: {
  label: string;
  onDone: () => void;
  disabled?: boolean;

  match?: boolean;

  level?: MotionValue<number>;
}) {
  const [lit, setLit] = useState(false);
  const reduced = useReducedMotion();

  const [sparks, setSparks] = useState<{ id: number; x: number }[]>([]);
  const struck = useRef({ at: 0, id: 0 });
  const ticks = useRef(0);
  const burning = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(burning.current), []);
  const strike = (to: number) => {
    const moved = Math.abs(to - struck.current.at);
    if (!match || reduced || moved < SPARK_EVERY) return;

    const count = 2 + Math.min(3, Math.floor(moved / SPARK_EVERY) - 1);
    const from = struck.current.id;
    struck.current = { at: to, id: from + count };
    judder.jump(from % 2 ? 2 : -2);
    judder.set(0);
    const spray = Array.from({ length: count }, (_, i) => ({ id: from + i + 1, x: to + INSET + MATCH_HEAD.x }));
    setSparks((now) => [...now, ...spray].slice(-24));
  };

  const toggle = useRef<HTMLLabelElement>(null);
  const buzz = (ms: number) => {
    navigator.vibrate?.(ms);
    try {
      toggle.current?.click();
    } catch {
    }
  };
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const filled = useTransform(x, (v) => {
    if (v <= 0) return 0;
    const edge = v + KNOB + INSET * 2;
    const width = track.current?.clientWidth ?? 0;

    return match ? Math.min(width, edge + Math.min(v * 4, width * FIRE_LEAD)) : edge;
  });
  const glow = useTransform(x, (v) => (v > 0 ? 1 : 0));

  const wipe = useTransform(filled, (edge) =>
    edge > 0 ? `linear-gradient(90deg, transparent ${edge}px, #000 ${edge + LABEL_FADE}px)` : 'none',
  );

  const speed = useVelocity(x);
  const lean = useSpring(useTransform(speed, [-500, 0, 500], [9, 0, -14]), swipe.lean);
  const judder = useSpring(0, swipe.judder);

  const drag = useRef<{ from: number; max: number; scale: number } | null>(null);
  const fired = useRef(false);
  const room = () => (track.current?.clientWidth ?? 0) - KNOB - INSET * 2;
  const done = () => {
    fired.current = true;
    drag.current = null;

    x.jump(room());
    level?.set(1);
    buzz(TICK.ignite);
    if (!match) return onDone();
    setLit(true);
    burning.current = setTimeout(onDone, swipe.strike * 1000);
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    animate(x, 0, swipe.release);
    if (level) animate(level, 0, swipe.release);
  };
  return (
    <div
      ref={track}
      className={`swipe-track${match ? ' is-striker' : ''}${disabled ? ' is-disabled' : ''}`}

      onPointerDownCapture={(event) => {
        event.stopPropagation();
        const el = track.current;
        if (!el || disabled || fired.current || !(event.target as Element).closest('.swipe-knob')) return;
        el.setPointerCapture(event.pointerId);
        x.stop();
        const scale = el.getBoundingClientRect().width / el.offsetWidth;
        drag.current = { from: event.clientX - x.get() * scale, max: room(), scale };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const { from, max, scale } = drag.current;
        const next = Math.min(max, Math.max(0, (event.clientX - from) / scale));
        if (next >= max) done();
        else {
          x.set(next);
          level?.set(next / max);
          strike(next);
          const tick = Math.floor(next / max / TICK.every);
          if (tick > ticks.current) buzz(TICK.pulse);
          ticks.current = tick;
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <motion.span className="swipe-fill" style={match ? { width: filled, opacity: glow } : { width: filled }} />
      <motion.span className="swipe-label" style={{ maskImage: wipe, WebkitMaskImage: wipe }}>
        {label}
      </motion.span>
      {sparks.map((spark) => (
        <motion.i
          key={spark.id}
          className="swipe-spark"
          style={{ left: spark.x }}

          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: 10 + ((spark.id * 13) % 37), y: -22 - ((spark.id * 29) % 31), opacity: 0, scale: 0.5 }}
          transition={swipe.spark}
          onAnimationComplete={() => setSparks((now) => now.filter((other) => other.id !== spark.id))}
        />
      ))}
      <span className="visually-hidden" aria-hidden onClick={(event) => event.stopPropagation()}>
        <input id="swipe-haptic" type="checkbox" tabIndex={-1} {...{ switch: '' }} />
        <label ref={toggle} htmlFor="swipe-haptic" />
      </span>
      <motion.button
        type="button"
        className={`swipe-knob${match ? ' is-match' : ''}`}
        data-match-origin={match || undefined}
        aria-label={label}
        disabled={disabled}
        style={{ x }}
        onKeyDown={(event) => {
          if (disabled || fired.current || (event.key !== 'Enter' && event.key !== ' ')) return;
          event.preventDefault();
          done();
        }}
      >
        {match ? (
          <motion.span
            className="match-body"
            style={reduced ? undefined : { rotate: lean, y: judder, originX: MATCH_HEAD.x / 48, originY: MATCH_HEAD.y / 48 }}
          >
            <Match lit={lit} />
          </motion.span>
        ) : (

          <span className="knob-shoe">
            <ShoeIcon size={KNOB_SHOE} flame="ready" level={level} />
          </span>
        )}
      </motion.button>
    </div>
  );
}
