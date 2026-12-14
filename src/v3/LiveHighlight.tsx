// How the hero shows that a player's 2× Shoe is live. One piece per variant.
import { BigFlame } from '../components/fire';

export type LiveHighlight = 'stripes' | 'chevrons' | 'flames';

/** Flames behind the bar, peeking past its top and both sides. */
export function BarFlames() {
  return (
    <span className="bar-flames" aria-hidden>
      <BigFlame className="bar-flame-top" />
      <BigFlame className="bar-flame-left" />
      <BigFlame className="bar-flame-right" />
    </span>
  );
}

/** Upward arrow stripes, 28px apart, with one spare above the bar. */
const CHEVRONS = Array.from({ length: 14 }, (_, i) => (i - 1) * 28);

/** Movement inside the bar, in a lighter tint of the player's colour. */
export function BarHighlight({ kind }: { kind: Exclude<LiveHighlight, 'flames'> }) {
  if (kind === 'stripes') return <span className="bar-live bar-stripes" aria-hidden />;
  return (
    <svg className="bar-live bar-chevrons" viewBox="0 0 124 300" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <g>
        {CHEVRONS.map((y) => (
          <path key={y} d={`M0 ${y + 18}L62 ${y}L124 ${y + 18}v14L62 ${y + 14}L0 ${y + 32}Z`} />
        ))}
      </g>
    </svg>
  );
}
