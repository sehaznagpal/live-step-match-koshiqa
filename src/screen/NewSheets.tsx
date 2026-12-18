import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { info } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, ShoeIcon, sideClass, type Side } from '../components/atoms';
import { Press, SheetShell, type InfoSheetKind } from './InfoSheets';
import { oppHours, pointsMax, spreadMax, stepCap, youHours, type Split } from './data';

type Both<T> = { you: T; opp: T };

const count = (n: number) => n.toLocaleString('en-US');
const whose = (side: Side) => (side === 'You' ? 'Your' : "Saksham's");

const keyLines = {
  points: 'Up to 1,000 from steps and spread. Shoes add more.',
  steps: 'Normal steps stop at 15,000. Shoes take you beyond.',
  shoe: 'Doubles your steps for 30 minutes, twice a match.',
  spread: 'Move a little every hour.',
};

/* appears "at" seconds after the sheet opens; reduced motion starts at the end state */
function Appear({ at, className, children, from = { opacity: 0, y: 6 } }: { at: number; className?: string; children?: ReactNode; from?: Record<string, number | string> }) {
  const reduced = useReducedMotion();
  const to = Object.fromEntries(Object.keys(from).map((key) => [key, key === 'opacity' || key.startsWith('scale') ? 1 : key === 'width' ? '100%' : 0]));
  return (
    <motion.div className={className} initial={reduced ? false : from} animate={to} transition={{ delay: at, duration: 0.25, ease: info.sum.ease }}>
      {children}
    </motion.div>
  );
}

function Num({ value, delay = 0.1 }: { value: number; delay?: number }) {
  return useReducedMotion() ? <>{count(value)}</> : <CountUp value={value} fromZero delay={delay} duration={0.5} />;
}

const icon = (d: string, size: number) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const Star = ({ size = 26 }) => icon('M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z', size);
const Walker = ({ size = 28 }) => icon('M13.5 5.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4zM12.5 8l-1.5 6 3 2.5 1 5.5M11 14l-2.5 7.5M12.5 8L8.5 10v3.5M12.5 8l2 3.5 3 1', size);
const Lock = () => icon('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', 18);
const Plus = () => icon('M12 5v14M5 12h14', 18);

function Head({ art, plain, title, line, side, onClose }: { art: ReactNode; plain: boolean; title: string; line: string; side: Side; onClose: () => void }) {
  return (
    <div className="sheet-head">
      <div className="sheet-top">
        <span className={`sheet-art${plain ? ' is-plain' : ' is-flame'}`}>{art}</span>
        <h2>{title}</h2>
        <Press className="icon-button icon-button-close" aria-label="Close" onClick={onClose}>
          <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
        </Press>
      </div>
      <p className="sheet-line">{line}</p>
      {side === 'Opponent' && (
        <p className="info-sync">
          <Glyph icon="Refresh" />
          Synced 2h ago
        </p>
      )}
    </div>
  );
}

/* the full rules are not written yet, so the link only says so */
function Rules() {
  const [soon, setSoon] = useState(false);
  useEffect(() => {
    if (!soon) return;
    const timer = setTimeout(() => setSoon(false), 1800);
    return () => clearTimeout(timer);
  }, [soon]);
  return (
    <div className="sheet-rules">
      <Press className="sheet-link" onClick={() => setSoon(true)}>
        Read full rules ›
      </Press>
      <p className="sheet-toast" role="status">
        {soon && <span>Coming soon</span>}
      </p>
    </div>
  );
}

/* ---------- Step Match Points ---------- */

function Stack({ points, domain, at }: { points: Split; domain: number; at: number }) {
  const parts = [
    ['step', points.normalPoints],
    ['spread', points.spreadPoints],
    ['boost', points.boostPoints],
  ] as const;
  let left = 0;
  return (
    <div className="stack">
      <span className="stack-track" style={{ width: `${(1000 / domain) * 100}%` }} />
      {parts.map(([name, value], i) => {
        const x = (left / domain) * 100;
        left += value;
        if (!value) return null;
        return (
          <span key={name} className={`stack-part is-${name}`} style={{ left: `${x}%`, width: `${(value / domain) * 100}%` }}>
            <Appear at={at + i * 0.27} from={{ width: '0%' }} />
          </span>
        );
      })}
      <span className="stack-mark" style={{ left: `${(1000 / domain) * 100}%` }} />
    </div>
  );
}

function MarkLabel({ domain }: { domain: number }) {
  return (
    <p className="stack-note" style={{ paddingRight: `${(1 - 1000 / domain) * 100}%` }}>
      1,000
    </p>
  );
}

