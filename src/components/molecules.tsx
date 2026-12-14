import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { countUp, crown as crownMotion, torty } from '../motion';
import { CountUp } from './animated';
import {
  IconButton,
  LeadBar,
  Pressable,
  StatChip,
  StatusBar,
  SyncLabel,
  TimePill,
  Glyph,
  sideClass,
  type Leader,
  type Side,
  type Surface,
  type SyncStatus,
} from './atoms';

export function Avatar({
  size = 'L',
  side = 'You',
  status = 'Default',
  surface = 'Tint',
  crown = false,
  crownFrom,
}: {
  size?: 'L' | 'S';
  side?: Side;
  status?: 'Default' | 'Boosted';
  surface?: Surface;
  crown?: boolean;
  /** Previous leader, when the crown has just moved. */
  crownFrom?: Side;
}) {
  const cls = [
    'avatar',
    `avatar-${size.toLowerCase()}`,
    sideClass(side),
    `surface-${surface.toLowerCase()}`,
    status === 'Boosted' ? 'boosted' : '',
  ].join(' ');
  return (
    <span className={cls}>
      <img src={`/assets/avatar-${side === 'You' ? 'you' : 'opp'}.jpg`} alt="" />
      <span className="avatar-ring" />
      {crown && <Crown from={crownFrom} />}
    </span>
  );
}

// Figma v2 / Avatar (Size=L), "Crown" layer: 24.2 × 17.6, turned 15° and placed on the 96px photo.
const CROWN_PATH = 'M0 4.4 L6.05 9.9 L12.1 0 L18.15 9.9 L24.2 4.4 L21.45 17.6 L2.75 17.6 Z';
const CROWN_PLACE = 'matrix(0.965926 0.258819 -0.258819 0.965926 69.59 -6)';
/** Bottom centre of the shape, where it wobbles from. */
const CROWN_BASE = { x: 12.1, y: 17.6 };

/**
 * It hops in on whoever leads. After a lead change, `from` is the previous
 * leader: the crown arrives in their colour and takes the new one as it lands.
 */
