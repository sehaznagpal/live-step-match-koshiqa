import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chart, disclose, toggle } from '../motion';
import { Pressable, ScrollRootContext, useFillInView } from './atoms';
import { HoursHeading, HourMark } from './breakdown';
import { oppHours, youHours } from '../screen/data';

export function SegmentedToggle<T extends string>({
  options,
  active,
  onChange,
  id,
}: {
  options: { value: T; label: ReactNode }[];
  active: T;
  onChange: (value: T) => void;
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

type HourState = 'Won' | 'Lost' | 'Not synced' | 'Not played';

function HourRow({ state, hour, you, opp, diff, flash }: { state: HourState; hour: string; you: string; opp: string; diff: string; flash: boolean }) {
  return (
    <div className={`hour-row state-${state.toLowerCase().replace(' ', '-')}${flash ? ' is-flash' : ''}`}>
      <span>{hour}</span>
      <span>{you}</span>
      <span>{opp}</span>
      <span>{diff}</span>
    </div>
  );
}

const commas = (n: number) => n.toLocaleString('en-US');

/* newest hour first: the one still to come, the unsynced ones, then the hours both players have */
const hours: [HourState, string, string, string][] = [
  ['Not played', '–', '–', '–'],
  ...youHours
    .map((you, i): [HourState, string, string, string] => {
      if (i >= oppHours.length) return ['Not synced', commas(you), '–', '–'];
      const diff = you - oppHours[i];
      return [diff >= 0 ? 'Won' : 'Lost', commas(you), commas(oppHours[i]), `${diff >= 0 ? '+' : '−'}${commas(Math.abs(diff))}`];
    })
    .reverse(),
];

const num = (value: string) => Number(value.replace(/,/g, ''));
const spreadFrom = (steps: number) => Math.min(5, Math.floor(steps / 200));

const latestHour = (metric: 'Steps' | 'Spread') => {
  const row = hours.findIndex(([state]) => state === 'Won' || state === 'Lost');
  const [, you, opp] = hours[row];
  const of = metric === 'Steps' ? (v: string) => num(v) : (v: string) => spreadFrom(num(v));
  const lead = of(you) - of(opp);
  const side: 'you' | 'opp' | undefined = lead > 0 ? 'you' : lead < 0 ? 'opp' : undefined;
  const by = Math.abs(lead).toLocaleString('en-US');
  const more = metric === 'Steps' ? `took ${by} more steps` : `scored ${by} more spread ${by === '1' ? 'point' : 'points'}`;
  const text = `${clock(LATEST_ROW - row)}: ${side ? `${side === 'you' ? 'you' : 'Saksham'} ${more}` : 'neck and neck'}`;
  return { side, text };
};

const strip = '______ooooooyy???_______';

const W = 361;
const hourX = (hour: number) => (hour / 24) * W;
const GAP_RATIO = 0.44;
const SQUARE = W / (24 + 23 * GAP_RATIO);

type Point = [hour: number, y: number];
const yourSteps: Point[] = [
  [0, 118], [6, 118], [7, 114.7], [8, 106.4], [9, 98.1], [10, 89.8], [11, 81.4],
  [12, 72.3], [13, 59], [14, 41.6], [15, 32.4], [16, 20], [16.43, 11.4],
];
const theirSteps: Point[] = [
  [0, 118], [6, 118], [7, 109.3], [8, 100.1], [9, 89.3], [10, 79.4], [11, 66.9],
  [12, 52.8], [13, 44.5], [14, 29.5], [14.43, 29.5],
];
const line = (points: Point[]) =>
  points.map(([hour, y], i) => `${i ? 'L' : 'M'}${hourX(hour).toFixed(1)} ${y}`).join('');

const now = { x: hourX(16.43), y: 11.4 };
const synced = { x: hourX(14.43), y: 29.5 };

/* one gap between the plot, the hour squares, the time labels and the pill */
const BASE = 118;
const GAP = 8;
const board = (onAxis: boolean) => {
  const marks = onAxis ? BASE - SQUARE / 2 : BASE + GAP;
  const axis = marks + SQUARE + GAP;
  return { marks, axis, height: axis + 13 };
};

/* "7h left" sits inside the shaded time to come, or just left of the Now line when that is too narrow */
const PLOT_TOP = 4;
const LEFT_PAD = 6;
const LEFT_WIDTH = 36;

export type HourSquares = 'separate' | 'axis';

export type EmptyHours = 'dot' | 'dash';

const LATEST_ROW = 17;
const rowOf = (hour: number) => LATEST_ROW - hour;
const tappable = (hour: number) => hour <= Math.floor(16.43) && rowOf(hour) < hours.length;
const clock = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

function DayChart({ empty, squares, onHour }: { empty: EmptyHours; squares: HourSquares; onHour: (hour: number) => void }) {
  const onAxis = squares === 'axis';
  const BOARD = board(onAxis);
  const fits = W - now.x >= LEFT_WIDTH + LEFT_PAD * 2;
  const [ref, seen] = useFillInView<HTMLDivElement>();
  const [faded, setFaded] = useState(false);
  const scroller = useContext(ScrollRootContext);
  useEffect(() => {
    const screen = scroller?.current;
    if (!seen || !screen) return;
    const moves = ['scroll', 'wheel', 'touchmove'];
    let timer: ReturnType<typeof setTimeout>;
    const stop = () => moves.forEach((move) => screen.removeEventListener(move, start));
    const start = () => {
      stop();
      timer = setTimeout(() => setFaded(true), chart.tagsHold * 1000);
    };
    moves.forEach((move) => screen.addEventListener(move, start, { passive: true }));
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [seen]);
  const tag = ` chart-tag${!seen ? ' is-waiting' : faded ? ' is-faded' : ''}`;
  const at = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / BOARD.height) * 100}%` });
  const dot = empty === 'dot';

  return (
    <div className="day-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${BOARD.height}`} width="100%" preserveAspectRatio="xMidYMid meet" fill="none" role="group" aria-label="Steps through the day">
        <rect className="time-left" x={now.x} y={PLOT_TOP} width={W - now.x} height={BASE - PLOT_TOP} />
        <path d={`M0 76.46H${now.x}M0 34.92H${now.x}`} stroke="var(--border-subtle)" strokeDasharray="3 4" />
        <path d={`M0 118H${W}`} stroke="var(--border-subtle)" strokeWidth="1.5" />
        <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d={line(theirSteps)} stroke="var(--opp)" />
          <path d={line(yourSteps)} stroke="var(--you)" />
        </g>
        {seen && !faded && (
          <>
            <circle className="pulse-ring pulse-opp" cx={synced.x} cy={synced.y} r="4.5" />
            <circle className="pulse-ring pulse-you" cx={now.x} cy={now.y} r="5" />
          </>
        )}
        <circle cx={synced.x} cy={synced.y} r="4.5" fill="var(--bg-card)" stroke="var(--opp)" strokeWidth="2.5" />
        <circle cx={now.x} cy={now.y} r="5" fill="var(--you)" stroke="var(--bg-card)" strokeWidth="2" />
        <path d={`M${now.x} 4V118`} stroke="var(--you)" strokeWidth="1.2" strokeDasharray="3 3" />
        {Array.from(strip, (kind, i) =>
          kind !== '?' && kind !== '_' ? (
            <HourMark key={i} kind={kind} x={hourX(i + 0.5) - SQUARE / 2} top={BOARD.marks} size={SQUARE} />
          ) : (
            <rect
              key={i}
              className={`hour-mark${onAxis ? ' is-on-axis' : ''}`}
              x={hourX(i + 0.5) - (dot ? 2.5 : 4)}
              y={BOARD.marks + SQUARE / 2 - (dot ? 2.5 : 1.25)}
              width={dot ? 5 : 8}
              height={dot ? 5 : 2.5}
              rx={dot ? 2.5 : 1.25}
            />
          ),
        )}
        {Array.from(strip, (_, hour) =>
          tappable(hour) ? (
            <rect
              key={hour}
              className="hour-hit"
              x={hourX(hour)}
              y="4"
              width={W / 24}
              height={BOARD.axis - 4}
              role="button"
              tabIndex={0}
              aria-label={`Show ${clock(hour)} in the hourly breakdown`}
              onClick={(event) => {
                event.stopPropagation();
                onHour(hour);
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                onHour(hour);
              }}
            />
          ) : null,
        )}
      </svg>
      {[
        { label: '5k', y: 76.46 },
        { label: '10k', y: 34.92 },
      ].map(({ label, y }) => (
        <span key={label} className="chart-label label-above-start" style={at(0, y)}>
          {label}
        </span>
      ))}
      {['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'].map((label, i) => (
        <span
          key={i}
          className={`chart-label${i === 0 ? '' : i === 4 ? ' label-end' : ' label-middle'}`}
          style={at(hourX(i * 6), BOARD.axis)}
        >
          {label}
        </span>
      ))}
      <span className={`chart-label chart-synced label-end label-centred${tag}`} style={at(synced.x - 9, synced.y)}>
        synced 2:26
      </span>
      <span className={`chart-label chart-now label-middle${tag}`} style={at(now.x, -7)}>Now</span>
      <span className={`chart-label chart-left${fits ? '' : ' label-end'}`} style={at(fits ? now.x + LEFT_PAD : now.x - LEFT_PAD, PLOT_TOP + LEFT_PAD)}>
        7h left
      </span>
    </div>
  );
}

