import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion';
import { countUp, leadCircle, v3 } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, sideClass, type Side } from '../components/atoms';

export type MiddleCircle = 'badge' | 'peek' | 'split' | 'pulse';

function Gap({ gap }: { gap: number }) {
  return <CountUp value={gap} fromZero delay={v3.vs.delay} format={(n) => `+${n}`} />;
}

/** The number counts to a new score, then the circle gives a small pop. */
function Face({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const last = useRef(gap);
  useEffect(() => {
    if (last.current === gap) return;
    last.current = gap;
    if (reduced) return;
    animate(scope.current, { scale: leadCircle.pop.scale }, { duration: leadCircle.pop.duration, delay: countUp.duration });
  }, [gap]);
  return (
    <span className="v3-lead-face" ref={scope}>
      {gap === 0 ? 'Tied' : <Gap gap={gap} />}
    </span>
  );
}

/** A small gift on the circle's corner that pops now and then. */
function GiftBadge() {
  const reduced = useReducedMotion();
  const { scale, ...timing } = leadCircle.badge;
  return (
    <motion.span
      className="v3-lead-badge"
      aria-hidden
      animate={reduced ? undefined : { scale }}
      transition={{ ...timing, repeat: Infinity }}
    >
      <Glyph icon="Gift" />
    </motion.span>
  );
}

function NumberBadge({ gap }: { gap: number }) {
  return (
    <>
      <Face gap={gap} />
      <GiftBadge />
    </>
  );
}

/** The number, with a gift peeking over the top that rises out now and then. */
function GiftPeek({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const { rest, y, ...timing } = leadCircle.peek;
  return (
    <>
      <motion.span
        className="v3-lead-peek"
        aria-hidden
        initial={{ y: rest }}
        animate={{ y: reduced ? rest : y }}
        transition={reduced ? undefined : { ...timing, repeat: Infinity }}
      >
        <Glyph icon="Gift" />
      </motion.span>
      <Face gap={gap} />
    </>
  );
}

/** One pill: the number, a thin divider, the gift. */
function SplitChip({ gap }: { gap: number }) {
  return (
    <>
      <Face gap={gap} />
      <span className="v3-lead-divider" aria-hidden />
      <span className="v3-lead-split-gift">
        <Glyph icon="Gift" />
      </span>
    </>
  );
}

/** The number with a soft ring that pulses outward, and the gift badge. */
function LeadPulse({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const { scale, opacity, ...timing } = leadCircle.pulse;
  return (
    <>
      {!reduced && (
        <motion.span
          className="v3-lead-ring"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ scale, opacity }}
          transition={{ ...timing, repeat: Infinity }}
        />
      )}
      <Face gap={gap} />
      <GiftBadge />
    </>
  );
}

const variants: Record<MiddleCircle, (props: { gap: number }) => ReactNode> = {
  badge: NumberBadge,
  peek: GiftPeek,
  split: SplitChip,
  pulse: LeadPulse,
};

/**
 * The gap between the two players, in the leader's colour. With `onPrize` it is a
 * button: a tap shows what you are playing for.
 */
export function LeadCircle({
  leader,
  gap,
  variant,
  onPrize,
}: {
  leader: Side;
  gap: number;
  variant: MiddleCircle;
  onPrize?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const tied = gap === 0;
  const Variant = variants[variant];
  const label = tied ? 'Scores are tied' : `${leader === 'You' ? 'You lead' : 'Saksham leads'} by ${gap} points`;

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const face = <Variant gap={gap} />;
  const className = `v3-lead-circle is-${variant} ${tied ? 'is-tied' : sideClass(leader)}`;

  return (
    <span className="v3-lead-anchor" ref={root}>
      {onPrize ? (
        <button type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
          {face}
        </button>
      ) : (
        <span className={className} role="img" aria-label={label}>
          {face}
        </span>
      )}
      <AnimatePresence>
        {open && onPrize && (
          <motion.span
            className="v3-lead-tip"
            initial={{ opacity: 0, y: 4, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, x: '-50%' }}
            transition={{ duration: 0.2 }}
          >
            Playing for a{' '}
            <button
              type="button"
              className="v3-link"
              onClick={() => {
                setOpen(false);
                onPrize();
              }}
            >
              Booster Card
            </button>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
