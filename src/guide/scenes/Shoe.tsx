import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { Callout } from '../callouts';
import { Face, Icon, Pop, Scene, Tick, useBeats } from '../kit';

export function Meet() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1200, 1200, 1200]);
  return (
    <Scene>
      <div className="g-hero-shoe">
        <span className="g-sun" />
        {at >= 1 && !reduced && <motion.span className="g-sun-ring" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.2, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />}
        <motion.div layoutId="guide-shoe" initial={reduced ? false : { scale: 0.6 }} animate={{ scale: 1 }} transition={timing.spring}>
          <ShoeIcon size={168} flame={at >= 1 || reduced ? 'live' : 'off'} />
        </motion.div>
        <Callout n={1} at={at} delay={0.4} from={[[64, 144]]} to={[40, 172]} place="left" tone="you">
          ×2 steps
        </Callout>
        <Callout n={2} at={at} delay={0.8} from={[[150, 70]]} to={[170, 22]} tone="you">
          30 minutes
        </Callout>
      </div>
      <div className="g-double">
        <b>{at >= 1 ? <Tick from={1000} to={2000} /> : '1,000'}</b>
        <span>steps</span>
        <motion.span className="g-times" initial={false} animate={at >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }} transition={timing.spring}>
          ×2
        </motion.span>
      </div>
      <div className={`g-loadout${at >= 2 ? '' : ' is-waiting'}`}>
        <p>
          {[0, 1].map((i) => (
            <motion.span key={i} initial={false} animate={at >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }} transition={{ ...timing.spring, delay: at >= 2 ? 0.4 + i * 0.12 : 0 }}>
              <ShoeIcon size={48} flame="live" />
            </motion.span>
          ))}
        </p>
        <small>Your loadout · 2 per match</small>
      </div>
    </Scene>
  );
}

const times = ['6:30', '7:00', '7:30', '8:00', '8:30'];
const options = [
  { name: 'Start now', span: '7:05 – 7:30', length: '25 min' },
  { name: 'Start next', span: '7:30 – 8:00', length: 'Full 30 min' },
];

export function Slots() {
  /* pick the next slot, fast-forward to its end, unlock the second Shoe */
  const at = useBeats([1500, 1500, 1100]);
  const picked = at >= 1 ? 1 : 0;
  const forward = at >= 2;
  const open = at >= 3;
  /* the chevrons run one tile (10px) every 1.2s, then ease to a stop from that same speed */
  const reduced = useReducedMotion();
  const flow = useMotionValue(0);
  useEffect(() => {
    if (reduced) return;
    const from = flow.get();
    const run = animate(flow, from + 10, open ? { duration: 2.4, ease: [0.33, 0.67, 0.67, 1] } : { duration: 1.2, ease: 'linear', repeat: Infinity });
    return () => run.stop();
  }, [open]);
  return (
    <Scene>
      <div className="g-timeline">
        <div className="g-blocks">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} />
          ))}
          {/* what each choice would fill */}
          <motion.i className="g-boost is-now" style={{ backgroundPositionX: flow }} initial={{ scaleX: 0 }} animate={{ scaleX: 1, opacity: picked ? 0 : 1 }} transition={timing.enter} />
          <motion.i className="g-boost is-next" style={{ backgroundPositionX: flow }} initial={false} animate={{ scaleX: picked, opacity: picked }} transition={timing.enter} />
          <span className={`g-now${forward ? ' is-forward' : ''}`}>
            <b>{forward ? 'Now 8:00' : 'Now 7:05'}</b>
          </span>
          <Callout n={2} at={at} delay={0.4} from={[[155, 4]]} to={[134, -44]} place="left" tone="you">
            Full 30 minutes
          </Callout>
        </div>
        <div className="g-times-row">
          {times.map((time, i) => (
            <small key={time} style={{ left: `${i * 25}%` }}>
              {time}
            </small>
          ))}
        </div>
      </div>
      <div className="g-options">
        {options.map((option, i) => (
          <div key={option.name} className={i === picked ? 'is-picked' : ''}>
            <small>{option.name}</small>
            <b>{option.span}</b>
            <span>{option.length}</span>
          </div>
        ))}
      </div>
      <div className="g-unlock">
        <p>
          <span>
            <ShoeIcon size={48} flame="live" />
            <small>Shoe 1</small>
          </span>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
          <span className={open ? 'is-open' : ''}>
            <ShoeIcon size={48} owner={open ? 'You' : 'Locked'} flame={open ? 'live' : 'off'} />
            <em>
              <Icon d={open ? 'unlock' : 'lock'} size={16} />
            </em>
            <small>Shoe 2</small>
          </span>
        </p>
        <b className={open ? '' : 'is-waiting'}>Shoe 2 unlocks when Shoe 1 ends</b>
      </div>
    </Scene>
  );
}

