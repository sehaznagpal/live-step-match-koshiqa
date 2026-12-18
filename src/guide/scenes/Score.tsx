import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Pressable } from '../../components/atoms';
import { MatchSummary } from '../../screen/Content';
import { InfoSheet, type InfoSheetKind } from '../../screen/InfoSheets';
import { snapshot } from '../../screen/data';
import { fmt, Noto, Pop, Tick, TryIt, useScene } from '../kit';

export function Parts() {
  const reduced = useReducedMotion();
  const arc = (share: number, from: number, delay: number, color: string) => (
    <motion.circle
      cx="100"
      cy="100"
      r="72"
      stroke={color}
      initial={{ pathLength: reduced ? share : 0, pathOffset: from, opacity: reduced ? 1 : 0 }}
      animate={{ pathLength: share, pathOffset: from, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : delay }}
    />
  );
  return (
    <div className="g-mid">
      <Pop delay={1.6} className="g-label is-spread" from={{ opacity: 0, x: -16 }}>
        <span>Spread Points</span>
        <b>300</b>
      </Pop>
      <div className="g-donut">
        <svg viewBox="0 0 200 200" width="232" height="232" fill="none" strokeWidth="36" aria-hidden>
          <g transform="rotate(-90 100 100)">
            {arc(0.695, 0, 0.1, 'var(--you-strong)')}
            {arc(0.295, 0.7, 0.9, 'var(--you)')}
          </g>
        </svg>
        <p>
          <b>
            <Tick to={1000} duration={1.6} />
          </b>
          Match Points
        </p>
      </div>
      <Pop delay={1} className="g-label is-step" from={{ opacity: 0, x: 16 }}>
        <span>Step Points</span>
        <b>700</b>
      </Pop>
    </div>
  );
}

export function Slider() {
  const at = useScene([1700, 2100]);
  const [steps, setSteps] = useState(17000);
  const [touched, setTouched] = useState(false);
  const counted = Math.min(steps, 15000);
  const points = Math.round((counted / 15000) * 700);
  const reduced = useReducedMotion();
  /* the demo walks up on its own, then the handle is yours */
  const [shown, setShown] = useState(reduced ? 17000 : 0);
  useEffect(() => {
    if (reduced) return;
    const begun = performance.now() + 200;
    let frame = requestAnimationFrame(function run(now) {
      const t = Math.min(1, Math.max(0, (now - begun) / 1500));
      setShown(Math.round((17000 * t) / 100) * 100);
      if (t < 1) frame = requestAnimationFrame(run);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const walked = touched ? steps : shown;
  const share = (Math.min(walked, 15000) / 20000) * 100;
  return (
    <div className="g-mid">
      <div className="g-counts">
        <p>
          <b>{fmt(walked)}</b>steps
        </p>
        <p className="is-points">
          <b>{touched ? points : Math.round((Math.min(walked, 15000) / 15000) * 700)}</b>Step Points
        </p>
      </div>
      <div className={`g-slider${!touched && at === 1 ? ' is-shaking' : ''}`}>
        <span className="g-track">
          <span style={{ width: `${share}%` }} />
        </span>
        <span className="g-shoe" style={{ left: `${share}%` }}>
          <Noto char="👟" size={40} still={0.5} />
        </span>
        <span className="g-flag">
          <Noto char="🏁" size={32} still={0.5} />
          15,000 cap
        </span>
        {walked > 15000 && (
          <span className="g-spill" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </span>
        )}
        <input
          type="range"
          min={0}
          max={20000}
          step={500}
          value={walked}
          aria-label="Steps walked"
          onChange={(e) => {
            setSteps(Number(e.target.value));
            setTouched(true);
          }}
        />
      </div>
      <TryIt show={at === 2 && !touched} />
    </div>
  );
}

const DAY = [1000, 400, 800, 0, 1000, 600, 200, 1000, 800, 400, 1000, 600, 1000, 200, 800, 1000, 400, 600];
const earned = (s: number) => Math.min(5, Math.floor(s / 200));
/* only the best 16 hours count */
const counts = (day: number[]) => {
  const best = day.map((s, i) => ({ i, n: earned(s) })).sort((a, b) => b.n - a.n || a.i - b.i);
  return new Set(best.slice(0, 16).map((h) => h.i));
};

export function Hours() {
  const reduced = useReducedMotion();
  const [day, setDay] = useState(DAY);
  const [hour, setHour] = useState(reduced ? DAY.length : 0);
  useEffect(() => {
    if (reduced || hour >= DAY.length) return;
    const timer = setTimeout(() => setHour(hour + 1), 90);
    return () => clearTimeout(timer);
  }, [hour]);
  const best = counts(day);
  const score = day.reduce((sum, s, i) => sum + (i < hour && best.has(i) ? earned(s) : 0), 0);
  const done = hour >= day.length;
  return (
    <div className="g-mid is-lifted">
      <p className="g-score">
        <b>{score}</b>Spread Score
      </p>
      <div className="g-hours" data-noswipe>
        {day.map((s, i) => (
          <Pressable key={i} aria-label={`Hour ${i + 1}: ${fmt(s)} steps. Add 200 steps`} className={done && best.has(i) ? 'is-best' : ''} onClick={() => setDay((all) => all.map((v, j) => (j === i ? (v >= 1000 ? 0 : v + 200) : v)))}>
            {i === hour - 1 && !done && (
              <motion.span layoutId="walker" className="g-walker" transition={timing.spring}>
                🚶
              </motion.span>
            )}
            {Array.from({ length: i < hour ? earned(s) : 0 }, (_, n) => (
              <i key={n} />
            ))}
            {done && !best.has(i) && <em>−</em>}
          </Pressable>
        ))}
      </div>
      <p className="g-caption">Best 16 hours count · 200 steps a block</p>
      <TryIt show={done} />
    </div>
  );
}

export function Board() {
  const at = useScene([400, 1000, 2400, 2900, 3500]);
  const kind: InfoSheetKind | undefined = at >= 2 && at < 3 ? 'steps' : at >= 5 ? 'spread' : undefined;
  const tap = at >= 1 && at < 2 ? 'steps' : at === 4 ? 'spread' : undefined;
  return (
    <div className="g-board">
      <MatchSummary data={snapshot} onOpen={() => {}} variant="rows" shoes={{}} />
      {tap && (
        <Pop key={tap} className={`g-hand is-${tap}`} from={{ opacity: 0, y: 32 }}>
          <Noto char="👆" size={48} />
        </Pop>
      )}
      {/* the real breakdown sheet, inside the stage */}
      <div className="g-sheet" inert>
        <AnimatePresence>{kind && <InfoSheet key={kind} kind={kind} you={snapshot.you} opp={snapshot.opp} youBonus={0} onClose={() => {}} />}</AnimatePresence>
      </div>
    </div>
  );
}
