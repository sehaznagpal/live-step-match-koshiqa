// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

import type { ReadyStyle } from './ready';

export type ShoeVariants = {
  ready: ReadyStyle;
  from: 'centre' | 'sheet';
  button: 'ignite' | 'swipe' | 'tap';
  takeover: 'surge' | 'charge' | 'slam' | 'matchstick';
};

export const ShoeVariantContext = createContext<ShoeVariants | null>(null);

/** A small flat flame, pointing up. */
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

/** Marks an active Shoe's box with a moving border. `round` is the nav button's still stroke. */
export function ShoeEdge({ round = false }: { round?: boolean }) {
  const variants = useContext(ShoeVariantContext);
  if (!variants) return null;
  return <span className={`shoe-edge edge-${round ? 'stroke is-round' : 'moving'}`} aria-hidden />;
}

const HOLD = 1000;
/** How long the match burns on the knob before the sheet leaves, in ms. */
const STRIKE = 350;
/** Pixels of swipe between one spark and the next. */
const SPARK_EVERY = 9;

/** A match lying along the swipe, head first, in a 48px box. `lit` gives it its flame. */
export function Match({ lit = false }: { lit?: boolean }) {
  return (
    <svg className="match" viewBox="0 0 48 48" width="48" height="48" aria-hidden>
      {lit && (
        <g transform="translate(24 -2) scale(0.14)">
          <path d={FLAME} fill="var(--fire-tip)" />
          <path d={FLAME} fill="var(--fire-mid)" transform="translate(27 76) scale(0.64 0.62)" />
        </g>
      )}
      <path d="M3 25H32" stroke="#e2bd86" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="36" cy="25" rx="10" ry="8" fill="var(--fire-tip)" />
      <ellipse cx="39" cy="22" rx="3.5" ry="2.2" fill="var(--fire-core)" />
    </svg>
  );
}
/** The swipe knob's width, and its gap from the track's edge. */
const KNOB = 48;
const INSET = 4;

/** The fire fills while held and activates once full. Letting go early resets it. */
export function HoldButton({
  label,
  onDone,
  onHold,
  disabled = false,
}: {
  disabled?: boolean;
  label: string;
  onDone: () => void;
  onHold?: (holding: boolean) => void;
}) {
  const [holding, setHolding] = useState(false);
  const active = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fired = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => {
    if (disabled || fired.current) return;
    active.current = true;
    setHolding(true);
    onHold?.(true);
    timer.current = setTimeout(() => {
      fired.current = true;
      onDone();
    }, HOLD);
  };
  const stop = () => {
    clearTimeout(timer.current);
    if (fired.current || !active.current) return;
    active.current = false;
    setHolding(false);
    onHold?.(false);
  };
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  return (
    <button
      type="button"
      disabled={disabled}
      className={`button button-primary hold-button${holding ? ' is-holding' : ''}`}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        if (!isKey(event.key)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => isKey(event.key) && stop()}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className="hold-fill" />
      <span className="hold-label">{label}</span>
    </button>
  );
}

/**
 * Drag the knob to the right end to activate; the fire fills in behind it.
 * Letting go early springs it back.
 */
export function SwipeButton({
  label,
  onDone,
  disabled = false,
  match = false,
}: {
  label: string;
  onDone: () => void;
  disabled?: boolean;
  /** The knob is a match, struck along the track. */
  match?: boolean;
}) {
  const [lit, setLit] = useState(false);
  const reduced = useReducedMotion();
  // Sparks left behind the head, and where the last one was struck.
  const [sparks, setSparks] = useState<{ id: number; x: number }[]>([]);
  const struck = useRef({ at: 0, id: 0 });
  const burning = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(burning.current), []);
  const strike = (to: number) => {
    if (!match || reduced || Math.abs(to - struck.current.at) < SPARK_EVERY) return;
    struck.current = { at: to, id: struck.current.id + 1 };
    const spark = { id: struck.current.id, x: to + INSET + 22 };
    setSparks((now) => [...now.slice(-10), spark]);
  };
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const filled = useTransform(x, (v) => (v > 0 ? v + KNOB + INSET * 2 : 0));
  // Where the drag began, how far the knob can go, and the phone's on-screen scale.
  const drag = useRef<{ from: number; max: number; scale: number } | null>(null);
  const fired = useRef(false);
  const room = () => (track.current?.clientWidth ?? 0) - KNOB - INSET * 2;
  const done = () => {
    fired.current = true;
    drag.current = null;
    x.set(room());
    if (!match) return onDone();
    setLit(true);
    burning.current = setTimeout(onDone, STRIKE);
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    animate(x, 0, { type: 'spring', stiffness: 420, damping: 32 });
  };
  return (
    <div
      ref={track}
      className={`swipe-track${disabled ? ' is-disabled' : ''}`}
      // Captured, so the sheet's own drag never sees it.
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
          strike(next);
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <motion.span className="swipe-fill" style={{ width: filled }} />
      <span className="swipe-label">{label}</span>
      {sparks.map((spark) => (
        <motion.i
          key={spark.id}
          className="swipe-spark"
          style={{ left: spark.x }}
          initial={{ x: 0, y: 0, opacity: 1 }}
          animate={{ x: -14 - (spark.id % 3) * 7, y: ((spark.id * 7) % 5) * 9 - 16, opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          onAnimationComplete={() => setSparks((now) => now.filter((other) => other.id !== spark.id))}
        />
      ))}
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
        {match && <Match lit={lit} />}
      </motion.button>
    </div>
  );
}
