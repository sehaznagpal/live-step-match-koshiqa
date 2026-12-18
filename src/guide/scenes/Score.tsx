import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Callout, Icon, Ring, Scene, Tick, useBeats, useCount } from '../kit';

export function Parts() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1400, 1200, 1100]);
  const step = useMotionValue(reduced ? 1 : 0);
  const spread = useMotionValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return;
    const play = animate(step, 1, { duration: 0.9, ease: 'easeInOut' });
    return () => play.stop();
  }, []);
  useEffect(() => {
    if (reduced || at < 1) return;
    const play = animate(spread, 1, { duration: timing.count, ease: 'easeInOut' });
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
        <Callout n={1} at={at} x={148} y={180} dir="down" len={36}>
          Step Points 700:
          <br />
          how much you walk
        </Callout>
        <Callout n={2} at={at} x={32} y={54} dir="up" len={62}>
          Spread Points 300:
          <br />
          how you spread it
        </Callout>
      </div>
    </Scene>
  );
}

/* a track of 0 to 20k, the cap flag planted on 15k */
function CapTrack({ fill, over }: { fill: number; over?: boolean }) {
  return (
    <div className="g-track">
      <svg className="g-flag" viewBox="0 0 12 16" width="12" height="16" aria-hidden>
        <path d="M1 16V1h11L9 4.500 12 8H1" fill="var(--text-primary)" stroke="var(--text-primary)" strokeWidth="2" />
      </svg>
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
        <CapTrack fill={0.75} />
        <small>
          <Icon d="check" size={16} />
          Max reached
        </small>
        <Callout n={1} at={at} x="75%" y={0} dir="up" len={12}>
          Walk to 15,000
        </Callout>
      </div>
      <div className={`g-case${at >= 1 ? '' : ' is-waiting'}`}>
        <p>
          <b>Walked 20,000</b>
          <span className={at >= 2 ? '' : 'is-waiting'}>700 Step Points</span>
        </p>
        <CapTrack fill={walked ? 0.75 : 0} over={at >= 2} />
        <small className={at >= 2 ? '' : 'is-waiting'}>5,000 extra steps added nothing</small>
        <Callout n={2} at={at} x="25%" y="100%" dir="down" len={12}>
          Keep walking
        </Callout>
        <Callout n={3} at={at} x="75%" y="100%" dir="down" len={12}>
          Same score
        </Callout>
      </div>
    </Scene>
  );
}

const cases = [
  { name: 'Spread through the day', hours: [2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3], score: 40, points: 150, good: true },
  { name: 'All at once', hours: [0, 0, 0, 0, 0, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0], score: 10, points: 38, good: false },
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
  const at = useBeats([1400, 1400, 500]);
  const [delays] = useState(() => cases.map(() => shuffled(16)));
  return (
    <Scene tip={{ line: 'Short walks every hour beat one long walk.', show: at === 3, delay: 0.2 }}>
      {cases.map((c, n) => (
        <div key={c.name} className={`g-case${at >= n ? '' : ' is-waiting'}`}>
          <p>
            <b>{c.name}</b>
            <span>10,000 steps</span>
          </p>
          <div className="g-strip">
            {c.hours.map((blocks, i) => (
              <span key={i}>
                <motion.em initial={{ scaleY: reduced ? 1 : 0 }} animate={{ scaleY: at >= n ? 1 : 0 }} transition={{ ...timing.spring, delay: reduced ? 0 : delays[n][i] }}>
                  {Array.from({ length: blocks }, (_, b) => (
                    <i key={b} />
                  ))}
                </motion.em>
              </span>
            ))}
          </div>
          <small>
            <Icon d={c.good ? 'check' : 'cross'} size={16} />
            Spread Score {c.score} → {c.points} Spread Points
          </small>
          <Callout n={n + 1} at={at} x="50%" y={n ? '100%' : 0} dir={n ? 'down' : 'up'} len={12}>
            {n ? 'Only two hours' : 'A little every hour'}
          </Callout>
        </div>
      ))}
    </Scene>
  );
}

export function Sum() {
  const at = useBeats([1100, 1100, 1100]);
  const total = useCount(at >= 2 ? 794 : 0, 0);
  const row = (name: string, value: number | string, share: number, color: string, on: boolean) => (
    <div className={on ? '' : 'is-waiting'}>
      <p>
        <span>{name}</span>
        <b>{value}</b>
      </p>
      <i style={{ background: color, transform: `scaleX(${on ? share : 0})` }} />
    </div>
  );
  return (
    <Scene>
      <div className="g-sum">
        {row('Step Points', 640, 0.64, 'var(--you)', true)}
        <em>+</em>
        {row('Spread Points', 154, 0.154, 'var(--you-mid)', at >= 1)}
        <hr />
        <p className={at >= 2 ? '' : 'is-waiting'}>
          <span>Match Points</span>
          <b>{total}</b>
        </p>
      </div>
      <p className={`g-note${at >= 3 ? '' : ' is-waiting'}`}>On the live screen, tap your points, Total steps or Spread score to see your own breakdown.</p>
    </Scene>
  );
}
