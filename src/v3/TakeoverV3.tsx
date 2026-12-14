// v3's activation takeover: charge (gather inward), release (flash, shockwave, a
// short shake), settle, then fade back to the screen. One piece per variant.
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { takeoverV3 } from '../motion';
import { ShoeIcon, type ShoeFlame } from '../components/atoms';
import { Match, MATCH_HEAD, ShoeVariantContext, type ShoeVariants } from '../components/variants';

const { release, total, fade, shake, line } = takeoverV3;
/** Starts and ends gently. */
const smooth = [0.4, 0, 0.2, 1] as const;
/** The shoe's centre on the 393 × 852 board. */
const CX = 196.5;
const CY = 320;
/** The nav Shoe button, and the shoe's size inside it: where Sheet to nav ends. */
const NAV = { x: 197, y: 768 };
const atNav = { x: NAV.x - CX, y: NAV.y - CY, scale: 58 / 140 };
/** How long a shoe leaving the sheet stays ready before its flame starts to grow. */
const readyFor = 0.35;
/** When the shoe heads for the nav button, and when it lands. */
const back = 2.65;
const land = 3.2;

/** Steady "random" numbers from 0 to 1, the same on every run. */
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;
const fire = (i: number) => `var(--fire-${['core', 'mid', 'tip'][i % 3]})`;
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

/** Embers drifting in from the edges, into a point. */
function EmbersIn({ to, until }: { to: { x: number; y: number }; until: number }) {
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const angle = ((i + scatter(i, 0.618)) / 30) * Math.PI * 2;
        const x = clamp(to.x + Math.cos(angle) * 320, 393) - to.x;
        const y = clamp(to.y + Math.sin(angle) * 520, 852) - to.y;
        const delay = scatter(i, 0.414) * 0.16;
        return (
          <motion.circle
            key={i}
            cx={to.x}
            cy={to.y}
            r={2.5 + scatter(i, 0.733) * 3}
            fill={fire(i)}
            initial={{ x, y, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0] }}
            transition={{ duration: until - delay, delay, ease: smooth, opacity: { duration: until - delay, delay, times: [0, 0.25, 0.9, 1] } }}
          />
        );
      })}
    </>
  );
}

/** Embers thrown outward. `angle` picks each one's direction, in radians. */
function Burst({ angle, reach = 190, fall = 0 }: { angle: (i: number) => number; reach?: number; fall?: number }) {
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const a = angle(i);
        const far = reach * (0.6 + scatter(i, 0.577) * 0.6);
        return (
          <motion.circle
            key={i}
            cx={CX}
            cy={CY}
            r={2 + scatter(i, 0.271) * 3}
            fill={fire(i)}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: Math.cos(a) * far, y: Math.sin(a) * far + fall, opacity: [0, 1, 0] }}
            transition={{ duration: 1.2, delay: release, ease: 'easeOut' }}
          />
        );
      })}
    </>
  );
}

/** Short streaks flying out along their direction, in degrees. */
function Sparks({ degrees }: { degrees: (i: number) => number }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`translate(${CX} ${CY}) rotate(${degrees(i)})`}>
          <motion.rect
            y="-1.5"
            width={10 + scatter(i, 0.733) * 14}
            height="3"
            rx="1.5"
            fill={fire(i)}
            initial={{ x: 70, opacity: 0 }}
            animate={{ x: 150 + scatter(i, 0.618) * 70, opacity: [0, 1, 0] }}
            transition={{ duration: 0.95, delay: release, ease: 'easeOut' }}
          />
        </g>
      ))}
    </>
  );
}

/** One ring out from the centre at the release. */
function Shockwave({ stroke }: { stroke: string }) {
  return (
    <motion.circle
      cx={CX}
      cy={CY}
      fill="none"
      stroke={stroke}
      strokeWidth="6"
      initial={{ r: 60, opacity: 0 }}
      animate={{ r: 420, opacity: [0, 1, 0] }}
      transition={{ duration: 1.1, delay: release, ease: 'easeOut', opacity: { duration: 1.1, delay: release, times: [0, 0.08, 1] } }}
    />
  );
}

