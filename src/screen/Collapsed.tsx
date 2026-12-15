import type { CSSProperties } from 'react';
import { CountUp } from '../components/animated';
import { LeadBar, Pressable, StatusBar } from '../components/atoms';
import { Avatar } from '../components/molecules';
import { Flame } from '../components/variants';
import { leaderOf, type Snapshot } from './data';

export function Collapsed({
  data,
  shown,
  onClick,
  youLive,
  oppLive,
}: {
  data: Snapshot;
  shown: boolean;
  onClick: () => void;

  youLive: boolean;

  oppLive: boolean;
}) {
  const leader = leaderOf(data);
  const word = leader === 'You' ? 'Ahead by' : 'Behind by';
  return (
    <section className="arena-collapsed" onClick={onClick}>
      <div className="split" style={{ '--share': `${(data.you.points / (data.you.points + data.opp.points)) * 100}%` } as CSSProperties} />
      <StatusBar />
      <Pressable className="compact-bar" aria-label="Back to the top">
        <span className="compact-scores">
          <span className="compact-player side-you">
            <Avatar side="You" />
            <CountUp value={data.you.points} fromZero start={shown} />
            {youLive && (
              <span className="compact-flame" role="img" aria-label="Your 2× Shoe live">
                <Flame colour="tip" />
              </span>
            )}
          </span>
          <span className={`gap-pill${leader === 'You' ? '' : ' gap-behind'}`}>
            <CountUp key={word} value={Math.abs(data.you.points - data.opp.points)} format={(n) => `${word} ${n}`} />
          </span>
          <span className="compact-player side-opp">
            <CountUp value={data.opp.points} fromZero start={shown} />
            {oppLive && (
              <span className="compact-flame" role="img" aria-label="2× Shoe live">
                <Flame colour="tip" />
              </span>
            )}
            <Avatar side="Opponent" />
          </span>
        </span>
        <LeadBar shown={shown} leader={leader} />
      </Pressable>
    </section>
  );
}
