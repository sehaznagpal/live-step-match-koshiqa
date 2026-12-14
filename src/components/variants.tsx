// v3's control-panel variants for 2× Shoes. Without the context (v2) nothing here renders.
import { createContext, useContext, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { takeover } from '../motion';

export type ShoeVariants = {
  style: 'stroke' | 'flames' | 'moving' | 'tint';
  sheet: 'hold' | 'dark' | 'count';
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

const shade = (i: number) => (i % 2 ? 'mid' : 'tip');
/** Staggers a row of flames, so they do not flicker together. */
const lag = (i: number) => ({ animationDelay: `${-((i * 0.37) % 1.4)}s` });

/** Marks an active Shoe's box. `round` is the nav button. */
export function ShoeEdge({ round = false }: { round?: boolean }) {
  const variants = useContext(ShoeVariantContext);
  if (!variants) return null;
  const places = round ? [-48, -24, 0, 24] : [0, 1, 2, 3, 4, 5, 6];
  return (
    <span className={`shoe-edge edge-${variants.style}${round ? ' is-round' : ''}`} aria-hidden>
      {variants.style === 'flames' &&
        places.map((place, i) => (
          <span key={place} className="edge-flame" style={round ? { transform: `rotate(${place}deg) translateY(-43px)` } : undefined}>
            <span className="flicker" style={lag(i)}>
              <Flame colour={shade(i)} />
            </span>
          </span>
        ))}
    </span>
  );
}

const HOLD = 1000;

/** Fills while held. Letting go early resets it; letting go once full activates. */
export function HoldButton({ label, onDone }: { label: string; onDone: () => void }) {
  const [holding, setHolding] = useState(false);
  const since = useRef<number | null>(null);
  const start = () => {
    since.current = performance.now();
    setHolding(true);
  };
  const stop = (release: boolean) => {
    const done = since.current !== null && performance.now() - since.current >= HOLD;
    since.current = null;
    setHolding(false);
    if (release && done) onDone();
  };
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  return (
    <button
      type="button"
      className={`button button-primary hold-button${holding ? ' is-holding' : ''}`}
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
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className="burst-flame" style={{ left: i * 39 - 24, height: 120 + scatter(i, 0.618) * 130 }}>
          <span className="flicker" style={lag(i)}>
            <Flame colour={shade(i)} />
          </span>
        </span>
      ))}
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

function EdgeFrame() {
  const row = (side: 'top' | 'bottom' | 'left' | 'right', count: number) =>
    Array.from({ length: count }, (_, i) => (
      <span
        key={`${side}-${i}`}
        className={`frame-flame frame-${side}`}
        style={{ [side === 'top' || side === 'bottom' ? 'left' : 'top']: `${(i / count) * 100}%` }}
      >
        <span className="flicker" style={lag(i)}>
          <Flame colour={shade(i)} />
        </span>
      </span>
    ));
  return (
    <motion.div
      className="burst-frame"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: TOTAL, times }}
    >
      {row('top', 12)}
      {row('bottom', 12)}
      {row('left', 24)}
      {row('right', 24)}
    </motion.div>
  );
}

export const takeoverEffects = { rising: RisingFlames, embers: Embers, edges: EdgeFrame };
