import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Callout, Chip, Marker } from '../callouts';
import { Icon, Ring, Scene, Tick, useBeats, useCount } from '../kit';

export function Parts() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1400, 1200, 1100]);
  const step = useMotionValue(reduced ? 1 : 0);
  const spread = useMotionValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return;
    const play = animate(step, 1, { duration: 0.9, ease: timing.enter.ease });
    return () => play.stop();
  }, []);
  useEffect(() => {
    if (reduced || at < 1) return;
    const play = animate(spread, 1, { duration: timing.count, ease: timing.enter.ease });
    return () => play.stop();
  }, [at >= 1]);
  return (
    <Scene>
      <div className="g-donut">
        <Ring size={208} thick={32} color="var(--you)" sweep={250} progress={step} />
        <Ring size={208} thick={32} color="var(--you-mid)" start={252} sweep={106} progress={spread} />
        <p className={at >= 2 ? '' : 'is-waiting'}>
          <b>{at >= 2 ? <Tick to={1000} /> : 0}</b>
          Match Points
        </p>
        <Marker n={1} at={at} delay={0.9} x={176} y={154} tone="you">
          700
        </Marker>
        <Marker n={2} at={at} delay={0.7} x={32} y={54} tone="soft">
          300
        </Marker>
        <Callout n={1} at={at} delay={1.2} from={[[170, 187]]} to={[150, 234]} place="left" tone="you">
          Step Points: how much you walk
        </Callout>
        <Callout n={2} at={at} delay={1} from={[[31, 31]]} to={[54, -24]} tone="you">
          Spread Points: how you spread it
        </Callout>
      </div>
    </Scene>
  );
}

/* a track of 0 to 20k, the cap flag planted on 15k */
function CapTrack({ fill, over, n, at }: { fill: number; over?: boolean; n: number; at: number }) {
  return (
    <div className="g-track">
      <Marker n={n} at={at} delay={0.3} x="75%" y={12}>
        <Icon d="flag" size={16} />
        15,000
      </Marker>
      <span>
        <i style={{ transform: `scaleX(${fill})` }} />
        <em className={over ? '' : 'is-waiting'} />
      </span>
    </div>
  );
}

export function Cap() {
  const at = useBeats([1200, 1200, 1000]);
  const walked = useCount(at >= 1 ? 1 : 0, 0);
  return (
    <Scene className="is-cap">
      <div className="g-case">
        <p>
          <b>Walked 15,000</b>
          <span>700 Step Points</span>
        </p>
        <CapTrack fill={0.75} n={1} at={at} />
        <small>
          <Icon d="check" size={16} />
          Max reached
        </small>
      </div>
      <div className={`g-case${at >= 1 ? '' : ' is-waiting'}`}>
        <p>
          <b>Walked 20,000</b>
          <span className={at >= 2 ? '' : 'is-waiting'}>700 Step Points</span>
        </p>
        <CapTrack fill={walked ? 0.75 : 0} over={at >= 2} n={2} at={at} />
        <small className={at >= 2 ? '' : 'is-waiting'}>5,000 extra steps added nothing</small>
      </div>
      <div className="g-anchor">
        <Callout n={2} at={at} delay={0.6} from={[[28, -20]]} to={[44, 12]} tone="you">
          Keep walking
        </Callout>
        <Callout n={3} at={at} delay={0.3} from={[[252, -20]]} to={[236, 12]} place="left" tone="you">
          Same score
        </Callout>
      </div>
    </Scene>
  );
}

const columns = (f: (i: number) => number) => Array.from({ length: 12 }, (_, i) => f(i));
/* the same 18 blocks both times; an hour only counts five */
const cases = [
  { name: 'Spread through the day', hours: columns((i) => (i % 2) + 1), result: 'More Spread Points', good: true },
  { name: 'All at once', hours: columns((i) => (i < 3 ? 6 : 0)), result: 'Fewer Spread Points', good: false },
];

/* when each column starts: a shuffled order, each 40 to 80ms after the one before */
function shuffled(count: number) {
  const order = Array.from({ length: count }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]);
  const delays: number[] = [];
  let sum = 0;
  for (const [, i] of order) {
    delays[i] = sum;
    sum += 0.04 + Math.random() * 0.04;
  }
  return delays;
}

export function Spread() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1400, 1600, 900]);
  const [delays] = useState(() => cases.map(() => shuffled(12)));
  return (
    <Scene tip={{ line: 'Short walks every hour beat one long walk.', show: at === 3, delay: 0.2 }}>
      <div className="g-anchor is-head">
        <Chip n={1} at={at} x={140} y={-8} tail="down">
          Same steps
        </Chip>
      </div>
      {cases.map((c, n) => (
        <div key={c.name} className={`g-case${at >= n ? '' : ' is-waiting'}`}>
          <p>
            <b>{c.name}</b>
          </p>
          <div className={`g-strip${c.good ? '' : ' is-tall'}`}>
            {c.hours.map((blocks, i) => (
              <span key={i}>
                <motion.em initial={{ scaleY: reduced ? 1 : 0 }} animate={{ scaleY: at >= n ? 1 : 0 }} transition={{ ...timing.spring, delay: reduced ? 0 : delays[n][i] }}>
                  {Array.from({ length: blocks }, (_, b) => (
                    /* built top down, so the first ones are what runs over the hour's five */
                    <i key={b} className={b < blocks - 5 ? 'is-over' : ''} />
                  ))}
                </motion.em>
              </span>
            ))}
            {!c.good && (
              <Callout n={2} at={at} delay={1} from={[[61, 4]]} to={[164, 26]} bend="h" place="down" tone="you">
                Too much at once doesn’t count
              </Callout>
            )}
          </div>
          <small>
            <Icon d={c.good ? 'check' : 'cross'} size={16} />
            {c.result}
          </small>
        </div>
      ))}
    </Scene>
  );
}

export function Sum() {
  const reduced = !!useReducedMotion();
  /* steps, the plus, spread, the line, the total, the note */
  const at = useBeats([600, 500, 900, 500, 1100]);
  const total = useCount(at >= 4 ? 794 : 0, 0);
  const row = (name: string, value: number, share: number, color: string, on: boolean) => (
    <div className={on ? '' : 'is-waiting'}>
      <p>
        <span>
          <u style={{ background: color }} />
          {name}
        </span>
        <b>{value}</b>
      </p>
      <i style={{ background: color, transform: `scaleX(${on ? share : 0})` }} />
    </div>
  );
  return (
    <Scene>
      <div className="g-sum">
        {row('Step Points', 640, 0.64, 'var(--you)', true)}
        <motion.em initial={reduced ? false : { opacity: 0, scale: 0, rotate: -90 }} animate={at >= 1 ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0, rotate: -90 }} transition={timing.spring}>
          <Icon d="plus" size={16} />
        </motion.em>
        {row('Spread Points', 154, 0.154, 'var(--you-mid)', at >= 2)}
        <hr className={at >= 3 ? 'is-in' : ''} />
        <p className={`g-total${at >= 4 ? '' : ' is-waiting'}`}>
          <span>Match Points</span>
          <b>{total}</b>
        </p>
      </div>
      <p className={`g-note${at >= 5 ? '' : ' is-waiting'}`}>On the live screen, tap your points, Total steps or Spread score to see your own breakdown.</p>
    </Scene>
  );
}
