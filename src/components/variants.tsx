// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export type ShoeVariants = {
  ready: 'pilot' | 'dim';
  style: 'moving' | 'stroke';
  count: 'show' | 'hide';
  button: 'ignite' | 'hold' | 'tap';
  takeover: 'ripple' | 'dash' | 'stamp';
};

export const ShoeVariantContext = createContext<ShoeVariants | null>(null);

/** A small flat flame, pointing up. */
export function Flame({ colour }: { colour: 'mid' | 'tip' }) {
  return (
    <svg viewBox="0 0 150 200" preserveAspectRatio="none" aria-hidden>
      <path
        d="M75 0C82.5 32.5 110 50 127.5 82.5C145 115 147.5 152.5 130 175C115 192.5 97.5 200 75 200C52.5 200 35 192.5 20 175C2.5 152.5 5 117.5 22.5 90C32.5 75 45 67.5 50 47.5C60 62.5 62.5 72.5 65 82.5C72.5 55 77.5 30 75 0Z"
        fill={`var(--fire-${colour})`}
      />
    </svg>
  );
}

/** Marks an active Shoe's box. `round` is the nav button, always the fire stroke. */
export function ShoeEdge({ round = false }: { round?: boolean }) {
  const variants = useContext(ShoeVariantContext);
  if (!variants) return null;
  return <span className={`shoe-edge edge-${round ? 'stroke is-round' : variants.style}`} aria-hidden />;
}

const HOLD = 1000;

/**
 * Fills while held. Letting go early resets it. Letting go once full activates,
 * or with `ignite` the fill is fire and it activates as soon as it is full.
 */
export function HoldButton({
  label,
  onDone,
  ignite = false,
  onHold,
}: {
  label: string;
  onDone: () => void;
  ignite?: boolean;
  onHold?: (holding: boolean) => void;
}) {
  const [holding, setHolding] = useState(false);
  const since = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fired = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => {
    if (fired.current) return;
    since.current = performance.now();
    setHolding(true);
    onHold?.(true);
    if (!ignite) return;
    timer.current = setTimeout(() => {
      fired.current = true;
      onDone();
    }, HOLD);
  };
  const stop = (release: boolean) => {
    clearTimeout(timer.current);
    if (fired.current || since.current === null) return;
    const done = performance.now() - since.current >= HOLD;
    since.current = null;
    setHolding(false);
    onHold?.(false);
    if (release && done && !ignite) onDone();
  };
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  return (
    <button
      type="button"
      className={`button button-primary hold-button${ignite ? ' is-ignite' : ''}${holding ? ' is-holding' : ''}`}
      onPointerDown={start}
      onPointerUp={() => stop(true)}
      onPointerLeave={() => stop(false)}
      onPointerCancel={() => stop(false)}
      onKeyDown={(event) => {
        if (!isKey(event.key)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => isKey(event.key) && stop(true)}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className="hold-fill" />
      <span className="hold-label">{label}</span>
    </button>
  );
}

/** A ring in your colour, out from the Shoe button across the screen. */
function Ripple() {
  return (
    <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
      <motion.circle
        cx="197"
        cy="768"
        fill="none"
        stroke="var(--you)"
        strokeWidth="5"
        initial={{ r: 38, opacity: 1 }}
        animate={{ r: 860, opacity: [1, 1, 0] }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** A few speed lines trailing the shoe as it dashes in. */
function SpeedLines() {
  return (
    <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
      {[282, 306, 330, 356].map((y, i) => (
        <motion.path
          key={y}
          d={`M${i % 2 ? 58 : 34} ${y}h${i % 2 ? 52 : 70}`}
          stroke="#d2d2d7"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ x: -220, opacity: 0 }}
          animate={{ x: 0, opacity: [0, 1, 0] }}
          transition={{ duration: 0.6, delay: i * 0.03, ease: 'easeOut' }}
        />
      ))}
    </svg>
  );
}

/** A small puff of dust where the shoe lands. */
function Dust() {
  return (
    <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
      {[-3, -2, -1, 1, 2, 3].map((side) => (
        <motion.circle
          key={side}
          cx={197 + side * 20}
          cy="382"
          r={11 - Math.abs(side) * 2}
          fill="#d2d2d7"
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: side * 18, y: -Math.abs(side) * 5, opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.55, delay: 0.28, ease: 'easeOut' }}
        />
      ))}
    </svg>
  );
}

export const takeoverEffects = { ripple: Ripple, dash: SpeedLines, stamp: Dust };
