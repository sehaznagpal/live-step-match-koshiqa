import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Pressable } from '../../components/atoms';
import { MatchSummary } from '../../screen/Content';
import { NewSheet } from '../../screen/NewSheets';
import { shoeBonus, snapshot, split } from '../../screen/data';
import { Caption, fmt, Icon, KeyPoint, LiveLook, Pop, Ripple, Tick, TryIt, useBeats } from '../kit';

export function Parts() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1200, 1200, 1200]);
  const arc = (share: number, from: number, color: string) => (
    <motion.circle
      cx="100"
      cy="100"
      r="72"
      stroke={color}
      initial={{ pathLength: reduced ? share : 0, pathOffset: from, opacity: reduced ? 1 : 0 }}
      animate={{ pathLength: share, pathOffset: from, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.7, ease: timing.enter.ease }}
    />
  );
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Step Points', 'Spread Points', 'Together']} />
      <div className={`g-label is-spread${at >= 1 ? '' : ' is-waiting'}`}>
        <span>Spread Points</span>
        <b>300</b>
      </div>
      <div className="g-donut">
        <svg viewBox="0 0 200 200" width="232" height="232" fill="none" strokeWidth="36" aria-hidden>
          <g transform="rotate(-90 100 100)">
            {arc(0.695, 0, 'var(--you-strong)')}
            {at >= 1 && arc(0.295, 0.7, 'var(--you-mid)')}
          </g>
        </svg>
        <p>
          <b>{at >= 2 ? <Tick to={1000} /> : '\u00a0'}</b>
          {at >= 2 ? 'Match Points' : ''}
        </p>
      </div>
      <Pop className="g-label is-step" from={{ opacity: 0 }}>
        <span>Step Points</span>
        <b>700</b>
      </Pop>
    </div>
  );
}

export function Slider() {
  const reduced = !!useReducedMotion();
  const at = useBeats([1900, 1000, 1300]);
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
  const share = Math.min(walked, 15000) / 20000;
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Walk', 'Hit 15,000', 'Extra steps stop counting']} />
      <div className="g-counts">
        <p>
          <b>{fmt(walked)}</b>steps
        </p>
        <p className="is-points">
          <b>{Math.round((Math.min(walked, 15000) / 15000) * 700)}</b>Step Points
        </p>
      </div>
      <div className="g-slider">
        <span className="g-track">
          <span style={{ transform: `scaleX(${share})` }} />
        </span>
        <span className="g-rider" style={{ transform: `translateX(${share * 100}%)` }}>
          <i />
        </span>
        <motion.span className="g-flag" initial={false} animate={{ scale: at === 1 ? [1, 1.04, 1] : 1 }} transition={{ duration: 0.4 }}>
          <span className={walked >= 15000 ? 'is-locked' : ''}>
            <Icon d="flag" size={20} />
          </span>
          15,000 cap
        </motion.span>
        {walked > 15000 && (
          <span className="g-spill" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <motion.i key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: reduced ? 0.3 : [0, 1, 0.25], x: 0 }} transition={{ duration: 0.7, delay: i * timing.stagger }} />
            ))}
          </span>
        )}
        <input type="range" min={0} max={20000} step={500} value={walked} aria-label="Steps walked" disabled={at < 3} onChange={(e) => setSet(Number(e.target.value))} />
      </div>
      <TryIt show={at === 3 && set === undefined} />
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
  const reduced = !!useReducedMotion();
  const at = useBeats([2400, 900]);
  const [day, setDay] = useState(DAY);
  const [hour, setHour] = useState(reduced ? DAY.length : 0);
  useEffect(() => {
    if (reduced || hour >= DAY.length) return;
    const timer = setTimeout(() => setHour(hour + 1), 120);
    return () => clearTimeout(timer);
  }, [hour]);
  const best = counts(day);
  const band = at >= 1;
  const score = day.reduce((sum, s, i) => sum + (i < hour && best.has(i) ? earned(s) : 0), 0);
  return (
    <div className="g-mid is-lifted">
      <Caption at={at} beats={['Each hour adds up to 5', 'Best 16 hours count']} />
      <p className="g-score">
        <b>{score}</b>Spread Score
      </p>
      <div className="g-hours" data-noswipe>
        {day.map((s, i) => (
          <Pressable key={i} aria-label={`Hour ${i + 1}: ${fmt(s)} steps. Add 200 steps`} className={band && best.has(i) ? 'is-best' : ''} onClick={() => setDay((all) => all.map((v, j) => (j === i ? (v >= 1000 ? 0 : v + 200) : v)))}>
            {i === hour - 1 && hour < day.length && <span className="g-cursor" />}
            {Array.from({ length: i < hour ? earned(s) : 0 }, (_, n) => (
              <i key={n} />
            ))}
            {band && !best.has(i) && <em>−</em>}
          </Pressable>
        ))}
      </div>
      <p className="g-caption">1 block = 200 steps</p>
      <div className="g-try-slot">
        <TryIt show={at === 2} />
      </div>
      {at === 2 && <KeyPoint line="Short walks every hour beat one long walk." delay={0.4} />}
    </div>
  );
}

