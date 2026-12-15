// How the hero shows that a player's 2× Shoe is live: a pattern rising inside the
// bar, and a 2× on the avatar. One piece per variant.
import { useReducedMotion } from 'framer-motion';

export type LiveHighlight = 'chevrons' | 'footprints' | 'jitter' | 'speed' | 'zigzag';
export type LiveBadge = 'pill' | 'corner' | 'text' | 'off';

/** `count` rows, `gap` apart, with one spare above the bar. */
const rows = (count: number, gap: number) => Array.from({ length: count }, (_, i) => (i - 1) * gap);

/** Upward arrow stripes, 28px apart. */
function Chevrons() {
  return (
    <g className="rise-chevrons">
      {rows(14, 28).map((y) => (
        <path key={y} d={`M0 ${y + 18}L62 ${y}L124 ${y + 18}v14L62 ${y + 14}L0 ${y + 32}Z`} />
      ))}
    </g>
  );
}

/** A sole and a heel, toes up, centred on (0, 0). */
const PRINT = 'M0 -10C3.6 -10 5 -6.4 5 -3S3.4 3 0 3S-5 .4 -5 -3S-3.6 -10 0 -10ZM0 5C2.2 5 3.5 6.2 3.5 8.2S2.2 11.5 0 11.5S-3.5 10.2 -3.5 8.2S-2.2 5 0 5Z';

/** Seven steps up the bar, left and right foot in turn, in the order they are taken. */
const WALK = Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? 84 : 40, y: 262 - i * 34, tilt: i % 2 ? 10 : -10 }));
/** Seconds between one step and the next, and for the whole walk. */
const STRIDE = 0.55;
const WALK_SECONDS = 5.6;

/** Someone walking up the bar: each print appears, then fades. */
function Footprints() {
  return (
    <g>
      {WALK.map(({ x, y, tilt }, i) => (
        <path
          key={y}
          className="walk-print"
          d={PRINT}
          transform={`translate(${x} ${y}) rotate(${tilt}) scale(1.25)`}
          style={{ animationDelay: `${i * STRIDE - WALK_SECONDS}s` }}
        />
      ))}
    </g>
  );
}

/** Each line's x, dash, gap and seconds per repeat. */
const LINES = [
  [10, 22, 40, 2.6],
  [27, 12, 52, 3.8],
  [45, 30, 46, 2.2],
  [64, 16, 38, 3.2],
  [82, 26, 56, 2.4],
  [99, 10, 34, 3.6],
  [115, 20, 48, 2.8],
];

/** Vertical dashes, each column at its own speed. Drawn from the bottom up. */
function SpeedLines() {
  const still = useReducedMotion();
  return (
    <g className="rise-speed">
      {LINES.map(([x, dash, gap, seconds]) => (
        <path key={x} d={`M${x} 320V-20`} strokeDasharray={`${dash} ${gap}`}>
          {!still && (
            <animate attributeName="stroke-dashoffset" from="0" to={-(dash + gap)} dur={`${seconds}s`} repeatCount="indefinite" />
          )}
        </path>
      ))}
    </g>
  );
}

function Zigzag() {
  return (
    <g className="rise-zigzag">
      {rows(15, 24).map((y) => (
        <path key={y} d={`M0 ${y + 9}${'l15.5 -9l15.5 9'.repeat(4)}`} />
      ))}
    </g>
  );
}

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

/** Where each flicker's keyframes fall in its loop: a quick stretch, then a slower catch-up, twice. */
const FLICKER = [0, 0.14, 0.48, 0.66, 1];

/**
 * One line's loop: how far its tail has climbed and how long it is, at each
 * keyframe. A stretch throws the head ahead; a squeeze lets the tail catch up.
 * Both ends only ever move up, and over one loop both climb exactly `period`, so
 * it joins up.
 */
function flicker(i: number, period: number) {
  const between = (seed: number, low: number, high: number) => period * (low + scatter(i, seed) * (high - low));
  const long = [between(0.618, 0.36, 0.46), between(0.271, 0.32, 0.46)];
  const short = [between(0.414, 0.08, 0.16), between(0.733, 0.08, 0.16)];
  const grow = [long[0] - short[1], long[1] - short[0]];
  // What is left of the climb once the stretches have had theirs.
  const rest = period - grow[0] - grow[1];
  const lean = 0.3 + scatter(i, 0.577) * 0.4;
  const length = [short[1], long[0], short[0], long[1], short[1]];
  // How far the head climbs in each of the four steps.
  const head = [grow[0] + rest * 0.1, rest * 0.8 * lean, grow[1] + rest * 0.1, rest * 0.8 * (1 - lean)];
  const tail = head.reduce((up, step, n) => [...up, up[n] + step - (length[n + 1] - length[n])], [0]);
  return { tail, length };
}

/**
 * The speed lines as tongues of flame: each climbs straight up, licking ahead in
 * quick, uneven stretches.
 */
function JitterLines() {
  const still = useReducedMotion();
  return (
    <g className="rise-speed">
      {LINES.map(([x, dash, gap, seconds], i) => {
        const period = dash + gap;
        const { tail, length } = flicker(i, period);
        const timing = {
          keyTimes: FLICKER.join(';'),
          dur: `${(seconds * (0.35 + scatter(i, 0.867) * 0.3)).toFixed(2)}s`,
          begin: `-${scatter(i, 0.618).toFixed(2)}s`,
          repeatCount: 'indefinite',
        };
        return (
          <path key={x} d={`M${x} 320V-20`} strokeDasharray={`${dash} ${gap}`}>
            {!still && (
              <>
                <animate attributeName="stroke-dashoffset" values={tail.map((up) => (-up).toFixed(2)).join(';')} {...timing} />
                <animate attributeName="stroke-dasharray" values={length.map((l) => `${l.toFixed(2)} ${(period - l).toFixed(2)}`).join(';')} {...timing} />
              </>
            )}
          </path>
        );
      })}
    </g>
  );
}

const patterns = { chevrons: Chevrons, footprints: Footprints, jitter: JitterLines, speed: SpeedLines, zigzag: Zigzag };

/** Movement inside the bar, in a lighter tint of the player's colour. */
export function BarHighlight({ kind }: { kind: LiveHighlight }) {
  const Pattern = patterns[kind];
  return (
    <svg className="bar-live bar-pattern" viewBox="0 0 124 300" preserveAspectRatio={kind === 'footprints' ? 'xMidYMax slice' : 'xMidYMin slice'} aria-hidden>
      <Pattern />
    </svg>
  );
}

/** The 2× on a live player's avatar, on its lower edge. */
export function AvatarBadge({ kind }: { kind: LiveBadge }) {
  if (kind === 'off') return null;
  return <span className={`avatar-2x is-${kind}`}>{kind === 'text' ? '2× Shoe on' : '2×'}</span>;
}
