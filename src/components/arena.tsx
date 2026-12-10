import { useContext, useState } from 'react';
import { opponent, you as youData } from '../data';
import { CountUp, SyncContext } from './animated';
import { LeadBar, Pressable, StatusBar, VSBadge, type Leader, type Side } from './atoms';
import { Avatar, GapCard, ScoreBlock, TopBar, type Gap, type ScoreData } from './molecules';

export type ArenaTone = 'Light' | 'Medium' | 'Dark';

export type ArenaState =
  | 'Leading'
  | 'Behind'
  | 'Tied'
  | 'Zero'
  | 'You boosted'
  | 'Opp boosted'
  | 'Spectator'
  | 'Final hour';

type ArenaData = {
  title?: string;
  you: ScoreData;
  opp: ScoreData;
  leader: Leader;
  gap: Gap;
  crown?: Side;
  boosted?: Side;
  time?: 'Default' | 'Urgent';
  timeLabel?: string;
};

const you: ScoreData = { name: 'You', sync: 'Live', ...youData };
const opp: ScoreData = { name: 'Saksham', sync: 'Stale', ...opponent.before };
const leading: ArenaData = {
  you,
  opp,
  leader: 'You',
  gap: { text: "You're ahead by", value: youData.points - opponent.before.points, side: 'You' },
  crown: 'You',
};

const states: Record<ArenaState, ArenaData> = {
  Leading: leading,
  Behind: {
    you: { ...you, points: 612, steps: 9870, spread: 38 },
    opp: { ...opp, points: 747, steps: 12210, spread: 49 },
    leader: 'Opponent',
    gap: { text: "You're behind by", value: 135, side: 'Opponent' },
    crown: 'Opponent',
  },
  Tied: {
    you: { ...you, points: 700 },
    opp: { ...opp, points: 700 },
    leader: 'Even',
    gap: { text: 'All square at', value: 700 },
  },
  Zero: {
    you: { ...you, points: 0, steps: 0, spread: 0 },
    opp: { ...opp, sync: 'Not synced', points: 0, steps: 0, spread: 0 },
    leader: 'Even',
    gap: { text: 'No steps yet.', value: 'First to move leads' },
    timeLabel: '23h 58m left',
  },
  'You boosted': { ...leading, boosted: 'You' },
  'Opp boosted': { ...leading, boosted: 'Opponent' },
  Spectator: {
    ...leading,
    title: 'Watching live',
    you: { ...you, name: 'Mrinal', sync: 'Stale', syncLabel: 'synced 4m ago' },
    gap: { text: 'Mrinal leads by', value: 147, side: 'You' },
  },
  'Final hour': { ...leading, time: 'Urgent' },
};

function Player({ side, data, crownFrom }: { side: Side; data: ArenaData; crownFrom?: Side }) {
  const score = side === 'You' ? data.you : data.opp;
  const boosted = data.boosted === side;
  return (
    <div className="arena-player">
      <Avatar
        side={side}
        crown={data.crown === side}
        crownFrom={crownFrom}
        status={boosted ? 'Boosted' : 'Default'}
      />
      <ScoreBlock side={side} data={score} />
      {boosted && (
        <span className={`boost-pill ${side === 'You' ? 'side-you' : 'side-opp'}`}>2× live · 18m left</span>
      )}
    </div>
  );
}

/** After a refresh the opponent's new numbers replace the old ones. */
function applySync(data: ArenaData): ArenaData {
  if (data.opp !== opp) return data;
  return {
    ...data,
    opp: { ...opp, ...opponent.after },
    gap: { ...data.gap, value: data.you.points - opponent.after.points },
  };
}

export function Arena({
  tone = 'Light',
  state = 'Leading',
  onRefresh,
  spins,
}: {
  tone?: ArenaTone;
  state?: ArenaState;
  onRefresh?: () => void;
  spins?: number;
}) {
  const { synced } = useContext(SyncContext);
  const data = synced ? applySync(states[state]) : states[state];
  // Remember who held the crown before, so it can recolour when the lead changes.
  const [held, setHeld] = useState<{ by?: Side; from?: Side }>({ by: data.crown });
  if (held.by !== data.crown) setHeld({ by: data.crown, from: held.by });
  return (
    <section className={`arena${data.boosted ? ' arena-boosted' : ''}`} data-tone={tone.toLowerCase()}>
      <div className="split" />
      <div className="arena-fade" />
      <StatusBar />
      <TopBar title={data.title} onRefresh={onRefresh} spins={spins} />
      <div className="arena-players">
        <Player side="You" data={data} crownFrom={held.from} />
        <div className="arena-vs">
          <VSBadge />
        </div>
        <Player side="Opponent" data={data} crownFrom={held.from} />
      </div>
      <GapCard leader={data.leader} gap={data.gap} time={data.time} timeLabel={data.timeLabel} />
    </section>
  );
}

const aheadLabel = (n: number) => `Ahead by ${n}`;

export function ArenaCollapsed({
  tone = 'Light',
  shown = true,
  onClick,
}: {
  tone?: ArenaTone;
  /** Whether the bar is on screen, so it fills and counts at that moment. */
  shown?: boolean;
  onClick?: () => void;
}) {
  const { synced } = useContext(SyncContext);
  const them = synced ? opponent.after : opponent.before;
  return (
    <section className="arena-collapsed" data-tone={tone.toLowerCase()} onClick={onClick}>
      <div className="split" />
      <StatusBar />
      <Pressable className="compact-bar" aria-label="Back to the top">
        <span className="compact-scores">
          <span className="compact-player side-you">
            <Avatar size="S" side="You" />
            <CountUp value={youData.points} fromZero start={shown} />
          </span>
          <span className="gap-pill">
            <CountUp value={youData.points - them.points} format={aheadLabel} />
          </span>
          <span className="compact-player side-opp">
            <CountUp value={them.points} fromZero start={shown} />
            <Avatar size="S" side="Opponent" />
          </span>
        </span>
        <LeadBar shown={shown} />
      </Pressable>
    </section>
  );
}
