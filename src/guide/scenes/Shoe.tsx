import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { Caption, Face, Icon, KeyPoint, Pop, Tick, useBeats } from '../kit';

export function Meet() {
  const at = useBeats([900, 1200, 900]);
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Walk 1,000', 'It counts as 2,000', 'Two per match']} />
      <motion.div layoutId="guide-shoe" transition={timing.spring}>
        <ShoeIcon size={160} flame="live" />
      </motion.div>
      <div className="g-double">
        <b>{at >= 1 ? <Tick from={1000} to={2000} /> : '1,000'}</b>
        <span>steps</span>
        <span className={`g-times${at >= 1 ? '' : ' is-waiting'}`}>×2</span>
      </div>
      <div className={`g-tokens${at >= 2 ? '' : ' is-waiting'}`}>
        <ShoeIcon size={40} flame="live" />
        <ShoeIcon size={40} flame="live" />
        <span>You get 2 per match</span>
      </div>
    </div>
  );
}

const ribbon = ['6:30', '7:00', '7:30', '8:00'];

export function Slots() {
  const at = useBeats([1200, 1200, 1100]);
  const slot = at >= 1 ? 2 : 1;
  const open = at >= 2;
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Start in this slot', 'Or the next one', 'Shoe 2 unlocks later']} />
      <p className="g-now">Now 7:05 PM</p>
      <div className="g-ribbon">
        {ribbon.map((time, i) => (
          <span key={time}>
            {i === slot && <motion.em layoutId="slot" className="g-select" transition={timing.spring} />}
            {i === 1 && <i className="g-needle" />}
            <b>{time}</b>
          </span>
        ))}
        {/* sits over the chosen slot and travels with it */}
        <motion.span className="g-drop" initial={false} animate={{ x: slot === 2 ? '100%' : '0%' }} transition={timing.spring}>
          <motion.span layoutId="guide-shoe" transition={timing.spring}>
            <ShoeIcon size={56} flame="live" />
          </motion.span>
        </motion.span>
      </div>
      <p className="g-pick">{slot === 2 ? 'Next · 7:30 to 8:00' : 'Now · 7:00 to 7:30'}</p>
      <div className="g-second">
        <ShoeIcon size={48} owner={open ? 'You' : 'Locked'} flame={open ? 'live' : 'off'} />
        <b>Shoe 2</b>
        <span>
          <Icon d={open ? 'unlock' : 'lock'} size={16} />
          {open ? 'Unlocked at 8:00' : 'After Shoe 1'}
        </span>
      </div>
    </div>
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
    <div className="g-mid is-lifted">
      <Caption at={at} beats={['Use it early', 'Use it late', 'Past 15,000 is lost']} />
      {lanes.map((lane, n) => {
        const on = at >= n;
        const end = lane.walked + 2000;
        /* the late lane gets its cross once the lost part has turned grey */
        const marked = lane.good ? at >= 1 : at >= 2;
        return (
          <div key={lane.label} className={`g-lane${on ? '' : ' is-waiting'}`}>
            <p>
              <b>{lane.label}</b>
              <span className={`g-mark${lane.good ? ' is-good' : ''}${marked ? '' : ' is-waiting'}`}>
                <Icon d={lane.good ? 'check' : 'cross'} size={16} />
              </span>
            </p>
            <div>
              {on && (
                <>
                  {bar(0, lane.walked, 'is-walked')}
                  {bar(lane.walked, Math.min(end, 15000), 'is-fire', 0.4)}
                  {end > 15000 && bar(15000, end, 'is-fire', 0.7)}
                  {end > 15000 && at >= 2 && <motion.i className="is-over" style={{ left: share(15000), width: share(end - 15000) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />}
                </>
              )}
              <u style={{ left: share(15000) }} />
            </div>
            <small>{lane.good ? 'All 2,000 doubled steps count' : '1,000 count, 1,000 are over the cap'}</small>
          </div>
        );
      })}
      {at === 3 && <KeyPoint line="Use your Shoe before 15,000." delay={0.3} />}
    </div>
  );
}

export function Theirs() {
  const at = useBeats([1500, 1100]);
  return (
    <div className="g-mid is-violet">
      <Caption at={at} beats={['Their Shoe is live', 'What it added']} />
      <Pop delay={0.4} className="g-toast" from={{ opacity: 0, y: -24 }}>
        <ShoeIcon size={32} owner="Opponent" flame="live" />
        Saksham’s Shoe is live
      </Pop>
      <div className="g-rival side-opp">
        <Face side="opp" size={128} />
        <span>
          <ShoeIcon size={56} owner="Opponent" flame="live" />
        </span>
      </div>
      <p className="g-added">{at >= 1 ? <b>+<Tick to={3421} /> steps</b> : <b>&nbsp;</b>}</p>
    </div>
  );
}
