// How the hero shows that Saksham's 2× Shoe is live. One piece per variant.
import { Flame } from '../components/variants';

export type OppInHero = 'ring' | 'bars' | 'tag';

const flames = (count: number, place?: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => (
    <span key={i} className="opp-flame" style={place && { transform: place(i) }}>
      <span className="flicker" style={{ animationDelay: `${-((i * 0.37) % 1.4)}s` }}>
        <Flame colour={i % 2 ? 'mid' : 'tip'} />
      </span>
    </span>
  ));

/** A flame ring round the avatar, with a 2× badge on its corner. */
export function AvatarFlames() {
  return (
    <>
      <span className="opp-ring" aria-hidden>
        {flames(14, (i) => `rotate(${(i * 360) / 14}deg) translateY(-39px)`)}
      </span>
      <span className="opp-badge">2×</span>
    </>
  );
}

/** Flames along the top edge of the bar. */
export function BarFlames() {
  return (
    <span className="opp-bar-flames" aria-hidden>
      {flames(8)}
    </span>
  );
}

/** A chip beside the points. */
export function ScoreTag() {
  return <span className="opp-tag">2×</span>;
}
