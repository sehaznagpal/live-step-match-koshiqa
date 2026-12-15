import { useReducedMotion } from 'framer-motion';

export type LiveHighlight = 'chevrons' | 'footprints' | 'jitter' | 'speed' | 'zigzag';
export type LiveBadge = 'corner' | 'text';

const rows = (count: number, gap: number) => Array.from({ length: count }, (_, i) => (i - 1) * gap);

function Chevrons() {
  return (
    <g className="rise-chevrons">
      {rows(14, 28).map((y) => (
        <path key={y} d={`M0 ${y + 18}L62 ${y}L124 ${y + 18}v14L62 ${y + 14}L0 ${y + 32}Z`} />
      ))}
    </g>
  );
}

const PRINT = 'M0 -10C3.6 -10 5 -6.4 5 -3S3.4 3 0 3S-5 .4 -5 -3S-3.6 -10 0 -10ZM0 5C2.2 5 3.5 6.2 3.5 8.2S2.2 11.5 0 11.5S-3.5 10.2 -3.5 8.2S-2.2 5 0 5Z';

const WALK = Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? 84 : 40, y: 262 - i * 34, tilt: i % 2 ? 10 : -10 }));

const STRIDE = 0.55;
const WALK_SECONDS = 5.6;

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

const LINES = [
  [10, 22, 40, 2.6],
  [27, 12, 52, 3.8],
  [45, 30, 46, 2.2],
  [64, 16, 38, 3.2],
  [82, 26, 56, 2.4],
  [99, 10, 34, 3.6],
  [115, 20, 48, 2.8],
];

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

const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

const FLICKER = [0, 0.14, 0.48, 0.66, 1];

function flicker(i: number, period: number) {
  const between = (seed: number, low: number, high: number) => period * (low + scatter(i, seed) * (high - low));
  const long = [between(0.618, 0.36, 0.46), between(0.271, 0.32, 0.46)];
  const short = [between(0.414, 0.08, 0.16), between(0.733, 0.08, 0.16)];
  const grow = [long[0] - short[1], long[1] - short[0]];

  const rest = period - grow[0] - grow[1];
  const lean = 0.3 + scatter(i, 0.577) * 0.4;
  const length = [short[1], long[0], short[0], long[1], short[1]];

  const head = [grow[0] + rest * 0.1, rest * 0.8 * lean, grow[1] + rest * 0.1, rest * 0.8 * (1 - lean)];
  const tail = head.reduce((up, step, n) => [...up, up[n] + step - (length[n + 1] - length[n])], [0]);
  return { tail, length };
}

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

export function BarHighlight({ kind }: { kind: LiveHighlight }) {
  const Pattern = patterns[kind];
  return (
    <svg className="bar-live bar-pattern" viewBox="0 0 124 300" preserveAspectRatio={kind === 'footprints' ? 'xMidYMax slice' : 'xMidYMin slice'} aria-hidden>
      <Pattern />
    </svg>
  );
}

export function AvatarBadge({ kind }: { kind: LiveBadge }) {
  return <span className={`avatar-2x is-${kind}`}>{kind === 'text' ? '2× Shoe on' : '2×'}</span>;
}
