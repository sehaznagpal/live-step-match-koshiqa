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
}: {
  size?: 'L' | 'S';
  side?: Side;
  status?: 'Default' | 'Boosted';
  surface?: Surface;
  crown?: boolean;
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
      {crown && <Crown />}
    </span>
  );
}

function Crown() {
  const reduced = useReducedMotion();
  const { drop, wobble } = crownMotion;
  return (
    <motion.span
      className="avatar-crown"
      initial={reduced ? false : { y: drop.from, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={drop.spring}
    >
      <motion.svg
        viewBox="0 0 29 24"
        width="29"
        height="24"
        aria-label="Leader"
        overflow="visible"
        style={{ originX: 0.5, originY: 1 }}
        animate={reduced ? undefined : { rotate: [0, wobble.angle, 0, -wobble.angle, 0] }}
        transition={{ duration: wobble.duration, delay: wobble.delay, ease: wobble.ease, repeat: Infinity }}
      >
        <use href="/assets/crown.svg#crown" width="29" height="24" />
      </motion.svg>
    </motion.span>
  );
}

export function Button({
  kind = 'Primary',
  label,
  onClick,
}: {
  kind?: 'Primary' | 'Pill primary' | 'Pill ghost' | 'Pill dark' | 'Text';
  label: string;
  onClick?: () => void;
}) {
  return (
    <Pressable className={`button button-${kind.toLowerCase().replace(' ', '-')}`} onClick={onClick}>
      {label}
    </Pressable>
  );
}

export function Note({ text }: { text: string }) {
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
    <Pressable className="swipe-hint" onClick={onClick}>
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

export function TortyTip(_props: { type?: 'Bubble' }) {
  return (
    <div className="torty-tip">
      <Torty />
      <div className="torty-bubble">
        <p className="torty-title">Keep your lead safe</p>
        <p className="torty-body">Walk 1,240 more steps to stay ahead.</p>
        <Pressable className="torty-close" aria-label="Close tip">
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
}: {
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
        <IconButton icon="Refresh" onClick={onRefresh} spins={spins} />
        <IconButton icon="Help" />
      </div>
    </header>
  );
}

export { StatusBar };