function Surge() {
  const ring = useId();
  return (
    <>
      <defs>
        <linearGradient id={ring} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--fire-core)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--fire-mid)' }} />
          <stop offset="1" style={{ stopColor: 'var(--fire-tip)' }} />
        </linearGradient>
      </defs>
      <EmbersIn to={{ x: CX, y: CY }} until={release} />
      <Shockwave stroke={`url(#${ring})`} />
      <Burst angle={(i) => (i / 26) * Math.PI * 2} />
    </>
  );
}

/** A ring round the shoe that fills like a charge meter, then lets go. */
function Charge() {
  const at = { cx: CX, cy: CY, r: 92, until: release };
  return (
    <>
      <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.3, delay: at.until }}>
        <circle cx={at.cx} cy={at.cy} r={at.r} fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="8" />
        <motion.circle
          cx={at.cx}
          cy={at.cy}
          r={at.r}
          fill="none"
          stroke="var(--you)"
          strokeWidth="8"
          strokeLinecap="round"
          transform={`rotate(-90 ${at.cx} ${at.cy})`}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: at.until, ease: smooth }}
        />
      </motion.g>
      <Shockwave stroke="#fff" />
      <Sparks degrees={(i) => i * 22.5 + scatter(i, 0.414) * 12} />
    </>
  );
}

/** A ring on the ground gathers as the shoe drops, then spreads where it lands. */
function Slam() {
  const ground = { cx: CX, cy: CY + 62, fill: 'none', stroke: '#fff' };
  // Out of the two sides: every other one to the left, spread 35° either way.
  const side = (i: number) => (i % 2) * 180 + (scatter(i, 0.618) - 0.5) * 70;
  return (
    <>
      <motion.ellipse
        {...ground}
        strokeWidth="2"
        initial={{ rx: 150, ry: 34, opacity: 0 }}
        animate={{ rx: 50, ry: 11, opacity: [0, 0.5, 0] }}
        transition={{ duration: release, ease: smooth }}
      />
      <motion.ellipse
        {...ground}
        strokeWidth="4"
        initial={{ rx: 50, ry: 11, opacity: 0 }}
        animate={{ rx: 230, ry: 52, opacity: [0, 0.9, 0] }}
        transition={{ duration: 1, delay: release, ease: 'easeOut', opacity: { duration: 1, delay: release, times: [0, 0.08, 1] } }}
      />
      <Burst angle={(i) => (side(i) * Math.PI) / 180} reach={170} fall={40} />
      <Sparks degrees={side} />
    </>
  );
}

/** Where the shoe's flame comes from, off its centre: the match touches it there. */
const TOUCH = { x: CX + 22, y: CY + 18 };
/** How long the shoe takes to catch, from the touch to a full flame. */
const catching = 0.7;

/** A small spray where the match touches. */
function Catch() {
  return <Burst angle={(i) => (i / 26) * Math.PI * 2} reach={110} />;
}

/** The lit match, from the swipe track to the shoe. It burns out once it has passed the flame on. */
function LitMatch({ from }: { from: { x: number; y: number } }) {
  const all = release + 0.45;
  // Its head is what has to arrive.
  const at = (point: { x: number; y: number }) => ({ x: point.x - MATCH_HEAD.x, y: point.y - MATCH_HEAD.y });
  const start = { x: from.x - 24, y: from.y - 24 };
  const touch = at(TOUCH);
  return (
    <motion.div
      className="takeover-match"
      initial={{ ...start, opacity: 1, rotate: 0 }}
      animate={{
        x: [start.x, touch.x, touch.x, touch.x + 30],
        y: [start.y, touch.y, touch.y, touch.y + 16],
        // The head leads up into the shoe, with the handle trailing below.
        rotate: [0, 28, 20, 8],
        opacity: [1, 1, 1, 0],
      }}
      transition={{ duration: all, times: [0, release / all, (release + 0.15) / all, 1], ease: 'easeInOut' }}
      style={{ originX: MATCH_HEAD.x / 48, originY: MATCH_HEAD.y / 48 }}
    >
      <Match lit />
    </motion.div>
  );
}

