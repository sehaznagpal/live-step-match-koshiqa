import { useEffect, useState, type ReactNode } from 'react';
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
  points: 'Steps and Spread give up to 1,000 points. 2× Shoe points go on top.',
  steps: 'Normal steps stop at 15,000. 2× Shoes take you beyond it.',
  shoe: 'Double your steps for 30 minutes, twice a match.',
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
const Lock = () => icon('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', 16);

function Head({ art, plain, title, line, side, onClose }: { art: ReactNode; plain: boolean; title: string; line: string; side: Side; onClose: () => void }) {
  return (
    <div className="sheet-head">
      <span className={`sheet-art${plain ? ' is-plain' : ' is-flame'}`}>{art}</span>
      <h2>{title}</h2>
      <p className="sheet-line">{line}</p>
      {side === 'Opponent' && (
        <p className="info-sync">
          <Glyph icon="Refresh" />
          Saksham synced 2h ago
        </p>
      )}
      <Press className="icon-button icon-button-close" aria-label="Close" onClick={onClose}>
        <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
      </Press>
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
      <span>1,000 (Boost can pass it)</span>
    </p>
  );
}

/* a receipt: what you did, and the points it gave */
function Calculation({ side, points, spread }: { side: Side; points: Split; spread: number }) {
  const rows: { key: string; art: ReactNode; what: string; got: string; note: string }[] = [
    { key: 'step', art: <Walker size={20} />, what: `${count(points.normal)} normal steps`, got: `${points.normalPoints} points`, note: `${count(stepCap)} steps = ${pointsMax.steps} points` },
    { key: 'boost', art: <ShoeIcon owner={side} size={24} flame="off" />, what: `${count(points.boosted)} boosted steps`, got: `+${points.boostPoints} points`, note: 'same rate, on top' },
    { key: 'spread', art: <Glyph icon="Clock" />, what: `Spread Score ${spread}`, got: `${points.spreadPoints} points`, note: `${spreadMax} = ${pointsMax.spread} points` },
  ];
  return (
    <div className="calc">
      {rows
        .filter((row) => row.key !== 'boost' || points.boosted > 0)
        .map((row) => (
          <div key={row.key} className={`calc-row is-${row.key}`}>
            <span className="calc-icon">{row.art}</span>
            <span>{row.what}</span>
            <span className="calc-arrow">→</span>
            <b>{row.got}</b>
            <small>{row.note}</small>
          </div>
        ))}
      <p className="calc-total">
        <span>Total</span>
        <b>{count(points.points)} points</b>
      </p>
    </div>
  );
}