/* one row per part; opening the calculation adds how each was worked out under its row */
function PointsSheet({ points, spread, open }: { points: Split; spread: number; open: boolean }) {
  const reduced = useReducedMotion();
  const domain = Math.max(1000, points.points);
  const rows = [
    ['step', 'Step Points', `${points.normalPoints}`, `${count(points.normal)} normal steps · ${count(stepCap)} = ${pointsMax.steps}`],
    ['spread', 'Spread Points', `${points.spreadPoints}`, `Spread Score ${spread} · ${spreadMax} = ${pointsMax.spread}`],
    ['boost', 'Boost Points', `+${points.boostPoints}`, `${count(points.boosted)} boosted steps · same rate, on top`],
  ].filter(([name]) => name !== 'boost' || points.boostPoints > 0);
  const grow = { initial: { height: reduced ? 'auto' : 0, opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: info.expand } as const;
  return (
    <div className="points">
      <div>
        <div className="sheet-big">
          <strong>
            <Num value={points.points} />
          </strong>
        </div>
        <MarkLabel domain={domain} />
        <Stack points={points} domain={domain} at={0.15} />
      </div>
      <ul className="parts">
        {rows.map(([name, label, value, how]) => (
          <li key={name} className={`is-${name}`}>
            <p>
              <i />
              <span>{label}</span>
              <b>{value}</b>
            </p>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div className="part-how" {...grow}>
                  <small>{how}</small>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        ))}
        <AnimatePresence initial={false}>
          {open && (
            <motion.li className="part-total" {...grow}>
              <p>
                <span>Total</span>
                <b>{count(points.points)}</b>
              </p>
            </motion.li>
          )}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/* ---------- Steps ---------- */

function StepsSheet({ points, shoes, live }: { points: Split; shoes: number[]; live: number }) {
  const maxed = points.normal >= stepCap;
  return (
    <div className="steps">
      <div className="sum">
        <Appear at={0.1} className="sum-tile">
          <b>{count(points.normal)}</b>
          <span>Normal</span>
        </Appear>
        {shoes.map((steps, i) => (
          <Fragment key={i}>
            <i className="sum-sign">+</i>
            <Appear at={0.25 + i * 0.15} className={`sum-tile ${!steps ? 'is-unused' : live === i ? 'is-live' : 'is-used'}`}>
              <b>{steps ? count(steps) : '2×'}</b>
              <span>Shoe {i + 1}</span>
              {!steps ? <small>Not used</small> : live === i && <small>Live now</small>}
            </Appear>
          </Fragment>
        ))}
      </div>
      <Appear at={0.5} className="sum-total">
        <b>
          = <Num value={points.total} delay={0.5} />
        </b>
        <span>Total steps</span>
      </Appear>
      <div className="sum-progress">
        <span className="sum-meter">
          <span style={{ width: `${Math.min(1, points.normal / stepCap) * 100}%` }} />
        </span>
        <small>{maxed ? '15,000, maxed' : `${count(stepCap - points.normal)} normal steps left`}</small>
      </div>
      <p className="sheet-small">Spread keeps counting after 15,000.</p>
    </div>
  );
}

/* ---------- 2× Shoe ---------- */

function ShoeSheetInfo({ side }: { side: Side }) {
  const reduced = useReducedMotion();
  const shoe = (flame: 'off' | 'live' | 'ready', size = 46) => <ShoeIcon owner={side} size={size} flame={flame} />;
  return (
    <div className="how">
      <div className="strip">
        <Appear at={0.1} className="strip-step">
          <div>
            {shoe('ready')}
            <span className="strip-button">Activate</span>
          </div>
          <b>Pick a slot</b>
        </Appear>
        <Appear at={0.35} className="strip-step">
          <div>
            <span className="strip-flame">
              {shoe('off')}
              <motion.span initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.25 }}>
                {shoe('live')}
              </motion.span>
            </span>
            <span className="strip-time">30 min</span>
          </div>
          <b>Walk 30 min</b>
        </Appear>
        <Appear at={0.6} className="strip-step">
          <div>
            <p className="strip-double">
              <span>1,000</span>
              <motion.span initial={reduced ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.25 }}>
                <i>↓</i>
                <strong>2,000</strong>
              </motion.span>
            </p>
          </div>
          <b>Steps double</b>
        </Appear>
      </div>
      <ul className="facts">
        <li>
          {shoe('off', 20)}2 per match
        </li>
        <li>
          <Lock />
          Shoe 2 unlocks after Shoe 1
        </li>
        <li>
          <Walker size={18} />
          Use them before 15,000 steps
        </li>
        <li>
          <Plus />
          Boosted steps count beyond 15,000
        </li>
      </ul>
    </div>
  );
}

