import { useContext, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { CountUp, SyncContext } from '../components/animated';
import { StatusBar, SyncLabel, VSBadge, sideClass, type Side } from '../components/atoms';
import { TopBar } from '../components/molecules';
import { leaderOf, type Snapshot } from './data';

const HERO = 470;
const BAR_SCALE = 272 / 1000;
/** The part of each bar hidden under the curve. */
const HIDDEN = 24;
/** Left edge of each 124px column, from the Figma Arena. */
const COLUMN: Record<Side, number> = { You: 50, Opponent: 219 };

const barHeight = (points: number) => Math.round(points * BAR_SCALE) + HIDDEN;
/** Top edge of the avatar: it sits 6px above the bar, on the top face. */
const avatarTop = (points: number) => HERO - barHeight(points) - 6 - 72;

function Player({ side, points, leader, onOpen }: { side: Side; points: number; leader: boolean; onOpen: () => void }) {
  const reduced = useReducedMotion();
  const { synced } = useContext(SyncContext);
  // The stagger is decided on entry and does not change when the lead does.
  const [delay] = useState(leader ? v3.bar.leader : v3.bar.other);
  const you = side === 'You';
  const status = you ? 'Live' : 'Stale';
  const label = you ? 'live now' : synced ? 'synced just now' : 'synced 2h ago';

  return (
    <div className={`v3-player ${sideClass(side)}`} style={{ left: COLUMN[side] }}>
      <motion.div
        className="v3-meta"
        initial={{ opacity: 0, y: reduced ? 0 : v3.meta.distance }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: v3.meta.duration, delay: reduced ? 0 : delay + v3.meta.after, ease: v3.meta.ease }}
      >
        <span className="v3-name">{you ? 'You' : 'Saksham'}</span>
        <SyncLabel status={status} label={label} />
      </motion.div>

      <motion.div
        className="v3-avatar"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: v3.avatar.from }}
        animate={
          reduced
            ? { opacity: 1 }
            : { opacity: 1, y: v3.avatar.y, scaleX: v3.avatar.scaleX, scaleY: v3.avatar.scaleY }
        }
        transition={{
          duration: v3.avatar.duration,
          delay: reduced ? 0 : delay + v3.avatar.after,
          times: reduced ? undefined : v3.avatar.times,
          ease: v3.avatar.ease,
          opacity: { duration: 0.15, delay: reduced ? 0 : delay + v3.avatar.after },
        }}
      >
        <img src={`/assets/avatar-${you ? 'you' : 'opp'}.jpg`} alt="" />
      </motion.div>

      <motion.button
        type="button"
        className="v3-bar"
        aria-label={`${you ? 'Your' : "Saksham's"} ${points} points. Open the points breakdown`}
        onClick={onOpen}
        whileTap={reduced ? undefined : { scale: v3.press.scale }}
        initial={{ height: reduced ? barHeight(points) : 0 }}
        animate={{ height: barHeight(points) }}
        transition={reduced ? { duration: 0 } : { ...v3.bar.spring, delay: synced ? 0 : delay }}
      >
        <span className="v3-face" />
        <span className="v3-score">
          <CountUp value={points} fromZero delay={delay} />
        </span>
        <span className="v3-unit">pts</span>
      </motion.button>
    </div>
  );
}

// Figma v3 / Avatar crown: 30 × 22.5, turned 15°.
const CROWN = 'M0 5.625 L7.5 12.656 L15 0 L22.5 12.656 L30 5.625 L26.59 22.5 L3.41 22.5 Z';

/** One crown for the whole hero, so it can hop from one avatar to the other. */
function Crown({ side, points }: { side: Side; points: number }) {
  const reduced = useReducedMotion();
  const { delay, drop, shine, hop } = v3.crown;
  // Top-left of the 30px crown, from the Figma offsets on the 72px avatar.
  const x = COLUMN[side] + 62 - 36 + 59.6 - 15; // column centre − half the avatar + offset
  const y = avatarTop(points) + 1.25 - 11.25;
  const [held, setHeld] = useState({ side, from: { x, y }, hops: 0 });
  const [at, setAt] = useState({ x, y });
  if (held.side !== side) setHeld({ side, from: at, hops: held.hops + 1 });
  if (held.side === side && (at.x !== x || at.y !== y)) setAt({ x, y });
  const hopping = held.hops > 0;

  return (
    <motion.span
      className={`v3-crown ${sideClass(side)}`}
      initial={false}
      animate={
        reduced || !hopping
          ? { x, y }
          : { x: [held.from.x, x], y: [held.from.y, Math.min(held.from.y, y) - hop.height, y] }
      }
      transition={reduced ? { duration: 0 } : hopping ? { duration: hop.duration, ease: hop.ease } : v3.bar.spring}
    >
      <motion.svg
        width="30"
        height="23"
        viewBox="0 0 30 22.5"
        overflow="visible"
        aria-label="Leader"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: drop.y[0] }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: drop.y }}
        transition={
          reduced
            ? { duration: v3.heroFade.duration }
            : { duration: drop.duration, delay, times: drop.times, ease: drop.ease, opacity: { delay, duration: 0.1 } }
        }
      >
        <g transform="rotate(15 15 11.25)">
          <path className="v3-crown-shape" d={CROWN} />
          {!reduced && (
            <>
              <clipPath id="v3-crown-clip">
                <path d={CROWN} />
              </clipPath>
              <g clipPath="url(#v3-crown-clip)">
                <motion.rect
                  x={0}
                  y={-6}
                  width={7}
                  height={36}
                  fill="#fff"
                  fillOpacity={0.75}
                  style={{ skewX: -18 }}
                  initial={{ x: -16 }}
                  animate={{ x: 44 }}
                  transition={shine}
                />
              </g>
            </>
          )}
        </g>
      </motion.svg>
    </motion.span>
  );
}

export function Hero({
  data,
  onRefresh,
  spins,
  onOpen,
}: {
  data: Snapshot;
  onRefresh: () => void;
  spins: number;
  onOpen: (side: Side) => void;
}) {
  const reduced = useReducedMotion();
  const leader = leaderOf(data);
  const heights = (barHeight(data.you.points) + barHeight(data.opp.points)) / 2;
  return (
    <section className="v3-hero">
      <motion.div
        className="v3-hero-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={v3.heroFade}
      />
      <StatusBar />
      <TopBar onRefresh={onRefresh} spins={spins} />

      {/* Ends under the curve, so nothing coloured reaches the hero's edge. */}
      <div className="v3-stage">
        <Player side="You" points={data.you.points} leader={leader === 'You'} onOpen={() => onOpen('You')} />
        <Player side="Opponent" points={data.opp.points} leader={leader === 'Opponent'} onOpen={() => onOpen('Opponent')} />
      </div>
      <Crown side={leader} points={leader === 'You' ? data.you.points : data.opp.points} />

      {/* Stays centred between the two avatars as the bars move. */}
      <motion.div
        className="v3-vs"
        initial={false}
        animate={{ bottom: heights + 19 }}
        transition={reduced ? { duration: 0 } : v3.bar.spring}
      >
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, ...v3.vs.from }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
          transition={reduced ? v3.heroFade : { ...v3.vs.spring, delay: v3.vs.delay }}
        >
          <VSBadge />
        </motion.div>
      </motion.div>

      {/* Static: the bars grow up from behind it. */}
      <svg className="v3-curve" viewBox="0 0 393 56" width="100%" height="56" preserveAspectRatio="none" aria-hidden>
        <path d="M0 4 C120 34 273 34 393 4 L393 56 L0 56 Z" fill="var(--bg-card)" />
      </svg>
    </section>
  );
}