function Crown({ from }: { from?: Side }) {
  const reduced = useReducedMotion();
  const { drop, wobble, recolour } = crownMotion;
  return (
    <motion.span
      className="avatar-crown"
      initial={reduced ? false : { y: drop.from, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={drop.spring}
    >
      <svg viewBox="0 0 96 96" width="96" height="96" overflow="visible" aria-label="Leader">
        <g transform={CROWN_PLACE}>
          <g transform={`translate(${CROWN_BASE.x} ${CROWN_BASE.y})`}>
            <motion.g
              style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}
              animate={reduced ? undefined : { rotate: [0, wobble.angle, 0, -wobble.angle, 0] }}
              transition={{ duration: wobble.duration, delay: wobble.delay, ease: wobble.ease, repeat: Infinity }}
            >
              <g transform={`translate(${-CROWN_BASE.x} ${-CROWN_BASE.y})`}>
                <path className="crown-shape" d={CROWN_PATH} />
                {from && !reduced && (
                  <motion.path
                    d={CROWN_PATH}
                    style={{ fill: `var(--tone-${from === 'You' ? 'you' : 'opp'}-ring)` }}
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={recolour}
                  />
                )}
              </g>
            </motion.g>
          </g>
        </g>
      </svg>
    </motion.span>
  );
}

export function Button({
  kind = 'Primary',
  label,
  onClick,
  disabled,
}: {
  kind?: 'Primary' | 'Pill primary' | 'Pill ghost' | 'Pill dark' | 'Text';
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      className={`button button-${kind.toLowerCase().replace(' ', '-')}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </Pressable>
  );
}

export function Note({ text }: { text: ReactNode }) {
  return (
    <p className="note">
      <img src="/assets/icons/note.svg" width={16} height={16} alt="" />
      <span>{text}</span>
    </p>
  );
}

export function SwipeHint({
  label = 'Swipe up for stats & hourly breakdown',
  onClick,
}: {
  label?: string;
  onClick?: () => void;
}) {
  return (
    <Pressable className="swipe-hint" aria-label={label || 'Scroll to stats'} onClick={onClick}>
      <span className="handle" />
      {label}
    </Pressable>
  );
}

/** Closed eyelids in the 312px artwork, in Torty's own skin colour. */
const EYES = [
  { cx: 115, cy: 98, rx: 24, ry: 23.5 },
  { cx: 208, cy: 82, rx: 22.5, ry: 23.5 },
].map(({ cx, cy, rx, ry }) => (
  <g key={cx}>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#c9f400" />
    <path d={`M${cx - 17} ${cy + 3}q17 13 34 0`} fill="none" stroke="#1d1d1f" strokeWidth="5" strokeLinecap="round" />
  </g>
));

/** Torty bobs, and blinks by closing two eyelids drawn over the eyes. */
function Torty() {
  const reduced = useReducedMotion();
  const { bob, blink } = torty;
  return (
    <motion.span
      className="torty"
      animate={reduced ? undefined : { y: [0, -bob.distance, 0] }}
      transition={{ duration: bob.duration, ease: bob.ease, repeat: Infinity }}
    >
      <img src="/assets/torty.png" width={78} height={78} alt="Torty" />
      {!reduced && (
        <motion.svg
          viewBox="0 0 312 312"
          width="78"
          height="78"
          aria-hidden
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{
            duration: blink.duration,
            times: [0, 0.25, 0.75, 1],
            repeat: Infinity,
            repeatDelay: blink.pause,
            delay: blink.pause,
          }}
          initial={{ opacity: 0 }}
        >
          {EYES}
        </motion.svg>
      )}
    </motion.span>
  );
}

export function TortyTip({ onClose }: { type?: 'Bubble'; onClose?: () => void }) {
  return (
    <div className="torty-tip">
      <Torty />
      <div className="torty-bubble">
        <p className="torty-title">Keep your lead safe</p>
        <p className="torty-body">Walk 1,240 more steps to stay ahead.</p>
        <Pressable className="torty-close" aria-label="Close tip" onClick={onClose}>
          <img src="/assets/icons/tip-close.svg" width={18} height={18} alt="" />
        </Pressable>
      </div>
    </div>
  );
}

export type ScoreData = {
  name: string;
  sync: SyncStatus;
  syncLabel?: string;
  points: number;
  steps: number;
  spread: number;
};

const stepsLabel = (n: number) => `${n.toLocaleString('en-US')} steps`;
const spreadLabel = (n: number) => `Spread ${n}`;

export function ScoreBlock({ side, surface = 'Tint', data }: { side: Side; surface?: Surface; data: ScoreData }) {
  // Both blocks load in reading order: sync tags, then Steps, then Spread.
  const column = side === 'You' ? 0 : 1;
  const chipDelay = (row: number) => countUp.chipDelay + (row * 2 + column) * countUp.chipStagger;
  return (
    <div className={`score-block ${sideClass(side)} surface-${surface.toLowerCase()}`}>
      <span className="score-name">{data.name}</span>
      <SyncLabel status={data.sync} label={data.syncLabel} surface={surface} order={column} />
      <p className="score-row">
        <span className="score-points">
          <CountUp value={data.points} fromZero />
        </span>
        <span className="score-unit">pts</span>
      </p>
      <div className="score-chips">
        <StatChip
          side={side}
          surface={surface}
          order={2 + column}
          label={<CountUp value={data.steps} format={stepsLabel} fromZero delay={chipDelay(0)} />}
        />
        <StatChip
          side={side}
          surface={surface}
          order={4 + column}
          label={<CountUp value={data.spread} format={spreadLabel} fromZero delay={chipDelay(1)} />}
        />
      </div>
    </div>
  );
}

export type Gap = {
  text: string;
  /** A number reads as points. */
  value: number | ReactNode;
  /** Whose colour the value takes. */
  side?: Side;
};

const points = (n: number) => `${n} pts`;

export function GapCard({
  leader = 'You',
  gap = { text: "You're ahead by", value: 147, side: 'You' },
  time = 'Default',
  timeLabel,
}: {
  leader?: Leader;
  gap?: Gap;
  time?: 'Default' | 'Urgent';
  timeLabel?: string;
}) {
  return (
    <div className="gap-card">
      <div className="gap-row">
        <p className="gap-text">
          <span>{gap.text}</span>
          <strong className={gap.side ? sideClass(gap.side) : ''}>
            {typeof gap.value === 'number' ? <CountUp value={gap.value} format={points} /> : gap.value}
          </strong>
        </p>
        <TimePill status={time} label={timeLabel} />
      </div>
      <LeadBar leader={leader} />
      <p className="gap-footer">
        <Glyph icon="Gift" />
        Playing for a Booster Card
      </p>
    </div>
  );
}

export function TopBar({
  surface = 'Tint',
  title = 'Step Match',
  onRefresh,
  spins,
  onGift,
}: {
  /** v3: a gift button in place of Refresh. */
  onGift?: () => void;
  surface?: Surface;
  title?: string;
  onRefresh?: () => void;
  spins?: number;
}) {
  return (
    <header className={`top-bar surface-${surface.toLowerCase()}`}>
      <div className="top-bar-left">
        <IconButton icon="Back" />
        <h1>{title}</h1>
      </div>
      <div className="top-bar-actions">
        {onGift ? (
          <IconButton icon="Gift" onClick={onGift} />
        ) : (
          <IconButton icon="Refresh" onClick={onRefresh} spins={spins} />
        )}
        <IconButton icon="Help" />
      </div>
    </header>
  );
}

export { StatusBar };
