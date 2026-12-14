// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { takeover } from '../motion';
import { BigFlame } from './fire';

export type ShoeVariants = {
  style: 'stroke' | 'flames' | 'moving' | 'tint';
  sheet: 'ignite' | 'hold' | 'count';
  takeover: 'rising' | 'embers' | 'edges';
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

/** Marks an active Shoe's box. `round` is the nav button, which has its flame already. */
export function ShoeEdge({ round = false }: { round?: boolean }) {
  const variants = useContext(ShoeVariantContext);
  if (!variants) return null;
  return (
    <span className={`shoe-edge edge-${variants.style}${round ? ' is-round' : ''}`} aria-hidden>
      {variants.style === 'flames' && !round && <BigFlame className="edge-flame" />}
    </span>
  );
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

const TOTAL = takeover.enter + takeover.hold + takeover.exit;
/** Fade in, stay, fade out over the whole takeover. */
const times = [0, takeover.enter / TOTAL, (takeover.enter + takeover.hold) / TOTAL, 1];

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

function RisingFlames() {
  return (
    <motion.div
      className="burst-rising"
      initial={{ y: '100%', opacity: 0 }}
      animate={{ y: ['100%', '0%', '0%', '-8%'], opacity: [0, 1, 1, 0] }}
      transition={{ duration: TOTAL, times, ease: 'easeOut' }}
    >
      <BigFlame className="burst-flame" />
    </motion.div>
  );
}

function Embers() {
  return (
    <>
      {Array.from({ length: 36 }, (_, i) => {
        const size = 4 + scatter(i, 0.733) * 6;
        const style: CSSProperties = {
          left: scatter(i, 0.618) * 385,
          top: 140 + scatter(i, 0.414) * 710,
          width: size,
          height: size,
          background: `var(--fire-${['core', 'mid', 'tip'][i % 3]})`,
        };
        return (
          <motion.span
            key={i}
            className="ember"
            style={style}
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 1, 0], x: (scatter(i, 0.271) - 0.5) * 60, y: -(120 + scatter(i, 0.577) * 200) }}
            transition={{ duration: TOTAL, times, ease: 'linear', opacity: { duration: TOTAL, times } }}
          />
        );
      })}
    </>
  );
}

/** One large flame in from each edge. */
function EdgeFrame() {
  return (
    <motion.div
      className="burst-frame"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: TOTAL, times }}
    >
      {['top', 'bottom', 'left', 'right'].map((side) => (
        <span key={side} className={`frame-flame frame-${side}`}>
          <BigFlame className="frame-fire" />
        </span>
      ))}
    </motion.div>
  );
}

export const takeoverEffects = { rising: RisingFlames, embers: Embers, edges: EdgeFrame };
