import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { disclose, toggle } from '../motion';
import { Glyph, Pressable, ScrollRootContext, useFillInView } from './atoms';
import { HoursHeading, HourMark, type HourMarkShape, type HourWhose } from './breakdown';

export function SegmentedToggle<T extends string>({
  options,
  active,
  onChange,
  id,
}: {
  options: { value: T; label: ReactNode }[];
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

export type HourRowState = 'Won' | 'Lost' | 'Even' | 'Not synced' | 'Not played';

export type Hour = { hour: string; you: string; opp: string; diff: string };

export function HourRow({ state = 'Won', hour, flash = false }: { state?: HourRowState; hour: Hour; flash?: boolean }) {
  return (
    <div className={`hour-row state-${state.toLowerCase().replace(' ', '-')}${flash ? ' is-flash' : ''}`}>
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

// The strip has Saksham ahead from 6 AM; only v3 lists those two hours as well.
const v3Hours: typeof hours = [
  ...hours,
  ['Lost', '7 – 8 AM', '800', '950', '−150'],
  ['Lost', '6 – 7 AM', '250', '350', '−100'],
];

// One square per hour: _ not played, o opponent won, y you won, ? not synced.
const strip = '______ooooooyy???_______';

// The chart is drawn on a 361 × 160 board, the page width inside the margins,
// and scales as a whole. Positions across it are hours of the day.
const W = 361;
const H = 160;
const hourX = (hour: number) => (hour / 24) * W;
/** 24 squares edge to edge, keeping Figma's gap-to-square ratio. */
const GAP_RATIO = 0.44;
const SQUARE = W / (24 + 23 * GAP_RATIO);
const SQUARE_STEP = SQUARE * (1 + GAP_RATIO);

type Point = [hour: number, y: number];
const yourSteps: Point[] = [
  [0, 118], [6, 118], [7, 114.7], [8, 104.7], [9, 97.2], [10, 92.2], [11, 88.1],
  [12, 79], [13, 65.7], [14, 48.2], [15, 35.8], [16, 20], [16.43, 11.4],
];
const theirSteps: Point[] = [
  [0, 118], [6, 118], [7, 113.8], [8, 102.2], [9, 93.1], [10, 85.6], [11, 75.6],
  [12, 64.8], [13, 56.5], [14, 41.6], [14.43, 29.5],
];
const line = (points: Point[]) =>
  points.map(([hour, y], i) => `${i ? 'L' : 'M'}${hourX(hour).toFixed(1)} ${y}`).join('');

const now = { x: hourX(16.43), y: 11.4 };
const synced = { x: hourX(14.43), y: 29.5 };

/**
 * v3's board: the marks sit as far under the baseline as the axis labels sit under
 * them (6px of white each), and the board ends with the labels.
 */
const V3_BOARD = { height: 154, marks: 125, axis: 140 };

/** What v3 changes about the chart and breakdown. v2 passes nothing. */
export type ChartStyle = {
  /** How an hour with no winner is marked. */
  empty: 'dot' | 'dash' | 'blank';
  whose: HourWhose;
  mark: HourMarkShape;
};

/** v3's breakdown lists 6 AM to 6 PM, latest first. */
const LATEST_ROW = 17;
const rowOf = (hour: number) => LATEST_ROW - hour;
/** Only hours that have started and have a row can be tapped. */
const tappable = (hour: number) => hour <= Math.floor(16.43) && rowOf(hour) < v3Hours.length;
const clock = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** How long the Now and synced tags stay after the first swipe or scroll. */
const TAGS_HOLD = 4000;

/** Lines and hour strip, after the Figma "Day chart". */
function DayChart({ v3, onHour }: { v3?: ChartStyle; onHour?: (hour: number) => void }) {
  const [ref, seen] = useFillInView<HTMLDivElement>();
  const [faded, setFaded] = useState(false);
  // The tags wait for the chart to come into view, and stay until the screen is moved.
  const scroller = useContext(ScrollRootContext);
  useEffect(() => {
    const screen = scroller?.current;
    if (!v3 || !seen || !screen) return;
    const moves = ['scroll', 'wheel', 'touchmove'];
    let timer: ReturnType<typeof setTimeout>;
    const stop = () => moves.forEach((move) => screen.removeEventListener(move, start));
    const start = () => {
      stop();
      timer = setTimeout(() => setFaded(true), TAGS_HOLD);
    };
    moves.forEach((move) => screen.addEventListener(move, start, { passive: true }));
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [seen, Boolean(v3)]);
  const tag = v3 ? ` chart-tag${!seen ? ' is-waiting' : faded ? ' is-faded' : ''}` : '';
  const board = v3 ? V3_BOARD : { height: H, marks: 128, axis: 142 };
  /** Places an HTML label on the board, so it keeps its type size at any width. */
  const at = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / board.height) * 100}%` });

  return (
    <div className="day-chart" ref={ref}>
      <svg
        viewBox={`0 0 ${W} ${board.height}`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        role={v3 ? 'group' : 'img'}
        aria-label="Steps through the day"
      >
        {/* v3 leaves the rest of the day blank, and ends the gridlines at the Now line. */}
        {!v3 && <rect x={now.x} y="4" width={W - now.x} height="114" fill="var(--bg-sunken)" />}
        <path d={`M0 76.46H${v3 ? now.x : W}M0 34.92H${v3 ? now.x : W}`} stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <path d={`M0 118H${W}`} stroke="var(--border-subtle)" strokeWidth="1.5" />
        <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d={line(theirSteps)} stroke="var(--opp)" />
          <path d={line(yourSteps)} stroke="var(--you)" />
        </g>
        <circle cx={synced.x} cy={synced.y} r="4.5" fill="var(--bg-card)" stroke="var(--opp)" strokeWidth="2.5" />
        <circle cx={now.x} cy={now.y} r="5" fill="var(--you)" stroke="var(--bg-card)" strokeWidth="2" />
        <path d={`M${now.x} 4V118`} stroke={v3 ? 'var(--you)' : 'var(--text-primary)'} strokeWidth="1.2" strokeDasharray="3 3" />
        {Array.from(strip, (kind, i) =>
          v3 && (kind === 'y' || (v3.whose !== 'mine' && kind !== '?' && kind !== '_')) ? (
            <HourMark key={i} whose={v3.whose} shape={v3.mark} kind={kind} x={i * SQUARE_STEP} top={board.marks} size={SQUARE} />
          ) : v3?.empty === 'blank' ? null : v3 ? (
            <rect
              key={i}
              className="hour-mark"
              x={i * SQUARE_STEP + SQUARE / 2 - (v3.empty === 'dot' ? 2.5 : 4)}
              y={board.marks + SQUARE / 2 - (v3.empty === 'dot' ? 2.5 : 1.25)}
              width={v3.empty === 'dot' ? 5 : 8}
              height={v3.empty === 'dot' ? 5 : 2.5}
              rx={v3.empty === 'dot' ? 2.5 : 1.25}
            />
          ) : kind === '?' ? (
            <rect
              key={i}
              x={i * SQUARE_STEP + 0.5}
              y="128.5"
              width={SQUARE - 1}
              height={SQUARE - 1}
              rx="2.5"
              stroke="var(--text-muted)"
              strokeDasharray="2.5 2"
            />
          ) : (
            <rect
              key={i}
              x={i * SQUARE_STEP}
              y="128"
              width={SQUARE}
              height={SQUARE}
              rx="2.5"
              fill={kind === 'o' ? 'var(--opp)' : kind === 'y' ? 'var(--you)' : 'var(--bg-sunken)'}
            />
          ),
        )}
        {/* Each column covers the hour's strip mark and its stretch of the chart. */}
        {v3 &&
          Array.from(strip, (_, hour) =>
            tappable(hour) ? (
              <rect
                key={hour}
                className="hour-hit"
                x={hourX(hour)}
                y="4"
                width={W / 24}
                height={board.axis - 4}
                role="button"
                tabIndex={0}
                aria-label={`Show ${clock(hour)} in the hourly breakdown`}
                onClick={(event) => {
                  event.stopPropagation();
                  onHour?.(hour);
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  onHour?.(hour);
                }}
              />
            ) : null,
          )}
      </svg>
      {[
        { label: '5k', y: 76.46 },
        { label: '10k', y: 34.92 },
      ].map(({ label, y }) => (
        <span key={label} className={`chart-label ${v3 ? 'label-above-start' : 'label-end label-above'}`} style={at(v3 ? 0 : W, y)}>
          {label}
        </span>
      ))}
      {(v3 ? ['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'] : ['12a', '6a', '12p', '6p', '12a']).map((label, i) => (
        <span
          key={i}
          className={`chart-label${i === 0 ? '' : i === 4 ? ' label-end' : ' label-middle'}`}
          style={at(hourX(i * 6), board.axis)}
        >
          {label}
        </span>
      ))}
      <span className={`chart-label chart-synced label-end label-centred${tag}`} style={at(synced.x - 9, synced.y)}>
        synced 2:26
      </span>
      <span className={`chart-label chart-now label-middle${tag}`} style={at(now.x, -7)}>Now</span>
      <span className={`chart-label label-middle label-centred${v3 ? ' chart-left' : ''}`} style={at((now.x + W) / 2, v3 ? 61 : 55)}>7h left</span>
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

export function PointsOverview({ breakdown = 'Hidden', v3 }: { breakdown?: 'Hidden' | 'Shown'; v3?: ChartStyle }) {
  const [metric, setMetric] = useState<Metric>('Steps');
  const [open, setOpen] = useState(breakdown === 'Shown');

  // A tapped hour: open the breakdown, scroll to its row, then tint it for a moment.
  const scroller = useContext(ScrollRootContext);
  const reduced = useReducedMotion();
  const rows = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ row: number; wait: number; n: number }>();
  const [flash, setFlash] = useState<number>();
  const list = v3 ? v3Hours : hours;
  const won = (state: HourRowState) => list.filter(([s]) => s === state).length;
  const pick = (hour: number) => {
    setPicked((last) => ({ row: rowOf(hour), wait: open ? 0 : disclose.duration * 1000 + 50, n: (last?.n ?? 0) + 1 }));
    setFlash(undefined);
    setOpen(true);
  };
  useEffect(() => {
    if (!picked) return;
    let clear: ReturnType<typeof setTimeout>;
    const timer = setTimeout(() => {
      const view = scroller?.current;
      const row = rows.current?.children[picked.row];
      if (!view || !row) return;
      // The phone is scaled to fit the window, so measured distances are too.
      const box = view.getBoundingClientRect();
      const scale = box.height / view.offsetHeight;
      const offset = (row.getBoundingClientRect().top - box.top) / scale;
      view.scrollBy({ top: offset - view.offsetHeight / 2, behavior: reduced ? 'auto' : 'smooth' });
      setFlash(picked.row);
      clear = setTimeout(() => setFlash(undefined), 2600);
    }, picked.wait);
    return () => {
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, [picked]);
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
      <DayChart v3={v3} onHour={pick} />
      {!v3 && <Legend />}
      {v3 ? (
        <HoursHeading you={won('Won')} opp={won('Lost')} open={open} onToggle={() => setOpen(!open)} />
      ) : (
        <Pressable className="breakdown-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="breakdown-label">Hourly breakdown</span>
          <span className="breakdown-action">
            {open ? 'Hide' : 'Show'}
            <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
          </span>
        </Pressable>
      )}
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
              {!v3 && (
                <div className="hourly-summary">
                  <span className="side-you">You won 2 hours</span>
                  <span className="side-opp">Saksham won 4</span>
                </div>
              )}
              <div className="hourly-columns">
                <span>Hour</span>
                <span>You</span>
                <span>Saksham</span>
                <span>Diff</span>
              </div>
              <div ref={rows}>
                {list.map(([state, hour, you, opp, diff], row) => (
                  // v3 names an hour by when it starts.
                  <HourRow key={hour} state={state} hour={{ hour: v3 ? clock(LATEST_ROW - row) : hour, you, opp, diff }} flash={flash === row} />
                ))}
              </div>
              <p className="hourly-footnote">
                {v3 && (
                  <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden>
                    <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.3" />
                    <path d="M7 6.3v3.9M7 3.9v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                )}
                Saksham hasn't synced since 2 PM. Their later hours show once they open the app.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
