import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { Face, Noto, Pop, Tick, useScene } from '../kit';

export function Meet() {
  const at = useScene([900]);
  return (
    <div className="g-mid">
      <motion.div layoutId="guide-shoe" className="g-float" transition={timing.spring}>
        <ShoeIcon size={160} flame="live" />
      </motion.div>
      <div className="g-double">
        <b key={at} className={at ? 'is-stamped' : ''}>
          {at ? '2,000' : '1,000'}
        </b>
        <span>steps</span>
        {!!at && <Pop className="g-times">×2</Pop>}
      </div>
      <Pop delay={1.4} className="g-tokens" from={{ opacity: 0, y: 24 }}>
        <ShoeIcon size={40} flame="live" />
        <ShoeIcon size={40} flame="live" />
        <span>You get 2 per match</span>
      </Pop>
    </div>
  );
}

const ribbon = ['6:30', '7:00', '7:30', '8:00'];

export function Slots() {
  const at = useScene([500, 1200, 1900, 2400]);
  const slot = at >= 2 ? 2 : 1;
  return (
    <div className="g-mid">
      <p className="g-now">Now 7:05 PM</p>
      <div className="g-ribbon">
        {ribbon.map((time, i) => (
          <span key={time} className={at >= 3 && i === slot ? 'is-filled' : ''}>
            {i === 1 && <i className="g-needle" />}
            {at >= 1 && i === slot && <motion.em layoutId="slot" className="g-select" transition={timing.spring} />}
            <b>{time}</b>
          </span>
        ))}
        {at >= 3 && (
          <motion.span layoutId="guide-shoe" className="g-drop" transition={timing.spring}>
            <ShoeIcon size={56} flame="live" />
          </motion.span>
        )}
      </div>
      <p className="g-pick">{at >= 2 ? 'Next · 7:30 to 8:00' : 'Now · 7:00 to 7:30'}</p>
      <div className={`g-second${at >= 4 ? ' is-open' : ''}`}>
        <ShoeIcon size={48} owner={at >= 4 ? 'You' : 'Locked'} flame={at >= 4 ? 'live' : 'off'} />
        <b>Shoe 2</b>
        <span>{at >= 4 ? 'Unlocked' : '🔒 Unlocks after Shoe 1'}</span>
      </div>
    </div>
  );
}

const lanes = [
  { label: 'Used at 9,000', walked: 9000, good: true },
  { label: 'Used at 14,000', walked: 14000, good: false },
];
const x = (steps: number) => `${(steps / 17000) * 100}%`;

export function Cap() {
  const reduced = useReducedMotion();
  const grow = (from: number, to: number, delay: number, className: string) => (
    <motion.i className={className} style={{ left: x(from) }} initial={{ width: reduced ? x(to - from) : '0%' }} animate={{ width: x(to - from) }} transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : delay }} />
  );
  return (
    <div className="g-mid is-lifted">
      {lanes.map((lane, n) => {
        const delay = 0.2 + n * 0.8;
        const end = lane.walked + 2000;
        return (
          <Pop key={lane.label} delay={n * 0.3} className="g-lane" from={{ opacity: 0, y: 16 }}>
            <p>
              <b>{lane.label}</b>
              <Pop delay={delay + 0.9} className={`g-mark ${lane.good ? 'is-good' : ''}`}>
                {lane.good ? '✓' : '✗'}
              </Pop>
            </p>
            <div>
              {grow(0, lane.walked, delay, 'is-walked')}
              {grow(lane.walked, Math.min(end, 15000), delay + 0.3, 'is-fire')}
              {end > 15000 && grow(15000, end, delay + 0.6, 'is-over')}
              <u style={{ left: x(15000) }} />
              {!lane.good && (
                <span className="g-puff" aria-hidden>
                  💨
                </span>
              )}
            </div>
            <small>{lane.good ? 'All 2,000 doubled steps count' : '1,000 count, 1,000 are over the cap'}</small>
          </Pop>
        );
      })}
    </div>
  );
}

export function Theirs() {
  const at = useScene([900]);
  return (
    <div className="g-mid is-violet">
      <Pop delay={0.9} className="g-toast" from={{ opacity: 0, y: -32 }}>
        <Noto char="🔔" />
        Saksham’s Shoe is live
      </Pop>
      <div className="g-rival side-opp">
        <Face side="opp" size={128} />
        <span>
          <ShoeIcon size={56} owner="Opponent" flame="live" />
        </span>
      </div>
      <p className="g-added side-opp">{at ? <b>+<Tick to={3421} duration={1.2} /> steps</b> : <b>&nbsp;</b>}</p>
    </div>
  );
}
