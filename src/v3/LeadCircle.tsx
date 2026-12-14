import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion';
import { countUp, leadCircle, v3 } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, sideClass, type Side } from '../components/atoms';

export type MiddleCircle = 'number' | 'gift' | 'peek' | 'pulse';

function Gap({ gap }: { gap: number }) {
  return <CountUp value={gap} fromZero delay={v3.vs.delay} format={(n) => `+${n}`} />;
}

/** The number counts to a new score, then the circle gives a small pop. */
function LeadNumber({ gap }: { gap: number }) {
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
      <Gap gap={gap} />
    </span>
  );
}

/** A gift that bounces and tilts now and then. */
function GiftLoop() {
  const reduced = useReducedMotion();
  const { scale, rotate, ...timing } = leadCircle.gift;
  return (
    <motion.span
      className="v3-lead-face"
      animate={reduced ? undefined : { scale, rotate }}
      transition={{ ...timing, repeat: Infinity }}
    >
      <span className="v3-lead-gift">
        <Glyph icon="Gift" />
      </span>
    </motion.span>
  );
}

/** The number, with a small gift that rises out of the top and tucks back in. */
function GiftPeek({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const { y, opacity, ...timing } = leadCircle.peek;
  return (
    <>
      {!reduced && (
        <motion.span
          className="v3-lead-peek"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ y, opacity }}
          transition={{ ...timing, repeat: Infinity }}
        >
          <Glyph icon="Gift" />
        </motion.span>
      )}
      <span className="v3-lead-face">
        <Gap gap={gap} />
      </span>
    </>
  );
}

/** The number, with a soft ring that pulses outward. */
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
      <span className="v3-lead-face">
        <Gap gap={gap} />
      </span>
    </>
  );
}

const variants = { number: LeadNumber, gift: GiftLoop, peek: GiftPeek, pulse: LeadPulse };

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

  const face = tied ? <span className="v3-lead-face">Tied</span> : <Variant gap={gap} />;
  const className = `v3-lead-circle ${tied ? 'is-tied' : sideClass(leader)}`;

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
