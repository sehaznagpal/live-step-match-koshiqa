// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion';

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
const STRIKE = 450;
/** Pixels of swipe between one spark and the next. */
const SPARK_EVERY = 9;
/** A tick under the finger for each 15% of the strike, and a thump as it lights, in ms. */
const TICK = { every: 0.15, pulse: 8, ignite: 30 };
/** The striker's fire is let through to the black, so it is easy on the eyes. */
const FIRE_OPACITY = 0.75;
/** How far the label takes to fade out ahead of the fire, in px. */
const LABEL_FADE = 28;
/** How far the fire runs in front of the match, as a share of the track, to show past the thumb. */
const FIRE_LEAD = 0.22;

/** The head's centre in the match's 48px box. */
export const MATCH_HEAD = { x: 12, y: 25 };

/** A match lying along the track, head on the left, handle on the right. `lit` gives it its flame. */
export function Match({ lit = false }: { lit?: boolean }) {
  return (
    <svg className="match" viewBox="0 0 48 48" width="48" height="48" aria-hidden>
      {lit && (
        <g transform="translate(1.5 -2) scale(0.14)">
          {/* Catches with a pop, then flickers from its base. */}
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 0.92, 1.08, 1], skewX: [0, 0, -6, 5, 0] }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
          >
            <path d={FLAME} fill="var(--fire-tip)" />
            <path d={FLAME} fill="var(--fire-mid)" transform="translate(27 76) scale(0.64 0.62)" />
          </motion.g>
        </g>
      )}
      <path d="M16 25H45" stroke="#e2bd86" strokeWidth="6" strokeLinecap="round" />
      {/* Unlit, it is the deep colour of your buttons, to stand out on the fire; lighting it turns it to fire. */}
      <ellipse cx="12" cy="25" rx="10" ry="8" fill={lit ? 'var(--fire-tip)' : 'var(--you-strong)'} />
      <ellipse cx="9" cy="22" rx="3.5" ry="2.2" fill={lit ? 'var(--fire-core)' : 'var(--you)'} />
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
  // Sparks thrown off the head, and where the last spray was struck.
  const [sparks, setSparks] = useState<{ id: number; x: number }[]>([]);
  const struck = useRef({ at: 0, id: 0 });
  const ticks = useRef(0);
  const burning = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(burning.current), []);
  const strike = (to: number) => {
    const moved = Math.abs(to - struck.current.at);
    if (!match || reduced || moved < SPARK_EVERY) return;
    // Two sparks a strike, and up to three more the further the head got since the last.
    const count = 2 + Math.min(3, Math.floor(moved / SPARK_EVERY) - 1);
    const from = struck.current.id;
    struck.current = { at: to, id: from + count };
    judder.jump(from % 2 ? 2 : -2);
    judder.set(0);
    const spray = Array.from({ length: count }, (_, i) => ({ id: from + i + 1, x: to + INSET + MATCH_HEAD.x }));
    setSparks((now) => [...now, ...spray].slice(-24));
  };
  // iOS has no vibrate, but toggling a native switch ticks. Where it does not, nothing happens.
  const toggle = useRef<HTMLLabelElement>(null);
  const buzz = (ms: number) => {
    navigator.vibrate?.(ms);
    try {
      toggle.current?.click();
    } catch {
      // Haptics are a bonus: fail silently.
    }
  };
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const filled = useTransform(x, (v) => {
    if (v <= 0) return 0;
    const edge = v + KNOB + INSET * 2;
    const width = track.current?.clientWidth ?? 0;
    // The match's fire runs ahead, easing out from under the thumb as the swipe starts.
    return match ? Math.min(width, edge + Math.min(v * 4, width * FIRE_LEAD)) : edge;
  });
  const glow = useTransform(x, (v) => (v > 0 ? FIRE_OPACITY : 0));
  // The label gives way just ahead of the fire, so neither it nor the match ever sits over the words.
  const wipe = useTransform(filled, (edge) =>
    edge > 0 ? `linear-gradient(90deg, transparent ${edge}px, #000 ${edge + LABEL_FADE}px)` : 'none',
  );
  // The match pivots on its head: faster swipes lift the handle, and it wobbles back to level.
  const speed = useVelocity(x);
  const lean = useSpring(useTransform(speed, [-500, 0, 500], [9, 0, -14]), { stiffness: 320, damping: 13 });
  const judder = useSpring(0, { stiffness: 900, damping: 14 });
  // Where the drag began, how far the knob can go, and the phone's on-screen scale.
  const drag = useRef<{ from: number; max: number; scale: number } | null>(null);
  const fired = useRef(false);
  const room = () => (track.current?.clientWidth ?? 0) - KNOB - INSET * 2;
  const done = () => {
    fired.current = true;
    drag.current = null;
    // Set down without a throw, so the match settles level as it lights.
    x.jump(room());
    if (!match) return onDone();
    setLit(true);
    buzz(TICK.ignite);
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
      className={`swipe-track${match ? ' is-striker' : ''}${disabled ? ' is-disabled' : ''}`}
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
          const tick = Math.floor(next / max / TICK.every);
          if (match && tick > ticks.current) buzz(TICK.pulse);
          ticks.current = tick;
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <motion.span className="swipe-fill" style={match ? { width: filled, opacity: glow } : { width: filled }} />
      <motion.span className="swipe-label" style={match ? { maskImage: wipe, WebkitMaskImage: wipe } : undefined}>
        {label}
      </motion.span>
      {sparks.map((spark) => (
        <motion.i
          key={spark.id}
          className="swipe-spark"
          style={{ left: spark.x }}
          // Up and forward, clear of the thumb, each on its own line.
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: 10 + ((spark.id * 13) % 37), y: -22 - ((spark.id * 29) % 31), opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          onAnimationComplete={() => setSparks((now) => now.filter((other) => other.id !== spark.id))}
        />
      ))}
      {match && (
        // Its own click must not reach the sheet.
        <span className="visually-hidden" aria-hidden onClick={(event) => event.stopPropagation()}>
          <input id="match-haptic" type="checkbox" tabIndex={-1} {...{ switch: '' }} />
          <label ref={toggle} htmlFor="match-haptic" />
        </span>
      )}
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
        {match && (
          <motion.span
            className="match-body"
            style={reduced ? undefined : { rotate: lean, y: judder, originX: MATCH_HEAD.x / 48, originY: MATCH_HEAD.y / 48 }}
          >
            <Match lit={lit} />
          </motion.span>
        )}
      </motion.button>
    </div>
  );
}
