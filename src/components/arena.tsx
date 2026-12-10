import { LeadBar, StatusBar, VSBadge, type Leader, type Side } from './atoms';
import { Avatar, GapCard, ScoreBlock, TopBar, type Gap, type ScoreData } from './molecules';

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

const you: ScoreData = { name: 'You', sync: 'Live', points: '794', steps: '12,832 steps', spread: 'Spread 52' };
const opp: ScoreData = { name: 'Saksham', sync: 'Stale', points: '647', steps: '10,650 steps', spread: 'Spread 40' };
const leading: ArenaData = {
  you,
  opp,
  leader: 'You',
  gap: { text: "You're ahead by", value: '147 pts', side: 'You' },
  crown: 'You',
};

const states: Record<ArenaState, ArenaData> = {
  Leading: leading,
  Behind: {
    you: { ...you, points: '612', steps: '9,870 steps', spread: 'Spread 38' },
    opp: { ...opp, points: '747', steps: '12,210 steps', spread: 'Spread 49' },
    leader: 'Opponent',
    gap: { text: "You're behind by", value: '135 pts', side: 'Opponent' },
    crown: 'Opponent',
  },
  Tied: {
    you: { ...you, points: '700' },
    opp: { ...opp, points: '700' },
    leader: 'Even',
    gap: { text: 'All square at', value: '700 pts' },
  },
  Zero: {
    you: { ...you, points: '0', steps: '0 steps', spread: 'Spread 0' },
    opp: { ...opp, sync: 'Not synced', points: '0', steps: '0 steps', spread: 'Spread 0' },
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
    gap: { text: 'Mrinal leads by', value: '147 pts', side: 'You' },
  },
  'Final hour': { ...leading, time: 'Urgent' },
};

function Player({ side, data }: { side: Side; data: ArenaData }) {
  const score = side === 'You' ? data.you : data.opp;
  const boosted = data.boosted === side;
  return (
    <div className="arena-player">
      <Avatar side={side} crown={data.crown === side} status={boosted ? 'Boosted' : 'Default'} />
      <ScoreBlock side={side} data={score} />
      {boosted && (
        <span className={`boost-pill ${side === 'You' ? 'side-you' : 'side-opp'}`}>2× live · 18m left</span>
      )}
    </div>
  );
}

export function Arena({ state = 'Leading' }: { tone?: 'Light'; state?: ArenaState }) {
  const data = states[state];
  return (
    <section className={`arena${data.boosted ? ' arena-boosted' : ''}`}>
      <div className="split" />
      <div className="arena-fade" />
      <StatusBar />
      <TopBar title={data.title} />
      <div className="arena-players">
        <Player side="You" data={data} />
        <div className="arena-vs">
          <VSBadge />
        </div>
        <Player side="Opponent" data={data} />
      </div>
      <GapCard leader={data.leader} gap={data.gap} time={data.time} timeLabel={data.timeLabel} />
    </section>
  );
}

export function ArenaCollapsed({
  shown = true,
  onClick,
}: {
  tone?: 'Light';
  /** Whether the bar is on screen, so its lead bar fills at that moment. */
  shown?: boolean;
  onClick?: () => void;
}) {
  return (
    <section className="arena-collapsed" onClick={onClick}>
      <div className="split" />
      <StatusBar />
      <button type="button" className="compact-bar" aria-label="Back to the top">
        <span className="compact-scores">
          <span className="compact-player side-you">
            <Avatar size="S" side="You" />
            794
          </span>
          <span className="gap-pill">Ahead by 147</span>
          <span className="compact-player side-opp">
            647
            <Avatar size="S" side="Opponent" />
          </span>
        </span>
        <LeadBar shown={shown} />
      </button>
    </section>
  );
}
