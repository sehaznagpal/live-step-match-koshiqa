import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { info } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, ShoeIcon, sideClass, type Side } from '../components/atoms';
import { Press, SheetShell, type InfoSheetKind } from './InfoSheets';
import { firstHour, oppHours, pointsMax, spreadMax, stepCap, youHours, type Split } from './data';

export type PointsStyle = 'bar' | 'vs';
export type SpreadStyle = 'day' | 'hour';

type Both<T> = { you: T; opp: T };

const count = (n: number) => n.toLocaleString('en-US');
const whose = (side: Side) => (side === 'You' ? 'Your' : "Saksham's");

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

const Trophy = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 20h8M9.5 17h5v3h-5z" />
  </svg>
);

function Head({ art, flame, title, side, onClose }: { art: ReactNode; flame?: boolean; title?: string; side: Side; onClose: () => void }) {
  return (
    <div className="sheet-head">
      <span className={`sheet-art${flame ? ' is-flame' : ''}`}>{art}</span>
      {title && <h2>{title}</h2>}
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

function Calculation({ points, spread }: { points: Split; spread: number }) {
  const rows: [string, number, number, number, number][] = [
    ['Normal steps', points.normal, stepCap, pointsMax.steps, points.normalPoints],
    ['2× Boosted', points.boosted, stepCap, pointsMax.steps, points.boostPoints],
    ['Spread Score', spread, spreadMax, pointsMax.spread, points.spreadPoints],
  ];
  return (
    <div className="calc">
      {rows.map(([label, top, bottom, times, result]) => (
        <p key={label}>
          <span>{label}</span>
          <span>
            {count(top)} ÷ {count(bottom)} × {times}
          </span>
          <b>{result}</b>
        </p>
      ))}
      <p className="calc-total">
        <span>Total</span>
        <span>
          {points.normalPoints} + {points.boostPoints} + {points.spreadPoints}
        </span>
        <b>{count(points.points)}</b>
      </p>
    </div>
  );
}

function PointsSheet({ side, look, points, spread }: { side: Side; look: PointsStyle; points: Both<Split>; spread: Both<number> }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const key = side === 'You' ? 'you' : 'opp';
  const mine = points[key];
  const domain = Math.max(1000, mine.points, look === 'vs' ? Math.max(points.you.points, points.opp.points) : 0);
  const legend = [
    ['step', 'Step Points', `${mine.normalPoints} / ${pointsMax.steps}`, 'Normal steps'],
    ['spread', 'Spread Points', `${mine.spreadPoints} / ${pointsMax.spread}`, 'moving across the day'],
    ['boost', 'Boost Points', `+${mine.boostPoints}`, '2× Shoe steps, on top'],
  ].filter(([name]) => name !== 'boost' || mine.boostPoints > 0);
  return (
    <>
      {look === 'bar' ? (
        <>
          <div className={`sheet-big ${sideClass(side)}`}>
            <strong>
              <Num value={mine.points} />
            </strong>
            <h2>Step Match Points</h2>
          </div>
          <div className={sideClass(side)}>
            <Stack points={mine} domain={domain} at={0.15} />
            <MarkLabel domain={domain} />
            <div className="stack-legend">
              {legend.map(([name, label, value, from]) => (
                <p key={name} className={`is-${name}`}>
                  <span>
                    <i />
                    {label}
                  </span>
                  <b>{value}</b>
                  <small>{from}</small>
                </p>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <h2 className="sheet-title-plain">Step Match Points</h2>
          <div className="versus">
            {(['You', 'Opponent'] as const).map((who, row) => {
              const p = points[who === 'You' ? 'you' : 'opp'];
              return (
                <div key={who} className={sideClass(who)}>
                  <p className="versus-name">
                    <img src={`/assets/avatar-${who === 'You' ? 'you' : 'opp'}.jpg`} alt="" />
                    <span>{who === 'You' ? 'You' : 'Saksham'}</span>
                    <b>
                      <Num value={p.points} />
                    </b>
                  </p>
                  <Stack points={p} domain={domain} at={0.15 + row * 0.1} />
                  <p className="versus-parts">
                    <span>
                      <i className="is-step" />
                      Step Points <b>{p.normalPoints}</b> / {pointsMax.steps}
                    </span>
                    <span>
                      <i className="is-spread" />
                      Spread Points <b>{p.spreadPoints}</b> / {pointsMax.spread}
                    </span>
                    {p.boostPoints > 0 && (
                      <span>
                        <i className="is-boost" />
                        Boost Points <b>+{p.boostPoints}</b>
                      </span>
                    )}
                  </p>
                </div>
              );
            })}
            <MarkLabel domain={domain} />
            <p className="sheet-small">Step Points: Normal steps. Spread Points: moving across the day. Boost Points: 2× Shoe steps, on top.</p>
          </div>
        </>
      )}
      <p className="sheet-line">Steps count up to 15,000. 2× Shoe steps go on top.</p>
      <Press className="info-toggle sheet-toggle" aria-expanded={open} onClick={() => setOpen((was) => !was)}>
        {open ? 'Hide calculation' : 'Show calculation'}
        <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
      </Press>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className={`calc-clip ${sideClass(side)}`}
            initial={{ height: reduced ? 'auto' : 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={info.expand}
          >
            <Calculation points={mine} spread={spread[key]} />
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
      <p className="sheet-line">Normal steps stop at 15,000. 2× Boosted steps go beyond it.</p>
      <p className="sheet-small">Spread Score keeps counting after 15,000.</p>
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
      <div className="pair">
        <span>
          {shoe('off', 40)}
          <small>Shoe 1</small>
        </span>
        <i>then</i>
        <span>
          {shoe('off', 40)}
          <small>Shoe 2 unlocks after Shoe 1</small>
        </span>
      </div>
      <p className="sheet-line">2 per match. Use both before 15,000 steps. Boosted steps go beyond it.</p>
    </div>
  );
}

/* ---------- Spread Score ---------- */

const dotsFor = (steps: number) => Math.min(5, Math.floor(steps / 200));

function Day({ hours }: { hours: number[] }) {
  /* zero until the first walked hour, nothing after the last synced one */
  const day = Array.from({ length: 24 }, (_, h) => (h < firstHour ? 0 : hours[h - firstHour]));
  const counted = day
    .map((steps, h) => [dotsFor(steps ?? 0), h])
    .filter(([dots]) => dots)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 16)
    .map(([, h]) => h);
  return (
    <>
      <p className="day-notes">
        <span>1 dot = 200 steps ↓</span>
        <span>↓ 5 max an hour</span>
      </p>
      <div className="day">
        {[0, 6, 12, 18].map((start) => (
          <div key={start} className="day-row">
            <span>{['12 AM', '6 AM', '12 PM', '6 PM'][start / 6]}</span>
            {day.slice(start, start + 6).map((steps, i) => {
              const h = start + i;
              const dots = dotsFor(steps ?? 0);
              return (
                <Appear key={h} at={0.1 + h * 0.04} from={{ opacity: 0 }} className={`day-hour${steps === undefined ? ' is-empty' : counted.includes(h) ? ' is-best' : ''}`}>
                  {steps !== undefined && [0, 1, 2, 3, 4].map((d) => <i key={d} className={d < dots ? 'is-on' : undefined} />)}
                </Appear>
              );
            })}
          </div>
        ))}
      </div>
      <p className="day-key">
        <i />
        Best 16 hours count
      </p>
    </>
  );
}

function ExampleHour() {
  return (
    <div className="example">
      <div className="example-hour">
        {[0, 1, 2, 3, 4].map((d) => (
          <Appear key={d} at={0.15 + d * 0.14} from={{ opacity: 0, scale: 0.4 }}>
            <i />
            <span>200</span>
          </Appear>
        ))}
        <p>steps each, 5 max an hour</p>
      </div>
      <Appear at={0.9} className="example-sum">
        <b>× 16 hours = 80</b>
        <small>Best 16 hours count</small>
      </Appear>
    </div>
  );
}

function SpreadSheet({ side, look, score }: { side: Side; look: SpreadStyle; score: number }) {
  return (
    <div className={sideClass(side)}>
      <p className="sheet-score">
        <strong>
          <Num value={score} />
        </strong>
        <span>of {spreadMax}</span>
      </p>
      {look === 'day' ? <Day hours={side === 'You' ? youHours : oppHours} /> : <ExampleHour />}
      <p className="sheet-line">Move a little every hour. Every step counts, even after 15,000.</p>
      <p className="sheet-small">Extra active hours get a small penalty.</p>
    </div>
  );
}

export function NewSheet({
  kind,
  pointsStyle,
  spreadStyle,
  you,
  opp,
  spread,
  shoes,
  live,
  onClose,
}: {
  kind: InfoSheetKind;
  pointsStyle: PointsStyle;
  spreadStyle: SpreadStyle;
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
  const title = { points: undefined, steps: `${whose(side)} steps`, spread: side === 'You' ? 'Spread Score' : "Saksham's Spread Score", shoe: '2× Shoe' }[about];
  const art = {
    points: <Trophy />,
    steps: <ShoeIcon owner={side} size={40} flame="off" />,
    spread: <Glyph icon="Clock" />,
    shoe: <ShoeIcon owner={side} size={40} flame="live" />,
  }[about];
  return (
    <SheetShell label={title ?? `${whose(side)} Step Match Points`} className={` new-sheet ${sideClass(side)}`} onClose={onClose}>
      <Head art={art} flame={about === 'shoe'} title={title} side={side} onClose={onClose} />
      {about === 'points' && <PointsSheet side={side} look={pointsStyle} points={{ you, opp }} spread={spread} />}
      {about === 'steps' && <StepsSheet side={side} points={key === 'you' ? you : opp} shoes={shoes[key]} live={live[key]} />}
      {about === 'shoe' && <ShoeSheetInfo side={side} />}
      {about === 'spread' && <SpreadSheet side={side} look={spreadStyle} score={spread[key]} />}
      <Press className="info-done" onClick={onClose}>
        Got it
      </Press>
    </SheetShell>
  );
}
