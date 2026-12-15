// The v2 collapsed summary, fed with v3's numbers so a lead change shows here too.
import type { CSSProperties } from 'react';
import { CountUp } from '../components/animated';
import { LeadBar, Pressable, StatusBar } from '../components/atoms';
import { Avatar } from '../components/molecules';
import { Flame } from '../components/variants';
import { leaderOf, type Snapshot } from './data';

export function CollapsedV3({
  data,
  shown,
  onClick,
  youLive,
  oppLive,
}: {
  data: Snapshot;
  shown: boolean;
  onClick: () => void;
  /** Your 2× Shoe is live. */
  youLive: boolean;
  /** Saksham's 2× Shoe is live. */
  oppLive: boolean;
}) {
  const leader = leaderOf(data);
  const word = leader === 'You' ? 'Ahead by' : 'Behind by';
  return (
    <section className="arena-collapsed" data-tone="light" onClick={onClick}>
      {/* The diagonal sits at your share of the two scores. */}
      <div className="split" style={{ '--share': `${(data.you.points / (data.you.points + data.opp.points)) * 100}%` } as CSSProperties} />
      <StatusBar />
      <Pressable className="compact-bar" aria-label="Back to the top">
        <span className="compact-scores">
          <span className="compact-player side-you">
            <Avatar size="S" side="You" />
            <CountUp value={data.you.points} fromZero start={shown} />
            {youLive && (
              <span className="compact-flame" role="img" aria-label="Your 2× Shoe live">
                <Flame colour="tip" />
              </span>
            )}
          </span>
          <span className={`gap-pill${leader === 'You' ? '' : ' v3-gap-behind'}`}>
            <CountUp key={word} value={Math.abs(data.you.points - data.opp.points)} format={(n) => `${word} ${n}`} />
          </span>
          <span className="compact-player side-opp">
            <CountUp value={data.opp.points} fromZero start={shown} />
            {oppLive && (
              <span className="compact-flame" role="img" aria-label="2× Shoe live">
                <Flame colour="tip" />
              </span>
            )}
            <Avatar size="S" side="Opponent" />
          </span>
        </span>
        <LeadBar shown={shown} leader={leader} />
      </Pressable>
    </section>
  );
}
