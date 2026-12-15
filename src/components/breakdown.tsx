import { Glyph, Pressable } from './atoms';

export function HourMark({ kind, x, top, size }: { kind: string; x: number; top: number; size: number }) {
  return <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${kind === 'y' ? 'you' : 'opp'})`} />;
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
