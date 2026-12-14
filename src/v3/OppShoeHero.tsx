// How the hero shows that Saksham's 2× Shoe is live. One piece per variant.
import { BigFlame } from '../components/fire';

export type OppInHero = 'ring' | 'bars' | 'tag';

/** A large flame behind the avatar, with a 2× badge on its corner. */
export function AvatarFlames() {
  return (
    <>
      <BigFlame className="opp-ring" />
      <span className="opp-badge">2×</span>
    </>
  );
}

/** A large flame rising off the top of the bar. */
export function BarFlames() {
  return <BigFlame className="opp-bar-flames" />;
}

/** A chip beside the points. */
export function ScoreTag() {
  return <span className="opp-tag">2×</span>;
}