/* the current breakdown sheets, whole, shrunk to fit the stage */
const myShoes = [shoeBonus, 0];

export function Board() {
  const { summary } = useContext(LiveLook);
  const at = useBeats([1200, 2200, 1500]);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  /* each sheet keeps its own height, so it is shrunk by as much as it needs to be whole */
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const inner = sheet.current?.querySelector<HTMLElement>('.info-sheet');
    if (!inner) return;
    const watch = new ResizeObserver(() => setScale(Math.min((box.current!.clientWidth - 24) / 393, (box.current!.clientHeight - 56) / inner.offsetHeight)));
    watch.observe(inner);
    return () => watch.disconnect();
  }, [at >= 1, at >= 3]);
  useLayoutEffect(() => {
    const el = box.current!;
    /* where the two numbers sit, for the taps */
    const frame = el.getBoundingClientRect();
    const k = frame.width / el.clientWidth;
    const values = [...el.querySelectorAll('.sb-section .value')];
    setSpots(
      [fmt(snapshot.you.steps), String(snapshot.you.spread)].map((text) => {
        const r = values.find((v) => v.textContent?.trim() === text)?.getBoundingClientRect();
        return r ? { x: (r.left + r.width / 2 - frame.left) / k, y: (r.top + r.height / 2 - frame.top) / k } : { x: el.clientWidth / 2, y: el.clientHeight / 2 };
      }),
    );
  }, []);
  const [tapped, setTapped] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTapped(true), 600);
    return () => clearTimeout(timer);
  }, []);
  const spread = at >= 3;
  return (
    <div className="g-board" ref={box}>
      <Caption at={at} beats={['Tap your steps', 'See the breakdown', 'Tap your Spread Score', 'Every number opens']} />
      <div className={`g-scoreboard${at === 1 || at === 3 ? ' is-behind' : ''}`}>
        <MatchSummary data={snapshot} onOpen={() => {}} variant={summary} shoes={{ you: { live: false, count: 1, bonus: shoeBonus } }} />
      </div>
      {at === 0 && tapped && spots[0] && <Ripple {...spots[0]} />}
      {at === 2 && spots[1] && <Ripple {...spots[1]} />}
      {at >= 1 && (
        /* it drops out of the way for the second tap, then comes back with the other sheet */
        <motion.div className="g-sheet-drop" initial={false} animate={{ y: at === 2 ? '100%' : '0%' }} transition={timing.enter}>
          <div ref={sheet} className={`g-sheet${spread ? ' is-swapped' : ''}`} style={{ transform: `scale(${scale})` }} inert>
            <NewSheet
              kind={spread ? 'spread' : 'steps'}
              you={split(snapshot.you, shoeBonus)}
              opp={split(snapshot.opp, 0)}
              spread={{ you: snapshot.you.spread, opp: snapshot.opp.spread }}
              shoes={{ you: myShoes, opp: [0, 0] }}
              live={{ you: -1, opp: -1 }}
              onClose={() => {}}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}
