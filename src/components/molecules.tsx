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
      {crown && (
        <svg className="avatar-crown" viewBox="0 0 29 24" width="29" height="24" aria-label="Leader">
          <use href="/assets/crown.svg#crown" width="29" height="24" />
        </svg>
      )}
    </span>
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

export function TortyTip(_props: { type?: 'Bubble' }) {
  return (
    <div className="torty-tip">
      <img className="torty" src="/assets/torty.png" width={78} height={78} alt="Torty" />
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
  points: string;
  steps: string;
  spread: string;
};

export function ScoreBlock({ side, surface = 'Tint', data }: { side: Side; surface?: Surface; data: ScoreData }) {
  return (
    <div className={`score-block ${sideClass(side)} surface-${surface.toLowerCase()}`}>
      <span className="score-name">{data.name}</span>
      <SyncLabel status={data.sync} label={data.syncLabel} surface={surface} />
      <p className="score-row">
        <span className="score-points">{data.points}</span>
        <span className="score-unit">pts</span>
      </p>
      <div className="score-chips">
        <StatChip side={side} surface={surface} label={data.steps} />
        <StatChip side={side} surface={surface} label={data.spread} />
      </div>
    </div>
  );
}

export type Gap = {
  text: string;
  value: string;
  /** Whose colour the value takes. */
  side?: Side;
};

export function GapCard({
  leader = 'You',
  gap = { text: "You're ahead by", value: '147 pts', side: 'You' },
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
          <strong className={gap.side ? sideClass(gap.side) : ''}>{gap.value}</strong>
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

export function TopBar({ surface = 'Tint', title = 'Step Match' }: { surface?: Surface; title?: string }) {
  return (
    <header className={`top-bar surface-${surface.toLowerCase()}`}>
      <div className="top-bar-left">
        <IconButton icon="Back" />
        <h1>{title}</h1>
      </div>
      <div className="top-bar-actions">
        <IconButton icon="Refresh" />
        <IconButton icon="Help" />
      </div>
    </header>
  );
}

export { StatusBar };
