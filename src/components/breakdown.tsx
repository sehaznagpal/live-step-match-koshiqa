import { Glyph } from './atoms';

export function HourMark({ kind, x, top, size }: { kind: string; x: number; top: number; size: number }) {
  return <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${kind === 'y' ? 'you' : 'opp'})`} />;
}

type HeadingProps = { side?: 'you' | 'opp'; text: string; open: boolean; onToggle: () => void };

/* the header row of the grey hour box: avatar, text, chevron */
export function HoursHeading({ side, text, open, onToggle }: HeadingProps) {
  const sides = side ? [side] : (['you', 'opp'] as const);
  return (
    <button type="button" className="heading-pills" aria-label={`${text}. Hourly breakdown`} aria-expanded={open} onClick={onToggle}>
      <span className="heading-pill">
        {sides.map((s) => (
          <img key={s} className={`side-${s}`} src={`/assets/avatar-${s}.jpg`} alt="" />
        ))}
        <span>{text}</span>
        <Glyph icon="Chevron down" />
      </span>
    </button>
  );
}