/** The swipe's match, on the takeover's board. Read while the sheet is still in place. */
function findMatch() {
  const knob = document.querySelector<HTMLElement>('.v3 [data-match-origin]');
  const screen = knob?.closest('.screen');
  if (!knob || !screen) return null;
  const box = knob.getBoundingClientRect();
  const board = screen.getBoundingClientRect();
  const k = board.width / 393;
  return { knob, x: (box.left + box.width / 2 - board.left) / k, y: (box.top + box.height / 2 - board.top) / k };
}

const effects = { surge: Surge, charge: Charge, slam: Slam, matchstick: Catch };

/** How the shoe gets to the centre; each lands at the release. */
const arrivals: Record<ShoeVariants['takeover'], object> = {
  surge: {
    initial: { scale: 2.2, opacity: 0 },
    animate: { scale: [2.2, 0.9, 1.07, 1], opacity: 1 },
    transition: {
      duration: 0.65,
      delay: release - 0.3,
      times: [0, 0.46, 0.72, 1],
      ease: 'easeInOut',
      opacity: { duration: 0.2, delay: release - 0.3 },
    },
  },
  charge: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: [0.85, 0.92, 1.16, 1], opacity: 1 },
    transition: { duration: release + 0.4, times: [0, 0.67, 0.84, 1], ease: 'easeInOut', opacity: { duration: 0.3 } },
  },
  matchstick: {
    initial: { scale: 0.85, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { duration: 0.4, ease: 'easeOut' },
  },
  slam: {
    initial: { y: -460, opacity: 1 },
    animate: { y: [-460, 0, -12, 0] },
    transition: { duration: 0.9, delay: release - 0.61, times: [0, 0.68, 0.84, 1], ease: ['easeIn', 'easeOut', 'easeInOut'] },
  },
};

/** The sheet's Shoe, on the takeover's board. Read while the sheet is still in place. */
function findOrigin() {
  const marked = document.querySelector<HTMLElement>('.v3 [data-shoe-origin]');
  const shoe = marked?.querySelector('.shoe-icon');
  const screen = marked?.closest('.screen');
  if (!marked || !shoe || !screen) return null;
  const box = shoe.getBoundingClientRect();
  const board = screen.getBoundingClientRect();
  // The phone is scaled to fit the window.
  const k = board.width / 393;
  return {
    marked,
    x: (box.left + box.width / 2 - board.left) / k - CX,
    y: (box.top + box.height / 2 - board.top) / k - CY,
    scale: box.width / k / 140,
  };
}

/** Up from the sheet to the centre for the release, then down into the nav button. */
function fromSheet(variant: ShoeVariants['takeover'], origin: { x: number; y: number; scale: number }) {
  const slam = variant === 'slam';
  // Slam climbs past the centre, spinning, and drops onto it.
  const moments = slam ? [0, release - 0.18, release, back, land, total] : [0, release, release + 0.22, back, land, total];
  const rise = slam ? [-64, 0] : [0, 0];
  return {
    initial: { x: origin.x, y: origin.y, scale: origin.scale, opacity: 1, rotate: 0 },
    animate: {
      x: [origin.x, 0, 0, 0, atNav.x, atNav.x],
      y: [origin.y, ...rise, 0, atNav.y, atNav.y],
      scale: [origin.scale, ...(slam ? [1.25, 1] : [1.18, 1]), 1, atNav.scale, atNav.scale],
      rotate: slam ? [0, 360, 360, 360, 360, 360] : 0,
    },
    transition: { duration: total, times: moments.map((t) => t / total), ease: 'easeInOut' as const },
  };
}

