import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { Face, Icon, KeyPoint, Pop, Scene, Tag, Tick, useBeats } from '../kit';

export function Meet() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1000, 1100, 900]);
  return (
    <Scene>
      <div className="g-hero-shoe">
        <motion.div layoutId="guide-shoe" initial={reduced ? false : { scale: 0.6 }} animate={{ scale: 1 }} transition={timing.spring}>
          <ShoeIcon size={168} flame={at >= 1 || reduced ? 'live' : 'off'} />
        </motion.div>
        <Tag n={1} at={at}>
          Shoe on
        </Tag>
      </div>
      <div className="g-double">
        <b>{at >= 1 ? <Tick from={1000} to={2000} /> : '1,000'}</b>
        <span>steps</span>
        <motion.span className="g-times" initial={false} animate={at >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }} transition={timing.spring}>
          ×2
        </motion.span>
      </div>
      <Tag n={2} at={at} className="g-tight">
        Steps double
      </Tag>
      <div className={`g-tokens${at >= 2 ? '' : ' is-waiting'}`}>
        <span>
          <Tag n={3} at={at} />
          You get 2 per match
        </span>
        <p>
          {[0, 1].map((i) => (
            <motion.span key={i} initial={false} animate={at >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ ...timing.enter, delay: at >= 2 ? 0.2 + i * 0.12 : 0 }}>
              <ShoeIcon size={40} flame="live" />
            </motion.span>
          ))}
        </p>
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
  const at = useBeats([1500, 1500, 600]);
  const picked = at >= 1 ? 1 : 0;
  return (
    <Scene>
      <div className="g-timeline">
        <div className="g-blocks">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} />
          ))}
          {/* what each choice would fill */}
          <motion.i className="g-boost is-now" initial={{ scaleX: 0 }} animate={{ scaleX: 1, opacity: picked ? 0 : 1 }} transition={timing.enter} />
          <motion.i className="g-boost is-next" initial={false} animate={{ scaleX: picked, opacity: picked }} transition={timing.enter} />
          <span className="g-now">
            <b>Now 7:05</b>
          </span>
          <span className="g-at-next">
            <Tag n={3} at={at}>
              Full 30 minutes
            </Tag>
          </span>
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
            <small>
              <Tag n={i + 1} at={at} />
              {option.name}
            </small>
            <b>{option.span}</b>
            <span>{option.length}</span>
          </div>
        ))}
      </div>
      <p className={`g-note${at >= 3 ? '' : ' is-waiting'}`}>Shoe 2 unlocks when Shoe 1 ends</p>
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
    <Scene>
      {lanes.map((lane, n) => {
        const on = at >= n;
        const end = lane.walked + 2000;
        /* the late lane gets its cross once the lost part has turned grey */
        const marked = lane.good ? at >= 1 : at >= 2;
        return (
          <div key={lane.label} className={`g-lane${on ? '' : ' is-waiting'}`}>
            <p>
              <b>{lane.label}</b>
              <Tag n={n + 1} at={at} className="g-push">
                {lane.good ? 'Use early' : 'Use late'}
              </Tag>
              <span className={`g-mark${marked ? '' : ' is-waiting'}`}>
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
            </div>
            <footer>
              <small>{lane.good ? 'All 2,000 doubled steps count' : '1,000 count, 1,000 are over the cap'}</small>
              {!lane.good && (
                <Tag n={3} at={at}>
                  Extra is lost
                </Tag>
              )}
            </footer>
          </div>
        );
      })}
      <KeyPoint line="Use your Shoe before 15,000." show={at === 3} delay={0.3} />
    </Scene>
  );
}

export function Theirs() {
  const at = useBeats([1500, 1100]);
  return (
    <Scene>
      <div className="g-card">
        <Pop delay={0.4} className="g-toast" from={{ opacity: 0, y: -8 }}>
          <span>
            <ShoeIcon size={24} owner="Opponent" flame="live" />
          </span>
          Saksham’s Shoe is live
          <Tag n={1} at={at} />
        </Pop>
        <div className="g-rival side-opp">
          <Face side="opp" size={64} />
          <span>
            <ShoeIcon size={20} owner="Opponent" flame="live" />
          </span>
        </div>
        <p className={`g-added${at >= 1 ? '' : ' is-waiting'}`}>+{at >= 1 ? <Tick to={3421} /> : 0} steps</p>
        <Tag n={2} at={at}>
          What it added
        </Tag>
      </div>
    </Scene>
  );
}