const lanes = [
  { label: 'Used at 9,000', walked: 9000, good: true },
  { label: 'Used at 14,000', walked: 14000, good: false },
];
const share = (steps: number) => `${(steps / 17000) * 100}%`;

export function Cap() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1500, 1500, 1100]);
  const bar = (from: number, to: number, className: string, delay = 0) => (
    <motion.i className={className} style={{ left: share(from), width: share(to - from) }} initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ ...timing.enter, delay }} />
  );
  return (
    <Scene tip={{ line: 'Use your Shoe before 15,000.', show: at === 3, delay: 0.3 }}>
      {lanes.map((lane, n) => {
        const on = at >= n;
        const end = lane.walked + 2000;
        /* the late lane gets its cross once the lost part has turned grey */
        const marked = lane.good ? at >= 1 : at >= 2;
        return (
          <div key={lane.label} className={`g-lane${lane.good ? '' : ' is-late'}${on ? '' : ' is-waiting'}`}>
            <p>
              <b>{lane.label}</b>
              <span className={`g-mark g-push${marked ? '' : ' is-waiting'}`}>
                <Icon d={lane.good ? 'check' : 'cross'} size={16} />
              </span>
            </p>
            <div>
              {on && (
                <>
                  {bar(0, lane.walked, 'is-walked')}
                  {bar(lane.walked, Math.min(end, 15000), 'g-boost', 0.4)}
                  {end > 15000 && bar(15000, end, 'g-boost', 0.7)}
                  {end > 15000 && at >= 2 && <motion.i className="is-over" style={{ left: share(15000), width: share(end - 15000) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />}
                </>
              )}
              <u style={{ left: share(15000) }} />
              {!lane.good && (
                <Callout n={3} at={at} from={[[232, 6]]} to={[212, -16]} place="left" tone="lost">
                  Lost
                </Callout>
              )}
            </div>
            <footer>
              <small>{lane.good ? 'All 2,000 doubled steps count' : '1,000 count, 1,000 are over the cap'}</small>
            </footer>
          </div>
        );
      })}
      <div className="g-anchor">
        <Callout n={3} at={at} delay={0.5} from={[[240, -20]]} to={[222, 12]} place="left" tone="you">
          Extra steps are lost
        </Callout>
      </div>
    </Scene>
  );
}

export function Theirs() {
  const at = useBeats([1500, 1200]);
  return (
    <Scene>
      <div className="g-card">
        <Pop delay={0.4} className="g-toast" from={{ opacity: 0, y: -8 }}>
          <span>
            <ShoeIcon size={24} owner="Opponent" flame="live" />
          </span>
          Saksham’s Shoe is live
        </Pop>
        <div className="g-rival side-opp">
          <Face side="opp" size={64} />
          <span>
            <ShoeIcon size={20} owner="Opponent" flame="live" />
          </span>
        </div>
        <p className={`g-added${at >= 1 ? '' : ' is-waiting'}`}>+{at >= 1 ? <Tick to={3421} /> : 0} steps</p>
        <Callout n={1} at={at} delay={0.6} from={[[52, 28]]} to={[76, -18]} tone="opp">
          On their side
        </Callout>
      </div>
      <div className="g-anchor">
        <Callout n={2} at={at} delay={0.7} from={[[176, -30]]} to={[192, 12]} tone="opp">
          What it added
        </Callout>
      </div>
    </Scene>
  );
}
