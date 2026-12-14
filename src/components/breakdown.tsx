// v3's hour-strip marks and breakdown headings. v2 renders neither.
import { Glyph, Pressable } from './atoms';

export type HourWinners = 'crown' | 'mine' | 'all' | 'gold';
export type BreakdownHeading = 'scoreline' | 'pills' | 'tug';

/** Flat crown, 10.6 wide and 8 tall, from its top-left corner. */
const CROWN = 'M0 2L2.65 4.5L5.3 0L7.95 4.5L10.6 2L9.4 8H1.2Z';

const neutral = (x: number, size: number, top: number) => (
  <rect className="hour-neutral" x={x + size / 2 - 3} y={top + size / 2 - 3} width="6" height="6" rx="1.5" />
);

/**
 * The mark for a played, synced hour: y you won, o opponent won, t tied.
 * `x`, `top` and `size` describe the hour's square on the strip.
 */
export function HourMark({ winners, kind, x, top, size }: { winners: HourWinners; kind: string; x: number; top: number; size: number }) {
  const square = (side: 'you' | 'opp') => <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${side})`} />;
  if (kind !== 'y' && kind !== 'o') return neutral(x, size, top);
  const mine = kind === 'y';
  if (winners === 'crown') {
    return mine ? <path d={CROWN} transform={`translate(${x} ${top + 1.3})`} fill="var(--you)" /> : neutral(x, size, top);
  }
  if (winners === 'mine') return mine ? square('you') : neutral(x, size, top);
  return (
    <>
      {square(mine ? 'you' : 'opp')}
      {winners === 'gold' && mine && <path d={CROWN} transform={`translate(${x} ${top - 10})`} fill="var(--fire-core)" />}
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
      <img src="/assets/avatar-you.jpg" alt="" />
      <span>Hours won</span>
      <strong>
        <b className="side-you">{you}</b> : <b className="side-opp">{opp}</b>
      </strong>
      <img src="/assets/avatar-opp.jpg" alt="" />
      <Chevron open={open} />
    </Pressable>
  );
}

function Pills(props: HeadingProps) {
  const { you, opp, open, onToggle } = props;
  return (
    <Pressable className="heading-pills" aria-label={spoken(props)} aria-expanded={open} onClick={onToggle}>
      <span className="heading-pill side-you">You won {you}</span>
      <span className="heading-pill side-opp">Saksham won {opp}</span>
      <Chevron open={open} />
    </Pressable>
  );
}

function TugBar(props: HeadingProps) {
  const { you, opp, open, onToggle } = props;
  const hrs = (n: number) => `${n} ${n === 1 ? 'hr' : 'hrs'}`;
  return (
    <Pressable className="heading-tug" aria-label={spoken(props)} aria-expanded={open} onClick={onToggle}>
      <span className="side-you">{hrs(you)}</span>
      <span className="heading-tug-bar">
        <span style={{ flexGrow: you, background: 'var(--you)' }} />
        <span style={{ flexGrow: opp, background: 'var(--opp)' }} />
      </span>
      <span className="side-opp">{hrs(opp)}</span>
      <Chevron open={open} />
    </Pressable>
  );
}

export const breakdownHeadings = { scoreline: Scoreline, pills: Pills, tug: TugBar };
