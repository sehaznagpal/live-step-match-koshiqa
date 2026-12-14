import { CountUp } from '../components/animated';
import { sideClass, type Side } from '../components/atoms';
import { v3 } from '../motion';

/** The gap between the two players, in the leader's colour. */
export function LeadCircle({ leader, gap }: { leader: Side; gap: number }) {
  return (
    <span
      className={`v3-lead-circle ${sideClass(leader)}`}
      role="img"
      aria-label={`${leader === 'You' ? 'You lead' : 'Saksham leads'} by ${gap} points`}
    >
      <CountUp value={gap} fromZero delay={v3.vs.delay} format={(n) => `+${n}`} />
    </span>
  );
}
