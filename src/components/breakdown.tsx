import { motion } from 'framer-motion';
import { disclose } from '../motion';
import { Glyph, Pressable } from './atoms';

export function HourMark({ kind, x, top, size }: { kind: string; x: number; top: number; size: number }) {
  return <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${kind === 'y' ? 'you' : 'opp'})`} />;
}

type HeadingProps = { side?: 'you' | 'opp'; tint?: 'you' | 'opp'; text: string; open: boolean; wide: boolean; onToggle: () => void };

const Chevron = ({ open }: { open: boolean }) => <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />;

export function HoursHeading({ side, tint, text, open, wide, onToggle }: HeadingProps) {
  const sides = side ? [side] : (['you', 'opp'] as const);
  return (
    <Pressable className="heading-pills" aria-label={`${text}. Hourly breakdown`} aria-expanded={open} onClick={onToggle}>
      <motion.span
        className={`heading-pill ${open ? 'is-open' : tint ? `side-${tint}` : 'is-level'}`}
        initial={false}
        animate={{ width: wide ? '100%' : 'auto' }}
        transition={disclose}
      >
        {sides.map((s) => (
          <img key={s} className={`side-${s}`} src={`/assets/avatar-${s}.jpg`} alt="" />
        ))}
        <span>{text}</span>
        <Chevron open={open} />
      </motion.span>
    </Pressable>
  );
}
