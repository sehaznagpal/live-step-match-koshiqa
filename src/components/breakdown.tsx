// v3's hour-strip marks and breakdown headings. v2 renders neither.
import { Glyph, Pressable } from './atoms';

export type HourWhose = 'mine' | 'mine-grey' | 'both';
export type HourMarkShape = 'square' | 'crown' | 'gold' | 'square-crown';
export type BreakdownHeading = 'scoreline' | 'pills';

/** Flat crown, 10.6 wide and 8 tall, from its top-left corner. */
const CROWN = 'M0 2L2.65 4.5L5.3 0L7.95 4.5L10.6 2L9.4 8H1.2Z';

/** A yellow gold, with a darker edge so it reads on white. */
const GOLD = { fill: '#ffd54a', line: '#a66f00' };

const neutral = (x: number, size: number, top: number) => (
  <rect className="hour-neutral" x={x + size / 2 - 3} y={top + size / 2 - 3} width="6" height="6" rx="1.5" />
);

/**
 * The mark for a won or tied hour: y you won, o opponent won, t tied. In
 * `mine-grey` theirs is a grey square. `x`, `top` and `size` describe the hour's
 * square on the strip.
 */
export function HourMark({
  whose,
  shape,
  kind,
  x,
  top,
  size,
}: {
  whose: HourWhose;
  shape: HourMarkShape;
  kind: string;
  x: number;
  top: number;
  size: number;
}) {
  const mine = kind === 'y';
  if ((!mine && kind !== 'o') || (whose === 'mine-grey' && !mine)) return neutral(x, size, top);
  const colour = `var(--${mine ? 'you' : 'opp'})`;
  const square = <rect x={x} y={top} width={size} height={size} rx="2.5" fill={colour} />;
  const crown = (y: number, gold: boolean) => (
    <path
      d={CROWN}
      transform={`translate(${x} ${y})`}
      fill={gold ? GOLD.fill : colour}
      stroke={gold ? GOLD.line : undefined}
      strokeWidth={gold ? 0.8 : undefined}
      strokeLinejoin="round"
    />
  );
  if (shape === 'square') return square;
  if (shape === 'crown' || shape === 'gold') return crown(top + 1.3, shape === 'gold');
  return (
    <>
      {square}
      {crown(top - 10, true)}
    </>
  );
}

type HeadingProps = { you: number; opp: number; open: boolean; onToggle: () => void };

const Chevron = ({ open }: { open: boolean }) => <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />;

const spoken = ({ you, opp }: HeadingProps) => `Hourly breakdown. You won ${you} hours, Saksham won ${opp}.`;

function Scoreline(props: HeadingProps) {
  const { you, opp, open, onToggle } = props;
  return (
    <Pressable className="heading-scoreline" aria-label={spoken(props)} aria-expanded={open} onClick={onToggle}>
      <img className="side-you" src="/assets/avatar-you.jpg" alt="" />
      <span>Hours won</span>
      <strong>
        <b className="side-you">{you}</b> : <b className="side-opp">{opp}</b>
      </strong>
      <img className="side-opp" src="/assets/avatar-opp.jpg" alt="" />
      <Chevron open={open} />
    </Pressable>
  );
}

function Pills(props: HeadingProps) {
  const { you, opp, open, onToggle } = props;
  const pill = (side: 'you' | 'opp', count: number) => (
    <span className={`heading-pill side-${side}`}>
      <img className={`side-${side}`} src={`/assets/avatar-${side}.jpg`} alt="" />
      <b>{count}</b>
      <small>{count === 1 ? 'hr' : 'hrs'}</small>
    </span>
  );
  return (
    <Pressable className="heading-pills" aria-label={spoken(props)} aria-expanded={open} onClick={onToggle}>
      <span>Hours won</span>
      {pill('you', you)}
      {pill('opp', opp)}
      <Chevron open={open} />
    </Pressable>
  );
}

export const breakdownHeadings = { scoreline: Scoreline, pills: Pills };
