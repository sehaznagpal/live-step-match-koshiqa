import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Pressable } from '../../components/atoms';
import { fmt, Icon, KeyPoint, Scene, Tick, useBeats, useCount } from '../kit';

export function Parts() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1100, 1100, 1100]);
  const arc = (share: number, from: number, color: string) => (
    <motion.circle
      cx="100"
      cy="100"
      r="76"
      stroke={color}
      initial={{ pathLength: reduced ? share : 0, pathOffset: from, opacity: reduced ? 1 : 0 }}
      animate={{ pathLength: share, pathOffset: from, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.7, ease: timing.enter.ease }}
    />
  );
  const parts = [
    { name: 'Step Points', value: 700, note: 'How much you walk', swatch: 'var(--you)' },
    { name: 'Spread Points', value: 300, note: 'How you spread it', swatch: 'var(--you-mid)' },
  ];
  return (
    <Scene beats={['Step Points', 'Spread Points', 'Together']} at={at}>
      <div className="g-donut">
        <svg viewBox="0 0 200 200" width="192" height="192" fill="none" strokeWidth="32" aria-hidden>
          <g transform="rotate(-90 100 100)">
            {arc(0.695, 0, 'var(--you)')}
            {at >= 1 && arc(0.295, 0.7, 'var(--you-mid)')}
          </g>
        </svg>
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
              {part.name}
              <small>{part.note}</small>
            </span>
            <b>{part.value}</b>
          </li>
        ))}
      </ul>
    </Scene>
  );
}

const MAX = 18000;
const at15 = (steps: number) => `${(steps / MAX) * 100}%`;