/* the box drops first, the rows fade in a moment later; closing runs the same steps backwards */
const unfold = (reduced: boolean) => {
  const { duration, ease } = disclose;
  if (reduced)
    return { initial: { height: 'auto', opacity: 0 }, animate: { height: 'auto', opacity: 1 }, exit: { opacity: 0 }, transition: { duration } };
  const fade = 0.1;
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: 'auto', opacity: 1, transition: { height: { duration, ease }, opacity: { duration: duration - fade, delay: fade } } },
    exit: { height: 0, opacity: 0, transition: { height: { duration, ease }, opacity: { duration: duration - fade } } },
  };
};

type Metric = 'Steps' | 'Spread';

export function PointsOverview({ emptyHours, squares, title }: { emptyHours: EmptyHours; squares: HourSquares; title: string }) {
  const [metric, setMetric] = useState<Metric>('Steps');
  const [open, setOpen] = useState(false);
  const tint = latestHour('Steps').side;

  const scroller = useContext(ScrollRootContext);
  const reduced = useReducedMotion();
  const rows = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ row: number; wait: number; n: number }>();
  const [flash, setFlash] = useState<number>();
  const pick = (hour: number) => {
    setPicked((last) => ({ row: rowOf(hour), wait: open ? 0 : Math.round((disclose.duration + disclose.scrollLag) * 1000), n: (last?.n ?? 0) + 1 }));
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
      const box = view.getBoundingClientRect();
      const scale = box.height / view.offsetHeight;
      const offset = (row.getBoundingClientRect().top - box.top) / scale;
      view.scrollBy({ top: offset - view.offsetHeight / 2, behavior: reduced ? 'auto' : 'smooth' });
      setFlash(picked.row);
      clear = setTimeout(() => setFlash(undefined), chart.rowFlash * 1000);
    }, picked.wait);
    return () => {
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, [picked]);
  return (
    <section className="points-overview">
      <div className="overview-header">
        <h3>{title}</h3>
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
      <DayChart empty={emptyHours} squares={squares} onHour={pick} />
      <div className={`hour-box ${tint ? `side-${tint}` : 'is-level'}`}>
      <HoursHeading {...latestHour(metric)} open={open} onToggle={() => setOpen(!open)} />
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="hourly"
            {...unfold(!!reduced)}
          >
            <div className="hourly-inner">
              <div className="hourly-columns">
                <span>Hour</span>
                <span>You</span>
                <span>Saksham</span>
                <span>Diff</span>
              </div>
              <div ref={rows}>
                {hours.map(([state, you, opp, diff], row) => (
                  <HourRow key={row} state={state} hour={clock(LATEST_ROW - row)} you={you} opp={opp} diff={diff} flash={flash === row} />
                ))}
              </div>
              <p className="hourly-footnote">
                <svg viewBox="0 0 14 14" width="13" height="13" aria-hidden>
                  <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M7 6.3v3.9M7 3.9v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                Saksham hasn't synced since 2 PM. Their later hours show once they open the app.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </section>
  );
}