/* ---------- Spread Score ---------- */

const dotsFor = (steps: number) => Math.min(5, Math.floor(steps / 200));

/* read top to bottom as a sum: one hour, times the best 16, gives the score */
function SpreadSheet({ side, score, hours }: { side: Side; score: number; hours: number[] }) {
  const mine = side === 'You';
  const current = hours[hours.length - 1];
  const dots = dotsFor(current);
  const best = hours.map(dotsFor).sort((a, b) => b - a).slice(0, 16);
  return (
    <div className="spread">
      <div className="spread-block">
        <b>{mine ? 'This hour' : 'Their last hour'}</b>
        <p className="spread-dots">
          {[0, 1, 2, 3, 4].map((d) => (
            <Appear key={d} at={0.15 + d * 0.1} from={{ opacity: 0, scale: 0.4 }}>
              <i className={d < dots ? 'is-on' : undefined} />
            </Appear>
          ))}
        </p>
        <span>1 dot = 200 steps · 5 max</span>
        <em>{dots === 5 ? `Full ${mine ? 'this' : 'that'} hour` : `${count(1000 - current)} more steps to fill it`}</em>
      </div>
      <i className="spread-sign">×</i>
      <div className="spread-block">
        <b>{mine ? 'Your' : 'Their'} best 16 hours</b>
        <p className="spread-bars">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i}>
              <Appear at={0.5 + i * 0.03} from={{ opacity: 0 }}>
                <em style={{ height: `${((best[i] ?? 0) / 5) * 100}%` }} />
              </Appear>
            </i>
          ))}
        </p>
      </div>
      <i className="spread-sign">=</i>
      <p className="spread-score">
        <strong>
          <Num value={score} />
        </strong>
        <span>of {spreadMax}</span>
      </p>
      <p className="sheet-small">Counts after 15,000 too. Over 16 active hours lowers it slightly.</p>
    </div>
  );
}

export function NewSheet({
  kind,
  you,
  opp,
  spread,
  shoes,
  live,
  onClose,
}: {
  kind: InfoSheetKind;
  you: Split;
  opp: Split;
  spread: Both<number>;
  shoes: Both<number[]>;
  live: Both<number>;
  onClose: () => void;
}) {
  const side: Side = kind.startsWith('opp') ? 'Opponent' : 'You';
  const key = side === 'You' ? 'you' : 'opp';
  const [open, setOpen] = useState(false);
  const about = kind === 'points' || kind === 'opp' ? 'points' : kind === 'steps' || kind === 'oppSteps' ? 'steps' : kind === 'spread' || kind === 'oppSpread' ? 'spread' : 'shoe';
  const title = {
    points: side === 'You' ? 'Step Match Points' : "Saksham's Step Match Points",
    steps: `${whose(side)} steps`,
    spread: side === 'You' ? 'Spread Score' : "Saksham's Spread Score",
    shoe: '2× Shoe',
  }[about];
  const art = {
    points: <Star />,
    steps: <Walker />,
    spread: <Glyph icon="Clock" />,
    shoe: <ShoeIcon owner={side} size={40} flame="live" />,
  }[about];
  return (
    <SheetShell label={side === 'You' && about === 'points' ? 'Your Step Match Points' : title} className={` new-sheet ${sideClass(side)}`} onClose={onClose}>
      <Head art={art} plain={about !== 'shoe'} title={title} line={keyLines[about]} side={side} onClose={onClose} />
      {about === 'points' && <PointsSheet points={key === 'you' ? you : opp} spread={spread[key]} open={open} />}
      {about === 'steps' && <StepsSheet points={key === 'you' ? you : opp} shoes={shoes[key]} live={live[key]} />}
      {about === 'shoe' && <ShoeSheetInfo side={side} />}
      {about === 'spread' && <SpreadSheet side={side} score={spread[key]} hours={key === 'you' ? youHours : oppHours} />}
      <div className="sheet-end">
        <div className="sheet-links">
          {about === 'points' && (
            <Press className="info-toggle sheet-toggle" aria-expanded={open} onClick={() => setOpen((was) => !was)}>
              {open ? 'Hide calculation' : 'Show calculation'}
              <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
            </Press>
          )}
          <Rules />
        </div>
        {about === 'points' && <p className="chat-credit">Animated emoji: Google Noto, CC BY 4.0</p>}
        <Press className="info-done" onClick={onClose}>
          Got it
        </Press>
      </div>
    </SheetShell>
  );
}