export function Slider() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1800, 900, 1200]);
  const [set, setSet] = useState<number>();
  /* the demo walks to the cap, holds, then walks past it */
  const [shown, setShown] = useState(reduced ? 17000 : 0);
  useEffect(() => {
    if (reduced || at === 1 || at > 2) return;
    const [from, to, time, wait] = at === 0 ? [0, 15000, 1400, 200] : [15000, 17000, timing.count * 1000, 0];
    const begun = performance.now() + wait;
    let frame = requestAnimationFrame(function run(now) {
      const t = Math.min(1, Math.max(0, (now - begun) / time));
      setShown(Math.round((from + (to - from) * (1 - (1 - t) ** 3)) / 100) * 100);
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, [at]);
  const walked = set ?? shown;
  const yours = at === 3;
  return (
    <Scene beats={['Walk', 'Hit 15k', 'Extra stops']} at={at}>
      <div className="g-stats">
        <p>
          <small>Steps</small>
          <b>{fmt(walked)}</b>
        </p>
        <p>
          <small>Step Points</small>
          <b>{Math.round((Math.min(walked, 15000) / 15000) * 700)}</b>
        </p>
      </div>
      <div className="g-slider">
        <span className="g-flag" style={{ left: at15(15000) }}>
          <svg viewBox="0 0 20 16" width="20" height="16" aria-hidden>
            <path d="M1 1h18l-5 5.500 5 5.5H1z" fill="var(--text-primary)" />
          </svg>
          Cap
        </span>
        <span className="g-track">
          <span className="g-fill-bar" style={{ transform: `scaleX(${Math.min(walked, 15000) / MAX})` }} />
          {walked > 15000 && <span className="g-over" style={{ left: at15(15000), width: at15(walked - 15000) }} />}
        </span>
        <span className="g-rider" style={{ transform: `translateX(${(walked / MAX) * 100}%)` }}>
          <i className={yours && set === undefined ? 'is-pulsing' : ''} />
        </span>
        <span className="g-scale">
          {[0, 5000, 10000, 15000].map((tick) => (
            <span key={tick} style={{ left: at15(tick) }}>
              {tick ? `${tick / 1000}k` : 0}
            </span>
          ))}
        </span>
        <input type="range" min={0} max={MAX} step={500} value={walked} aria-label="Steps walked" disabled={!yours} onChange={(e) => setSet(Number(e.target.value))} />
      </div>
      <span className={`g-try${yours && set === undefined ? '' : ' is-waiting'}`}>Drag to try</span>
    </Scene>
  );
}

/* 6 AM to 11 PM; the two quietest hours are the last two */
const DAY = [1000, 400, 800, 600, 1000, 600, 200, 1000, 800, 400, 1000, 600, 1000, 200, 800, 400, 0, 0];
const earned = (s: number) => Math.min(5, Math.floor(s / 200));
/* only the best 16 hours count */
const counts = (day: number[]) => {
  const best = day.map((s, i) => ({ i, n: earned(s) })).sort((a, b) => b.n - a.n || a.i - b.i);
  return new Set(best.slice(0, 16).map((h) => h.i));
};
const clock = (i: number) => `${((i + 5) % 12) + 1}${i + 6 < 12 ? 'a' : 'p'}`;

export function Hours() {
  const reduced = !!useReducedMotion();
  const at = useBeats([2400, 900]);
  const [day, setDay] = useState(DAY);
  const [hour, setHour] = useState(reduced ? DAY.length : 0);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (reduced || hour >= DAY.length) return;
    const timer = setTimeout(() => setHour(hour + 1), 120);
    return () => clearTimeout(timer);
  }, [hour]);
  const best = counts(day);
  const band = at >= 1;
  const done = at === 2;
  const score = day.reduce((sum, s, i) => sum + (i < hour && best.has(i) ? earned(s) : 0), 0);
  /* the bracket only holds while the best 16 are still the first 16 */
  const bracket = day.every((_, i) => best.has(i) === i < 16);
  return (
    <Scene beats={['Hours fill', 'Best 16 count']} at={at} className="is-tight">
      <p className="g-score">
        <b>{score}</b>
        <span>
          Spread Score <em>of 80</em>
        </span>
      </p>
      <p className="g-caption">1 block = 200 steps · max 5 per hour</p>
      <div className="g-hours" data-noswipe>
        {day.map((s, i) => (
          <Pressable
            key={i}
            aria-label={`${clock(i)}: ${fmt(s)} steps. Add 200 steps`}
            className={`${band && !best.has(i) ? 'is-out' : ''}${done && !touched && !i ? ' is-hint' : ''}`}
            onClick={() => {
              setTouched(true);
              setDay((all) => all.map((v, j) => (j === i ? (v >= 1000 ? 0 : v + 200) : v)));
            }}
          >
            <span className={`g-add${done ? '' : ' is-waiting'}`}>+</span>
            <span className="g-stack">
              {Array.from({ length: i < hour ? earned(s) : 0 }, (_, n) => (
                <i key={n} />
              ))}
            </span>
            <small>{i % 3 ? '' : clock(i)}</small>
          </Pressable>
        ))}
      </div>
      <div className={`g-bracket${band && bracket ? '' : ' is-waiting'}`}>
        <span>Best 16 count</span>
        <span>Not counted</span>
      </div>
      <span className={`g-try${done && !touched ? '' : ' is-waiting'}`}>Tap a column</span>
      <KeyPoint line="Short walks every hour beat one long walk." show={done} delay={0.4} />
    </Scene>
  );
}

export function Sum() {
  const at = useBeats([1100, 1100, 1100]);
  const total = useCount(at >= 2 ? 794 : 0, 0);
  const bar = (share: number, from: number, className: string, on: boolean) => (
    <span className={className} style={{ left: `${from}%`, width: `${share}%`, transform: `scaleX(${on ? 1 : 0})` }} />
  );
  return (
    <Scene beats={['Step Points', 'Spread Points', 'Match Points']} at={at}>
      <div className="g-sum">
        <p>
          <span>Step Points</span>
          <b>640</b>
        </p>
        <div className="g-bar">{bar(64, 0, 'is-step', true)}</div>
        <i>+</i>
        <p className={at >= 1 ? '' : 'is-waiting'}>
          <span>Spread Points</span>
          <b>154</b>
        </p>
        <div className="g-bar">{bar(15.4, 0, 'is-spread', at >= 1)}</div>
        <i>=</i>
        <p className={`is-total${at >= 2 ? '' : ' is-waiting'}`}>
          <span>Match Points</span>
          <b>{total}</b>
        </p>
        <div className="g-bar">
          {bar(64, 0, 'is-step', at >= 2)}
          {bar(15.4, 64, 'is-spread', at >= 2)}
        </div>
      </div>
      <p className={`g-note${at >= 3 ? '' : ' is-waiting'}`}>
        <Icon d="tap" size={16} />
        Tap any number on the live screen for this breakdown
      </p>
    </Scene>
  );
}
