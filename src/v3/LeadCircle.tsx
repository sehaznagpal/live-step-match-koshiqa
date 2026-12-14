import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useAnimate, useReducedMotion } from 'framer-motion';
import { countUp, leadCircle, v3 } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, sideClass, type Side } from '../components/atoms';

export type LeadShape = 'circle' | 'coin' | 'pointer';
export type LeadGift = 'badge' | 'jump' | 'split';

function Gap({ gap }: { gap: number }) {
  return <CountUp value={gap} fromZero delay={v3.vs.delay} format={(n) => `+${n}`} />;
}

/** Runs `keyframes` on an element each time the lead changes. */
function useOnLeadChange(gap: number, keyframes: Record<string, number[]>, duration: number, delay = 0) {
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const last = useRef(gap);
  useEffect(() => {
    if (last.current === gap) return;
    last.current = gap;
    if (!reduced) animate(scope.current, keyframes, { duration, delay });
  }, [gap]);
  return scope;
}

/** The number counts to a new score, then the circle gives a small pop. */
function Circle({ gap }: { gap: number }) {
  const scope = useOnLeadChange(gap, { scale: leadCircle.pop.scale }, leadCircle.pop.duration, countUp.duration);
  return (
    <span className="v3-lead-round" ref={scope}>
      {gap === 0 ? 'Tied' : <Gap gap={gap} />}
    </span>
  );
}

/** A flat coin that spins once when the lead changes. */
function Coin({ gap }: { gap: number }) {
  const scope = useOnLeadChange(gap, { rotateY: [0, 360] }, leadCircle.spin);
  return (
    <span className="v3-lead-round v3-lead-coin" ref={scope}>
      {gap === 0 ? 'Tied' : <Gap gap={gap} />}
    </span>
  );
}

const TAIL = 10;

/**
 * A pill and its tail as one outline. The tail points left; `flip` mirrors it.
 * `width` is the pill's, without the tail.
 */
function PointerShape({ width, flip, tail }: { width: number; flip: boolean; tail: boolean }) {
  const left = TAIL + 16;
  const right = TAIL + width - 16;
  const start = tail
    ? `C19.5 31 14.5 27.5 12.2 22.4C10.5 19.6 6.5 18.4 3 17.8C1.2 17.4 1.2 14.6 3 14.2C6.5 13.6 10.5 12.4 12.2 9.6C14.5 4.5 19.5 1 ${left} 1Z`
    : `C17.7 31 ${TAIL + 1} 24.3 ${TAIL + 1} 16S17.7 1 ${left} 1Z`;
  return (
    <svg className="v3-lead-outline" width={width + TAIL} height="32" viewBox={`0 0 ${width + TAIL} 32`} aria-hidden>
      <path
        d={`M${left} 1H${right}C${right + 8.3} 1 ${right + 15} 7.7 ${right + 15} 16S${right + 8.3} 31 ${right} 31H${left}${start}`}
        transform={flip ? `translate(${width + TAIL} 0) scale(-1 1)` : undefined}
      />
    </svg>
  );
}

/** "+147 pts" in a pill whose tail points to the leader's bar. */
function Pointer({ gap, leader, split }: { gap: number; leader: Side; split: boolean }) {
  const width = split ? 108 : 80;
  const you = leader === 'You';
  const tail = gap !== 0;
  return (
    <span className={`v3-lead-pointer ${you || !tail ? 'tail-left' : 'tail-right'}`} style={{ width: width + TAIL }}>
      <PointerShape width={width} flip={!you && tail} tail={tail} />
      <span className="v3-lead-points">
        {gap === 0 ? (
          'Tied'
        ) : (
          <>
            <Gap gap={gap} />
            <small>pts</small>
          </>
        )}
      </span>
      {split && <Compartment />}
    </span>
  );
}

/** The gift attached on the right, behind a thin divider. */
function Compartment() {
  return (
    <span className="v3-lead-compartment" aria-hidden>
      <Glyph icon="Gift" />
    </span>
  );
}

/** A small gift on the top-right corner that pops now and then. */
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

/** Hidden behind the shape until it pops out of the top. */
function GiftJump({ height }: { height: number }) {
  const reduced = useReducedMotion();
  const { peak, bounce, opacity, times, ...timing } = leadCircle.jump;
  if (reduced) return null;
  // Resting is just on top of the shape.
  const rest = -22;
  const y = [0, -peak * height, rest, rest - bounce * height, rest, rest, 0];
  return (
    <motion.span
      className="v3-lead-jump"
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ y, opacity }}
      transition={{ ...timing, times, ease: 'easeInOut', repeat: Infinity }}
    >
      <Glyph icon="Gift" />
    </motion.span>
  );
}

/** The gap between the two players, in the leader's colour. A tap opens the Booster Card. */
export function LeadCircle({
  leader,
  gap,
  shape,
  gift,
  onPrize,
}: {
  leader: Side;
  gap: number;
  shape: LeadShape;
  gift: LeadGift;
  onPrize: () => void;
}) {
  const tied = gap === 0;
  const split = gift === 'split';
  const label = tied ? 'Scores are tied' : `${leader === 'You' ? 'You lead' : 'Saksham leads'} by ${gap} points`;
  const body: ReactNode =
    shape === 'pointer' ? (
      <Pointer gap={gap} leader={leader} split={split} />
    ) : shape === 'coin' ? (
      <Coin gap={gap} />
    ) : (
      <Circle gap={gap} />
    );
  return (
    <button
      type="button"
      className={`v3-lead-circle shape-${shape} ${tied ? 'is-tied' : sideClass(leader)}`}
      aria-label={`${label}. Open the Booster Card`}
      onClick={onPrize}
    >
      <span className="v3-lead-body">
        {gift === 'jump' && <GiftJump height={shape === 'pointer' ? 32 : 46} />}
        {body}
        {gift === 'badge' && <GiftBadge />}
      </span>
      {split && shape !== 'pointer' && <Compartment />}
    </button>
  );
}
