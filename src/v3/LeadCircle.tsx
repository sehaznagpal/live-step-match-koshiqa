import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'framer-motion';
import { countUp, leadCircle, v3 } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, sideClass, type Side } from '../components/atoms';

export type MiddleCircle = 'badge' | 'jump' | 'split' | 'pointer' | 'ribbon' | 'flip' | 'coin';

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

/** A small gift on a corner or end that pops now and then. */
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

/** A gift inside the shape, after the number. */
function InlineGift() {
  return (
    <span className="v3-lead-inline-gift">
      <Glyph icon="Gift" />
    </span>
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

/** The number; its gift stays hidden until it jumps out, lands and drops back. */
function GiftJump({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const { x, y, opacity, times, ...timing } = leadCircle.jump;
  return (
    <>
      {!reduced && (
        <motion.span
          className="v3-lead-jump"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ x, y, opacity }}
          transition={{ ...timing, times, ease: ['easeOut', 'easeIn', 'linear', 'easeIn'], repeat: Infinity }}
        >
          <Glyph icon="Gift" />
        </motion.span>
      )}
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
      <InlineGift />
    </>
  );
}

/** A pill with a tail toward the leader's bar. */
function PointerTag({ gap }: { gap: number }) {
  return (
    <>
      <Face gap={gap} />
      <InlineGift />
    </>
  );
}

/** A flat banner with notched ends, the gift tucked into one. */
function Ribbon({ gap }: { gap: number }) {
  return (
    <>
      <span className="v3-lead-band">
        <Face gap={gap} />
      </span>
      <GiftBadge />
    </>
  );
}

/** Scoreboard digits that flip over when the lead changes, with a gift tile beside. */
function FlipBoard({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const turn = { duration: reduced ? 0 : leadCircle.flip };
  const cells = gap === 0 ? ['Tied'] : ['+', ...String(gap)];
  return (
    <>
      <span className="v3-lead-board">
        {cells.map((cell, i) => (
          <span key={cells.length - i} className="v3-lead-digit">
            <AnimatePresence initial={false} mode="wait">
              <motion.span key={cell} initial={{ rotateX: -90 }} animate={{ rotateX: 0 }} exit={{ rotateX: 90 }} transition={turn}>
                {cell}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
      <InlineGift />
    </>
  );
}

/** A flat coin that spins once when the lead changes, with the gift beside it. */
function Coin({ gap }: { gap: number }) {
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const last = useRef(gap);
  useEffect(() => {
    if (last.current === gap) return;
    last.current = gap;
    if (!reduced) animate(scope.current, { rotateY: [0, 360] }, { duration: leadCircle.spin });
  }, [gap]);
  return (
    <>
      <span className="v3-lead-coin" ref={scope}>
        {gap === 0 ? 'Tied' : <Gap gap={gap} />}
      </span>
      <InlineGift />
    </>
  );
}

const variants: Record<MiddleCircle, (props: { gap: number }) => ReactNode> = {
  badge: NumberBadge,
  jump: GiftJump,
  split: SplitChip,
  pointer: PointerTag,
  ribbon: Ribbon,
  flip: FlipBoard,
  coin: Coin,
};

/** The gap between the two players, in the leader's colour. A tap opens the Booster Card. */
export function LeadCircle({
  leader,
  gap,
  variant,
  onPrize,
}: {
  leader: Side;
  gap: number;
  variant: MiddleCircle;
  onPrize: () => void;
}) {
  const tied = gap === 0;
  const Variant = variants[variant];
  const label = tied ? 'Scores are tied' : `${leader === 'You' ? 'You lead' : 'Saksham leads'} by ${gap} points`;
  return (
    <button
      type="button"
      className={`v3-lead-circle is-${variant} ${tied ? 'is-tied' : sideClass(leader)}`}
      aria-label={`${label}. Open the Booster Card`}
      onClick={onPrize}
    >
      <Variant gap={gap} />
    </button>
  );
}
