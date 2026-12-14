import { v3 } from '../motion';
import { CountUp } from '../components/animated';
import { sideClass, type Side } from '../components/atoms';

/** Where the pointer tag sits along the foot of the arena. */
export type PointerAt = 'between' | 'leader';

const TAIL = 10;
const WIDTH = 80;

/**
 * A pill and its tail as one outline. The tail points left; `flip` mirrors it.
 * `WIDTH` is the pill's, without the tail.
 */
function PointerShape({ flip, tail }: { flip: boolean; tail: boolean }) {
  const left = TAIL + 16;
  const right = TAIL + WIDTH - 16;
  const start = tail
    ? `C19.5 31 14.5 27.5 12.2 22.4C10.5 19.6 6.5 18.4 3 17.8C1.2 17.4 1.2 14.6 3 14.2C6.5 13.6 10.5 12.4 12.2 9.6C14.5 4.5 19.5 1 ${left} 1Z`
    : `C17.7 31 ${TAIL + 1} 24.3 ${TAIL + 1} 16S17.7 1 ${left} 1Z`;
  return (
    <svg className="v3-lead-outline" width={WIDTH + TAIL} height="32" viewBox={`0 0 ${WIDTH + TAIL} 32`} aria-hidden>
      <path
        d={`M${left} 1H${right}C${right + 8.3} 1 ${right + 15} 7.7 ${right + 15} 16S${right + 8.3} 31 ${right} 31H${left}${start}`}
        transform={flip ? `translate(${WIDTH + TAIL} 0) scale(-1 1)` : undefined}
      />
    </svg>
  );
}

/**
 * The gap between the two players: "+147 pts" in the leader's colour, in a pill
 * whose tail points to the leader's bar. A tap opens the Booster Card.
 */
export function LeadCircle({ leader, gap, onPrize }: { leader: Side; gap: number; onPrize: () => void }) {
  const tied = gap === 0;
  const you = leader === 'You';
  const label = tied ? 'Scores are tied' : `${you ? 'You lead' : 'Saksham leads'} by ${gap} points`;
  return (
    <button
      type="button"
      className={`v3-lead-circle ${tied ? 'is-tied' : sideClass(leader)}`}
      aria-label={`${label}. Open the Booster Card`}
      onClick={onPrize}
    >
      <span className={`v3-lead-pointer ${you || tied ? 'tail-left' : 'tail-right'}`} style={{ width: WIDTH + TAIL }}>
        <PointerShape flip={!you && !tied} tail={!tied} />
        <span className="v3-lead-points">
          {tied ? (
            'Tied'
          ) : (
            <>
              <CountUp value={gap} fromZero delay={v3.vs.delay} format={(n) => `+${n}`} />
              <small>pts</small>
            </>
          )}
        </span>
      </span>
    </button>
  );
}
