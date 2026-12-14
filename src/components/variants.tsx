// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useEffect, useRef, useState } from 'react';

import type { ReadyStyle } from './ready';

export type ShoeVariants = {
  ready: ReadyStyle;
  from: 'centre' | 'sheet';
  /** The activation sheet's layout. */
  layout: 'stage' | 'classic';
  button: 'ignite' | 'hold' | 'tap';
  takeover: 'surge' | 'charge' | 'slam';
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

/** Marks an active Shoe's box with a moving border. `round` is the nav button's still stroke. */
export function ShoeEdge({ round = false }: { round?: boolean }) {
  const variants = useContext(ShoeVariantContext);
  if (!variants) return null;
  return <span className={`shoe-edge edge-${round ? 'stroke is-round' : 'moving'}`} aria-hidden />;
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
  disabled = false,
}: {
  disabled?: boolean;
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
    if (disabled || fired.current) return;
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
      disabled={disabled}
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
