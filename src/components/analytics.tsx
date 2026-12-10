import { useContext, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { barFill, disclose, toggle } from '../motion';
import { opponent, you } from '../data';
import { CountUp, SyncContext } from './animated';
import { Glyph, Pressable, ShoeIcon, sideClass, useFillInView, useSeen, type Side } from './atoms';
import { Button } from './molecules';

const max = { Steps: 700, Spread: 300 };

function usePlayer(side: Side) {
  const { synced } = useContext(SyncContext);
  const data = side === 'You' ? you : synced ? opponent.after : opponent.before;
  return { total: data.points, Steps: data.stepPoints, Spread: data.spreadPoints };
}

const captions = {
  Steps: (n: number) => `+${n} at 15,000`,
  Spread: (n: number) => `+${n} still open`,
};

export function PointsBar({
  player = 'You',
  kind = 'Steps',
  state = 'Filling',
}: {
  player?: Side;
  kind?: 'Steps' | 'Spread';
  state?: 'Filling' | 'Maxed';
}) {
  const [ref, inView] = useFillInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const points = usePlayer(player);
  // Each number counts up the first time it scrolls into view.
  const [valueRef, valueSeen] = useSeen<HTMLElement>();
  const maxed = state === 'Maxed';
  const value = maxed ? max[kind] : points[kind];
  const width = `${(value / max[kind]) * 100}%`;
  return (
    <div className={`points-bar ${sideClass(player)}`}>
      <div className="points-top">
        {kind === 'Steps' ? <ShoeIcon owner={player} size={18} /> : <Glyph icon="Clock" />}
        <span className="points-label">{kind === 'Steps' ? 'Step Points' : 'Spread Points'}</span>
        {maxed && <span className="maxed">MAXED</span>}
        <span className="points-value">
          <strong ref={valueRef}>
            <CountUp value={value} fromZero start={valueSeen} />
          </strong>
          <span>/ {max[kind]}</span>
        </span>
      </div>
      <div className="points-track" ref={ref}>
        <motion.div
          // A new key per player restarts the fill from empty.
          key={player}
          className="points-fill"
          initial={{ width: '0%' }}
          animate={{ width: inView || reduced ? width : '0%' }}
          transition={reduced ? { duration: 0 } : barFill}
        />
      </div>
      <p className="points-caption">
        {maxed ? "extra steps don't score" : <CountUp value={max[kind] - value} format={captions[kind]} />}
      </p>
    </div>
  );
}

export function SegmentedToggle<T extends string>({
  options,
  active,
  onChange,
  id,
}: {
  options: { value: T; label: string }[];
  active: T;
  onChange: (value: T) => void;
  /** Unique per toggle, so each pill slides on its own. */
  id: string;
}) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((option) => (
        <Pressable
          key={option.value}
          role="radio"
          aria-checked={active === option.value}
          className={active === option.value ? 'active' : ''}
          onClick={(event) => {
            event.stopPropagation();
            onChange(option.value);
          }}
        >
          {active === option.value && (
            <motion.span layoutId={id} className="segmented-pill" transition={toggle} />
          )}
          <span>{option.label}</span>
        </Pressable>
      ))}
    </div>
  );
}

export function ScoreBreakdown({ player: initial = 'You' }: { player?: Side }) {
  const [player, setPlayer] = useState<Side>(initial);
  const { total } = usePlayer(player);
  const [totalRef, totalSeen] = useSeen<HTMLParagraphElement>();
  return (
    <section className="score-breakdown">
      <div className="breakdown-header">
        <div>
          <h2>Score breakdown</h2>
          <p className={`section-subtitle breakdown-total ${sideClass(player)}`} ref={totalRef}>
            <strong>
              <CountUp value={total} fromZero start={totalSeen} />
            </strong>
            <span>of 1,000 Match Points</span>
          </p>
        </div>
        <SegmentedToggle<Side>
          id="player-pill"
          options={[
            { value: 'You', label: 'You' },
            { value: 'Opponent', label: 'Saksham' },
          ]}
          active={player}
          onChange={setPlayer}
        />
      </div>
      <PointsBar player={player} kind="Steps" />
      <PointsBar player={player} kind="Spread" />
      <Button kind="Text" label="How points work ›" />
    </section>
  );
}

export type HourRowState = 'Won' | 'Lost' | 'Even' | 'Not synced' | 'Not played';

export type Hour = { hour: string; you: string; opp: string; diff: string };

export function HourRow({ state = 'Won', hour }: { state?: HourRowState; hour: Hour }) {
  return (
    <div className={`hour-row state-${state.toLowerCase().replace(' ', '-')}`}>
      <span>{hour.hour}</span>
      <span>{hour.you}</span>
      <span>{hour.opp}</span>
      <span>{hour.diff}</span>
    </div>
  );
}

const hours: [HourRowState, string, string, string, string][] = [
  ['Not played', '5 – 6 PM', '–', '–', '–'],
  ['Not synced', '4 – 5 PM', '1,032', '–', '–'],
  ['Not synced', '3 – 4 PM', '1,900', '–', '–'],
  ['Not synced', '2 – 3 PM', '1,500', '–', '–'],
  ['Won', '1 – 2 PM', '2,100', '1,800', '+300'],
  ['Won', '12 – 1 PM', '1,600', '1,000', '+600'],
  ['Lost', '11 AM – 12 PM', '1,100', '1,300', '−200'],
  ['Lost', '10 – 11 AM', '500', '1,200', '−700'],
  ['Lost', '9 – 10 AM', '600', '900', '−300'],
  ['Lost', '8 – 9 AM', '900', '1,100', '−200'],
];

