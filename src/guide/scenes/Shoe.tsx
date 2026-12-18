import { useContext } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { BarHighlight } from '../../screen/LiveHighlight';
import { Face, Icon, KeyPoint, LiveLook, Pop, Scene, Tick, useBeats } from '../kit';

export function Meet() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1000, 1100, 900]);
  return (
    <Scene beats={['Shoe on', 'Steps double', 'Two per match']} at={at}>
      <motion.div layoutId="guide-shoe" initial={reduced ? false : { scale: 0.6 }} animate={{ scale: 1 }} transition={timing.spring}>
        <ShoeIcon size={168} flame={at >= 1 || reduced ? 'live' : 'off'} />
      </motion.div>
      <div className="g-double">
        <b>{at >= 1 ? <Tick from={1000} to={2000} /> : '1,000'}</b>
        <span>steps</span>
        <motion.span className="g-times" initial={false} animate={at >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }} transition={timing.spring}>
          ×2
        </motion.span>
      </div>
      <div className={`g-tokens${at >= 2 ? '' : ' is-waiting'}`}>
        {[0, 1].map((i) => (
          <motion.span key={i} initial={false} animate={{ y: at >= 2 ? 0 : 16 }} transition={{ ...timing.spring, delay: at >= 2 ? 0.2 + i * timing.stagger : 0 }}>
            <ShoeIcon size={40} flame="live" />
          </motion.span>
        ))}
        <span>You get 2 per match</span>
      </div>
    </Scene>
  );
}

const ribbon = ['6:30', '7:00', '7:30', '8:00', '8:30'];

export function Slots() {
  const at = useBeats([1200, 1400, 1100]);
  const slot = at >= 1 ? 2 : 1;
  const open = at >= 2;
  return (
    <Scene beats={['This slot', 'Or the next', 'Shoe 2 unlocks']} at={at}>
      <div className="g-ribbon">
        <span className="g-needle">
          <b>Now 7:05 PM</b>
        </span>
        {ribbon.map((time, i) => (
          <span key={time}>
            {i === slot && <motion.em layoutId="slot" className="g-select" transition={timing.spring} />}
            <b>{time}</b>
          </span>
        ))}
        {/* over the chosen slot: it travels with the selection, then drops into it */}
        <motion.span className="g-drop" initial={false} animate={{ x: slot === 2 ? '100%' : '0%', y: at >= 1 ? 0 : -48 }} transition={{ ...timing.spring, delay: at >= 1 ? 0.4 : 0 }}>
          <motion.span layoutId="guide-shoe" transition={timing.spring}>
            <ShoeIcon size={40} flame="live" />
          </motion.span>
        </motion.span>
      </div>
      <p className="g-pick">{slot === 2 ? 'Next · 7:30 to 8:00' : 'Now · 7:00 to 7:30'}</p>
      <div className="g-second">
        <ShoeIcon size={48} owner={open ? 'You' : 'Locked'} flame={open ? 'live' : 'off'} />
        <p>
          <b>Shoe 2</b>
          <span>{open ? 'Unlocked at 8:00' : 'Unlocks when Shoe 1 ends'}</span>
        </p>
        <Icon d={open ? 'unlock' : 'lock'} size={20} />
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
  const { highlight } = useContext(LiveLook);
  const at = useBeats([1500, 1500, 1100]);
  const bar = (from: number, to: number, className: string, delay = 0, children?: React.ReactNode) => (
    <motion.i className={className} style={{ left: share(from), width: share(to - from) }} initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ ...timing.enter, delay }}>
      {children}
    </motion.i>
  );
  /* the pattern a boosted podium runs, laid on its side */
  const boost = (
    <span className="g-boost side-you">
      <BarHighlight kind={highlight} />
    </span>
  );
  return (
    <Scene beats={['Use early', 'Use late', 'Extra is lost']} at={at}>
      {lanes.map((lane, n) => {
        const on = at >= n;
        const end = lane.walked + 2000;
        /* the late lane gets its cross once the lost part has turned grey */
        const marked = lane.good ? at >= 1 : at >= 2;
        return (
          <div key={lane.label} className={`g-lane${on ? '' : ' is-waiting'}`}>
            <p>
              <b>{lane.label}</b>
              <span className={`g-mark${marked ? '' : ' is-waiting'}`}>
                <Icon d={lane.good ? 'check' : 'cross'} size={16} />
              </span>
            </p>
            <div>
              {on && (
                <>
                  {bar(0, lane.walked, 'is-walked')}
                  {bar(lane.walked, Math.min(end, 15000), 'is-boost', 0.4, boost)}
                  {end > 15000 && bar(15000, end, 'is-boost', 0.7, boost)}
                  {end > 15000 && at >= 2 && <motion.i className="is-over" style={{ left: share(15000), width: share(end - 15000) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />}
                </>
              )}
              <u style={{ left: share(15000) }} />
            </div>
            <small>{lane.good ? 'All 2,000 doubled steps count' : '1,000 count, 1,000 are over the cap'}</small>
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
    <Scene beats={['Their Shoe is live', 'What it added']} at={at}>
      <div className="g-card">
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
        <p className={`g-added${at >= 1 ? '' : ' is-waiting'}`}>+{at >= 1 ? <Tick to={3421} /> : 0} steps</p>
      </div>
    </Scene>
  );
}
