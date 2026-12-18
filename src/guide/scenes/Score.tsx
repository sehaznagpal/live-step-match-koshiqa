import { useEffect } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Icon, KeyPoint, Ring, Scene, Tag, Tick, useBeats, useCount } from '../kit';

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
  const parts = [
    { name: 'Step Points', value: 700, swatch: 'var(--you)' },
    { name: 'Spread Points', value: 300, swatch: 'var(--you-mid)' },
  ];
  return (
    <Scene>
      <div className="g-donut">
        <Ring size={208} thick={32} color="var(--you)" sweep={250} progress={step} />
        <Ring size={208} thick={32} color="var(--you-mid)" start={252} sweep={106} progress={spread} />
        <p className={at >= 2 ? '' : 'is-waiting'}>
          <b>{at >= 2 ? <Tick to={1000} /> : 0}</b>
          Match Points
        </p>
      </div>
      <ul className="g-legend">
        {parts.map((part, i) => (
          <li key={part.name} className={at >= i ? '' : 'is-waiting'}>
            <i style={{ background: part.swatch }} />
            <span>
              <Tag n={i + 1} at={at} />
              {part.name}
            </span>
            <b>{part.value}</b>
          </li>
        ))}
      </ul>
      <Tag n={3} at={at}>
        Together
      </Tag>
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
      <Tag n={1} at={at} className="g-over-card">
        Walk to 15,000
      </Tag>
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
      </div>
      <div className="g-between">
        <Tag n={2} at={at}>
          Keep walking
        </Tag>
        <Tag n={3} at={at}>
          Same score
        </Tag>
      </div>
      <div className={`g-case${at >= 1 ? '' : ' is-waiting'}`}>
        <p>
          <b>Walked 20,000</b>
          <span className={at >= 2 ? '' : 'is-waiting'}>700 Step Points</span>
        </p>
        <CapTrack fill={walked ? 0.75 : 0} over={at >= 2} />
        <small className={at >= 2 ? '' : 'is-waiting'}>5,000 extra steps added nothing</small>
      </div>
    </Scene>
  );
}

const cases = [
  { name: 'Spread through the day', hours: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], score: 48, points: 180, good: true },
  { name: 'All at once', hours: [0, 0, 0, 0, 0, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0], score: 10, points: 38, good: false },
];

export function Spread() {
  const at = useBeats([1400, 1400, 500]);
  return (
    <Scene>
      {cases.map((c, n) => (
        <div key={c.name} className={`g-case${at >= n ? '' : ' is-waiting'}`}>
          <p>
            <b>
              <Tag n={n + 1} at={at} />
              {c.name}
            </b>
            <span>10,000 steps</span>
          </p>
          <div className="g-strip">
            {c.hours.map((blocks, i) => (
              <span key={i}>
                {Array.from({ length: blocks }, (_, b) => (
                  <i key={b} style={{ animationDelay: `${i * 40}ms`, animationPlayState: at >= n ? 'running' : 'paused' }} />
                ))}
              </span>
            ))}
          </div>
          <small>
            <Icon d={c.good ? 'check' : 'cross'} size={16} />
            Spread Score {c.score} → {c.points} Spread Points
          </small>
        </div>
      ))}
      <div className="g-keyed">
        <KeyPoint line="Short walks every hour beat one long walk." show={at === 3} delay={0.2} />
        <Tag n={3} at={at}>
          Compare
        </Tag>
      </div>
    </Scene>
  );
}

export function Sum() {
  const at = useBeats([1100, 1100, 1100]);
  const total = useCount(at >= 2 ? 794 : 0, 0);
  const row = (n: number, name: string, value: number | string, share: number, color: string, on: boolean) => (
    <div className={on ? '' : 'is-waiting'}>
      <p>
        <span>
          <Tag n={n} at={at} />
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
        {row(1, 'Step Points', 640, 0.64, 'var(--you)', true)}
        <em>+</em>
        {row(2, 'Spread Points', 154, 0.154, 'var(--you-mid)', at >= 1)}
        <hr />
        <p className={at >= 2 ? '' : 'is-waiting'}>
          <span>
            <Tag n={3} at={at} />
            Match Points
          </span>
          <b>{total}</b>
        </p>
      </div>
      <p className={`g-note${at >= 3 ? '' : ' is-waiting'}`}>Tap any number on the live screen to see this</p>
    </Scene>
  );
}