function PointsSheet({ side, points, spread }: { side: Side; points: Split; spread: number }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const domain = Math.max(1000, points.points);
  const legend = [
    ['step', 'Step Points', `${points.normalPoints}`],
    ['spread', 'Spread Points', `${points.spreadPoints}`],
    ['boost', 'Boost Points', `+${points.boostPoints}`],
  ].filter(([name]) => name !== 'boost' || points.boostPoints > 0);
  return (
    <>
      <div>
        <div className="sheet-big">
          <strong>
            <Num value={points.points} />
          </strong>
        </div>
        <Stack points={points} domain={domain} at={0.15} />
        <MarkLabel domain={domain} />
        <div className="stack-legend">
          {legend.map(([name, label, value]) => (
            <p key={name} className={`is-${name}`}>
              <span>
                <i />
                {label}
              </span>
              <b>{value}</b>
            </p>
          ))}
        </div>
      </div>
      <Press className="info-toggle sheet-toggle" aria-expanded={open} onClick={() => setOpen((was) => !was)}>
        {open ? 'Hide calculation' : 'Show calculation'}
        <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
      </Press>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="calc-clip"
            initial={{ height: reduced ? 'auto' : 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={info.expand}
          >
            <Calculation side={side} points={points} spread={spread} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- Steps ---------- */

function StepsSheet({ side, points, shoes, live }: { side: Side; points: Split; shoes: number[]; live: number }) {
  const maxed = points.normal >= stepCap;
  return (
    <div className={sideClass(side)}>
      <div className="sum">
        <Appear at={0.1} className="sum-part is-normal">
          <div className="sum-tile">
            <b>{count(points.normal)}</b>
            <span>Normal steps</span>
          </div>
          <span className="sum-meter">
            <span style={{ width: `${(points.normal / stepCap) * 100}%` }} />
          </span>
          <small>{maxed ? '15,000, maxed' : `${count(stepCap - points.normal)} left`}</small>
        </Appear>
        {shoes.map((steps, i) => (
          <Appear key={i} at={0.3 + i * 0.2} className="sum-part">
            <i className="sum-sign">+</i>
            <div className={`sum-tile ${!steps ? 'is-unused' : live === i ? 'is-live' : 'is-used'}`}>
              <b>{steps ? count(steps) : '2×'}</b>
              <span>Shoe {i + 1}</span>
              <em>{live === i ? 'live now' : steps ? '2× Boosted' : 'not used'}</em>
            </div>
          </Appear>
        ))}
        <Appear at={0.55} className="sum-part">
          <i className="sum-sign">=</i>
          <div className="sum-tile is-total">
            <b>
              <Num value={points.total} delay={0.55} />
            </b>
            <span>Total steps</span>
          </div>
        </Appear>
      </div>
      <p className="sheet-small">Spread keeps counting after 15,000</p>
    </div>
  );
}

/* ---------- 2× Shoe ---------- */

function ShoeSheetInfo({ side }: { side: Side }) {
  const reduced = useReducedMotion();
  const shoe = (flame: 'off' | 'live' | 'ready', size = 46) => <ShoeIcon owner={side} size={size} flame={flame} />;
  return (
    <div className={sideClass(side)}>
      <div className="strip">
        <Appear at={0.1} className="strip-step">
          <div>
            {shoe('ready')}
            <span className="strip-button">Activate</span>
          </div>
          <b>Pick a slot</b>
          <small>this or the next 30 min</small>
        </Appear>
        <Appear at={0.45} className="strip-step">
          <div>
            <span className="strip-flame">
              {shoe('off')}
              <motion.span initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65, duration: 0.25 }}>
                {shoe('live')}
              </motion.span>
            </span>
            <span className="strip-time">30 min</span>
          </div>
          <b>Walk</b>
          <small>for 30 minutes</small>
        </Appear>
        <Appear at={0.8} className="strip-step">
          <div>
            <span className="strip-double">
              <motion.span initial={{ opacity: reduced ? 0 : 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.05, duration: 0.15 }}>
                1,000
              </motion.span>
              <motion.strong initial={reduced ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.15, duration: 0.2 }}>
                2,000
              </motion.strong>
            </span>
          </div>
          <b>Steps double</b>
          <small>1,000 counts as 2,000</small>
        </Appear>
      </div>
      <ul className="facts">
        <li>
          {shoe('off', 22)}2 per match
        </li>
        <li>
          <Lock />
          Shoe 2 after Shoe 1
        </li>
        <li>
          <Walker size={16} />
          Use before 15,000 steps
        </li>
      </ul>
      <p className="sheet-small">Boosted steps count beyond 15,000.</p>
    </div>
  );
}

/* ---------- Spread Score ---------- */

const dotsFor = (steps: number) => Math.min(5, Math.floor(steps / 200));

/* one hour up close, then the best 16 that add up to the score */
function SpreadSheet({ side, score, hours }: { side: Side; score: number; hours: number[] }) {
  const mine = side === 'You';
  const current = hours[hours.length - 1];
  const dots = dotsFor(current);
  const best = hours.map(dotsFor).sort((a, b) => b - a).slice(0, 16);
  return (
    <div className={sideClass(side)}>
      <div className="spread">
        <p className="spread-score">
          <strong>
            <Num value={score} />
          </strong>
          <span>of {spreadMax}</span>
        </p>
        <div className="spread-hour">
          <b>{mine ? 'This hour' : 'Their last hour'}</b>
          <p className="spread-dots">
            {[0, 1, 2, 3, 4].map((d) => (
              <Appear key={d} at={0.15 + d * 0.1} from={{ opacity: 0, scale: 0.4 }}>
                <i className={d < dots ? 'is-on' : undefined} />
              </Appear>
            ))}
          </p>
          <span>1 dot = 200 steps</span>
          <span>5 max an hour</span>
        </div>
        <div className="spread-best">
          <span>× {mine ? 'your' : 'their'} best 16 hours</span>
          <p>
            {Array.from({ length: 16 }, (_, i) => (
              <i key={i}>
                <Appear at={0.5 + i * 0.03} from={{ opacity: 0 }}>
                  <em style={{ height: `${((best[i] ?? 0) / 5) * 100}%` }} />
                </Appear>
              </i>
            ))}
          </p>
        </div>
      </div>
      <p className="spread-hint">{dots === 5 ? (mine ? 'This hour is full' : 'Their last hour was full') : `${count(1000 - current)} more steps to fill ${mine ? 'this' : 'that'} hour`}</p>
      <div className="sheet-foot">
        <p className="sheet-small">Steps after 15,000 still count here.</p>
        <p className="sheet-small">Extra active hours beyond 16 slightly lower {mine ? 'your' : 'the'} score.</p>
      </div>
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
      {about === 'points' && <PointsSheet side={side} points={key === 'you' ? you : opp} spread={spread[key]} />}
      {about === 'steps' && <StepsSheet side={side} points={key === 'you' ? you : opp} shoes={shoes[key]} live={live[key]} />}
      {about === 'shoe' && <ShoeSheetInfo side={side} />}
      {about === 'spread' && <SpreadSheet side={side} score={spread[key]} hours={key === 'you' ? youHours : oppHours} />}
      <Rules />
      <Press className="info-done" onClick={onClose}>
        Got it
      </Press>
    </SheetShell>
  );
}