// One square per hour: _ not played, o opponent won, y you won, ? not synced.
const strip = '______ooooooyy???_______';
const squareX = [
  4, 15.6, 27.3, 38.9, 50.5, 62.1, 73.8, 85.4, 97, 108.6, 120.3, 131.9, 143.5, 155.1, 166.8, 178.4, 190, 201.6,
  213.3, 224.9, 236.5, 248.1, 259.8, 271.4,
];

/** Lines and hour strip, same geometry as the Figma "Day chart". */
function DayChart() {
  return (
    <div className="day-chart">
      <svg viewBox="0 0 311 150" width="311" height="150" fill="none" role="img" aria-label="Steps through the day">
        <rect x="193.63" y="4" width="87.37" height="114" fill="var(--bg-sunken)" />
        <path d="M4 76.46H281M4 34.92H281" stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <path d="M4 118H281" stroke="var(--border-subtle)" strokeWidth="1.5" />
        <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M4 118H73.3L84.8 113.8L96.3 102.2L107.9 93.1L119.4 85.6L131 75.6L142.5 64.8L154 56.5L165.6 41.6L170.5 29.5"
            stroke="var(--opp)"
          />
          <path
            d="M4 118H73.3L84.8 114.7L96.3 104.7L107.9 97.2L119.4 92.2L131 88.1L142.5 79L154 65.7L165.6 48.2L177.1 35.8L188.7 20L193.6 11.4"
            stroke="var(--you)"
          />
        </g>
        <circle cx="170.55" cy="29.52" r="4.5" fill="var(--bg-card)" stroke="var(--opp)" strokeWidth="2.5" />
        <circle cx="193.63" cy="11.4" r="5" fill="var(--you)" stroke="var(--bg-card)" strokeWidth="2" />
        <path d="M193.63 4V118" stroke="var(--text-primary)" strokeWidth="1.2" strokeDasharray="3 3" />
        {squareX.map((x, i) => {
          const kind = strip[i] ?? '_';
          return kind === '?' ? (
            <rect
              key={x}
              x={x + 0.5}
              y="128.5"
              width="8.6"
              height="9"
              rx="2.5"
              stroke="var(--text-muted)"
              strokeDasharray="2.5 2"
            />
          ) : (
            <rect
              key={x}
              x={x}
              y="128"
              width="9.6"
              height="10"
              rx="2.5"
              fill={kind === 'o' ? 'var(--opp)' : kind === 'y' ? 'var(--you)' : 'var(--bg-sunken)'}
            />
          );
        })}
      </svg>
      <span className="chart-label" style={{ left: 285, top: 69.5 }}>5k</span>
      <span className="chart-label" style={{ left: 285, top: 28 }}>10k</span>
      {['12a', '6a', '12p', '6p', '12a'].map((label, i) => (
        <span key={i} className="chart-label" style={{ left: [0, 67.25, 134, 205.25, 264][i], top: 142 }}>
          {label}
        </span>
      ))}
      <span className="chart-label chart-synced" style={{ left: 111.5, top: 23.5 }}>synced 2:26</span>
      <span className="chart-label chart-now" style={{ left: 182.6, top: -2 }}>Now</span>
    </div>
  );
}

export function Legend() {
  return (
    <ul className="legend">
      <li><i className="key-line key-you" />You</li>
      <li><i className="key-line key-opp" />Saksham</li>
      <li><i className="key-square" />Not played yet</li>
      <li><i className="key-square key-dashed" />Not synced</li>
    </ul>
  );
}

type Metric = 'Steps' | 'Spread';

export function PointsOverview({ breakdown = 'Hidden' }: { breakdown?: 'Hidden' | 'Shown' }) {
  const [metric, setMetric] = useState<Metric>('Steps');
  const [open, setOpen] = useState(breakdown === 'Shown');
  return (
    <section className="points-overview">
      <div className="overview-header">
        <div>
          <h3>Hour by hour</h3>
          <p className="section-subtitle">How each hour played out</p>
        </div>
        <SegmentedToggle<Metric>
          id="metric-pill"
          options={[
            { value: 'Steps', label: 'Steps' },
            { value: 'Spread', label: 'Spread' },
          ]}
          active={metric}
          onChange={setMetric}
        />
      </div>
      {/* Figma has one chart only, so Spread currently shows the same drawing. */}
      <DayChart />
      <Legend />
      <Pressable className="breakdown-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="breakdown-label">Hourly breakdown</span>
        <span className="breakdown-action">
          {open ? 'Hide' : 'Show'}
          <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
        </span>
      </Pressable>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="hourly"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={disclose}
          >
            <div className="hourly-inner">
              <div className="hourly-summary">
                <span className="side-you">You won 2 hours</span>
                <span className="side-opp">Saksham won 4</span>
              </div>
              <div className="hourly-columns">
                <span>Hour</span>
                <span>You</span>
                <span>Saksham</span>
                <span>Diff</span>
              </div>
              <div>
                {hours.map(([state, hour, you, opp, diff]) => (
                  <HourRow key={hour} state={state} hour={{ hour, you, opp, diff }} />
                ))}
              </div>
              <p className="hourly-footnote">
                Saksham hasn't synced since 2 PM. Their later hours show once they open the app.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
