// How the hero shows that a player's 2× Shoe is live. One piece per variant.
import { BigFlame } from '../components/fire';

export type LiveHighlight = 'stripes' | 'chevrons' | 'shimmer' | 'ring';

/** A large flame behind the avatar. */
export function AvatarFlames() {
  return <BigFlame className="opp-ring" />;
}

/** Movement inside the bar, in a lighter tint of the player's colour. */
export function BarHighlight({ kind }: { kind: Exclude<LiveHighlight, 'ring'> }) {
  return (
    <span className={`bar-live bar-${kind}`} aria-hidden>
      {kind === 'chevrons' && [0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${-i * 2}s` }} />)}
    </span>
  );
}
