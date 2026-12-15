// v3's hour-strip marks and breakdown headings. v2 renders neither.
import { Glyph, Pressable } from './atoms';

const neutral = (x: number, size: number, top: number) => (
  <rect className="hour-neutral" x={x + size / 2 - 3} y={top + size / 2 - 3} width="6" height="6" rx="1.5" />
);

/**
 * The mark for a won or tied hour: y you won, o opponent won, t tied. `x`, `top`
 * and `size` describe the hour's square on the strip.
 */
export function HourMark({ kind, x, top, size }: { kind: string; x: number; top: number; size: number }) {
  const mine = kind === 'y';
  if (!mine && kind !== 'o') return neutral(x, size, top);
  return <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${mine ? 'you' : 'opp'})`} />;
}

type HeadingProps = { you: number; opp: number; open: boolean; onToggle: () => void };

const Chevron = ({ open }: { open: boolean }) => <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />;

const spoken = ({ you, opp }: HeadingProps) => `Hourly breakdown. You won ${you} hours, Saksham won ${opp}.`;

export function HoursHeading(props: HeadingProps) {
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