/** A quick band of light across the shoe, clipped to its shape. */
function Shine() {
  const mask = useId();
  const light = useId();
  return (
    <svg className="takeover-shine" viewBox="0 0 145 145" aria-hidden>
      <defs>
        <mask id={mask} style={{ maskType: 'alpha' }}>
          <use href="/assets/shoe.svg#base" width="145" height="145" />
        </mask>
        <linearGradient id={light}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask={`url(#${mask})`}>
        <motion.rect
          y="-20"
          width="50"
          height="185"
          fill={`url(#${light})`}
          initial={{ x: -90 }}
          animate={{ x: 190 }}
          transition={{ duration: 0.7, delay: release + 0.35, ease: 'easeInOut' }}
        />
      </g>
    </svg>
  );
}

export function TakeoverV3({ time, onCovered, onDone }: { time: string; onCovered: () => void; onDone: () => void }) {
  const choices = useContext(ShoeVariantContext);
  const variant = choices?.takeover ?? 'surge';
  const reduced = useReducedMotion();
  const Effect = effects[variant];
  const [origin] = useState(() => (choices?.from === 'sheet' && !reduced ? findOrigin() : null));
  const matched = variant === 'matchstick' && !reduced;
  const [match] = useState(() => (matched ? findMatch() : null));
  // The sheet slides away without its Shoe and match, which are now the ones flying.
  useLayoutEffect(() => {
    if (origin) origin.marked.style.visibility = 'hidden';
    if (match) match.knob.style.visibility = 'hidden';
  }, []);
  // Hold to ignite hands over a full flame; the other buttons leave it to grow on the way up.
  const morph = !matched && origin !== null && choices?.button !== 'ignite' && choices?.ready !== 'full';
  // With a match the shoe is unlit until it is touched.
  const [flame, setFlame] = useState<ShoeFlame>(matched ? 'off' : morph ? 'ready' : 'live');
  const root = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };
  // A tap goes straight to where it would have ended.
  const skip = () => {
    callbacks.current.onCovered();
    callbacks.current.onDone();
  };

  useEffect(() => {
    const ms = (s: number) => s * 1000;
    const timers = [
      ...(morph ? [setTimeout(() => setFlame('igniting'), ms(readyFor))] : []),
      // At the release the live screen switches to boosted, and the whole screen shakes.
      setTimeout(() => {
        callbacks.current.onCovered();
        setFlame(matched ? 'igniting' : 'live');
        if (reduced) return;
        root.current?.parentElement?.animate(
          ['0px, 0px', '2px, -1px', '-2px, 1px', '1px, 1px', '-1px, 0px', '0px, 0px'].map((at) => ({ transform: `translate(${at})` })),
          { duration: ms(shake) },
        );
      }, ms(release)),
      ...(matched ? [setTimeout(() => setFlame('live'), ms(release + catching))] : []),
      setTimeout(() => callbacks.current.onDone(), ms(total)),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      ref={root}
      className="takeover"
      role="status"
      onClick={skip}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: fade, delay: total - fade, ease: 'easeInOut' }}
    >
      <motion.div className="takeover-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: 'easeOut' }} />
      {!reduced && (
        <svg className="takeover-fx" viewBox="0 0 393 852" aria-hidden>
          <Effect />
        </svg>
      )}
      <motion.div className="takeover-shoe" {...(reduced ? {} : origin ? fromSheet(variant, origin) : arrivals[variant])}>
        <ShoeIcon size={140} flame={flame} grow={matched ? catching : release - readyFor} />
        {variant === 'surge' && !reduced && <Shine />}
      </motion.div>
      {match && <LitMatch from={match} />}
      {variant === 'charge' && !reduced && (
        <motion.div
          className="takeover-flash"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0] }}
          transition={{ duration: 0.45, delay: release - 0.08, times: [0, 0.3, 1], ease: 'easeInOut' }}
        />
      )}
      <motion.p
        className="takeover-line"
        initial={{ opacity: 0, y: reduced ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...line, ease: 'easeOut' }}
      >
        2× Shoe on · {time}
      </motion.p>
    </motion.div>
  );
}
