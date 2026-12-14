import { useContext, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cameraMove, v3 } from '../motion';
import { CountUp, SyncContext } from '../components/animated';
import { StatusBar, SyncLabel, sideClass, type Side } from '../components/atoms';
import { TopBar } from '../components/molecules';
import { leaderOf, type Snapshot } from './data';
import { AvatarBadge, BarHighlight, type LiveBadge, type LiveHighlight } from './LiveHighlight';
import { LeadCircle, type PointerAt } from './LeadCircle';
import { FlyingNumbers, type Jump } from './BigJump';

/** How much of each bar's foot the curved edge covers, at the middle of a column. */
const FOOT = 34;
/** Left edge of each 124px column, from the Figma Arena. */
const COLUMN: Record<Side, number> = { You: 50, Opponent: 219 };

/**
 * The camera. Heights are measured up from the bottom of the hero.
 *
 * TOPMOST is the tallest a bar can stand before its name runs past the safe top
 * line, 94px down the hero: 470 - 94, less the 126px of name and avatar on it.
 */
const TOPMOST = 250;
/** The score that fills the arena. Up to here the scale is fixed; past it the camera pulls back. */
const FULL = 1000;
/** The share of the arena a bar fills before it has any points; the points fill the rest. */
const BASE = 0.25;
/** Points between one background line and the next. */
const MARK_EVERY = 250;
/** Enough lines to fill the arena however far the camera pulls back. */
const MARKS = 64;
/** A bar shorter than this cannot hold its points; the leader's also carries the tag. */
const HOLDS = { leader: 136, other: 106 };
/** The room a label takes between a short bar and its avatar. */
const LABEL_ROOM = 26;

/** One camera for both bars. It pulls back only when the leader would outgrow the arena. */
function camera(a: number, b: number) {
  const zoom = 1 / Math.max(1, BASE + ((1 - BASE) * Math.max(a, b)) / FULL);
  const base = (TOPMOST - FOOT) * BASE * zoom;
  const scale = ((TOPMOST - FOOT) * (1 - BASE) * zoom) / FULL;
  return { base, scale, height: (points: number) => FOOT + base + points * scale };
}

/** A faint line every 250 points, closing up as the camera pulls back. */
function Marks({ base, scale }: { base: number; scale: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="v3-marks" aria-hidden>
      {Array.from({ length: MARKS }, (_, i) => {
        const y = -(base + (i + 1) * MARK_EVERY * scale);
        return <motion.i key={i} initial={{ y }} animate={{ y }} transition={reduced ? { duration: 0 } : cameraMove} />;
      })}
    </span>
  );
}

/** From the centre of the pointer tag (90px, tail and all) to the tip of its tail. */
const TIP = 43.35;

function Player({
  side,
  points,
  leader,
  onOpen,
  hot,
  badge,
  jump,
  height,
}: {
  height: number;
  /** Set while this player's points are jumping. */
  jump?: Jump;
  badge: LiveBadge;
  side: Side;
  points: number;
  leader: boolean;
  onOpen: () => void;
  /** Set while this player's 2× Shoe is live. */
  hot?: LiveHighlight;
}) {
  const reduced = useReducedMotion();
  const { synced } = useContext(SyncContext);
  // The stagger is decided on entry and does not change when the lead does.
  const [delay] = useState(leader ? v3.bar.leader : v3.bar.other);
  const you = side === 'You';
  // The bar grows in with a spring; after that it moves with the camera.
  const [first] = useState(height);
  const short = height < HOLDS[leader ? 'leader' : 'other'];
  const room = short ? LABEL_ROOM : 0;
  const status = you ? 'Live' : 'Stale';
  const label = you ? 'live now' : synced ? 'synced just now' : 'synced 2h ago';

  return (
    <div className={`v3-player ${sideClass(side)}${short ? ' is-short' : ''}`} style={{ left: COLUMN[side] }}>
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
        {hot && <AvatarBadge kind={badge} />}
      </motion.div>

      {jump && <FlyingNumbers key={jump.n} points={jump.points} from={height} />}

      <motion.button
        type="button"
        className="v3-bar"
        aria-label={`${you ? 'Your' : "Saksham's"} ${points} points. Open the points breakdown`}
        onClick={onOpen}
        whileTap={reduced ? undefined : { scale: v3.press.scale }}
        initial={{ height: reduced ? height : 0, marginTop: room }}
        animate={{ height, marginTop: room }}
        transition={reduced ? { duration: 0 } : height !== first || jump ? cameraMove : { ...v3.bar.spring, delay: synced ? 0 : delay }}
      >
        <span className="v3-face" />
        {hot && <BarHighlight kind={hot} />}
        {/* Stays put in the tree, so moving it above a short bar never restarts the count. */}
        <span className="v3-label">
          <span className="v3-score">
            <CountUp value={points} fromZero delay={delay} duration={jump ? cameraMove.duration : undefined} />
          </span>
          <span className="v3-unit">pts</span>
        </span>
      </motion.button>
    </div>
  );
}

export function Hero({
  data,
  onOpen,
  pointerAt,
  onPrize,
  youHot,
  oppHot,
  badge,
  jumps,
}: {
  jumps: Partial<Record<Side, Jump>>;
  badge: LiveBadge;
  /** How to show each player's live Shoe; unset when theirs is not live. */
  youHot?: LiveHighlight;
  oppHot?: LiveHighlight;
  pointerAt: PointerAt;
  /** Opens the Booster Card. */
  onPrize: () => void;
  data: Snapshot;
  onOpen: (side: Side) => void;
}) {
  const reduced = useReducedMotion();
  const leader = leaderOf(data);
  const view = camera(data.you.points, data.opp.points);
  // On the leader's bar: the tail's tip on the centre line of that 124px column, the body towards the gap.
  const tip = 196.5 + (leader === 'You' ? -TIP : TIP);
  const shift = pointerAt === 'leader' && data.you.points !== data.opp.points ? COLUMN[leader] + 62 - tip : 0;
  return (
    <section className="v3-hero">
      <motion.div
        className="v3-hero-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={v3.heroFade}
      />
      <StatusBar />
      <TopBar onGift={onPrize} />

      {/* Ends under the curve, so nothing coloured reaches the hero's edge. */}
      <div className="v3-stage">
        <Marks base={view.base} scale={view.scale} />
        <Player side="You" points={data.you.points} leader={leader === 'You'} onOpen={() => onOpen('You')} hot={youHot} badge={badge} jump={jumps.You} height={view.height(data.you.points)} />
        <Player side="Opponent" points={data.opp.points} leader={leader === 'Opponent'} onOpen={() => onOpen('Opponent')} hot={oppHot} badge={badge} jump={jumps.Opponent} height={view.height(data.opp.points)} />
      </div>

      {/* Just above the curve: between the two bars, or on the leader's. */}
      <div className="v3-vs" style={{ transform: `translateX(${shift}px)` }}>
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, ...v3.vs.from }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
          transition={reduced ? v3.heroFade : { ...v3.vs.spring, delay: v3.vs.delay }}
        >
          <LeadCircle
            leader={leader}
            gap={Math.abs(data.you.points - data.opp.points)}
            onPrize={onPrize}
          />
        </motion.div>
      </div>

      {/* Static: the bars grow up from behind it. */}
      <svg className="v3-curve" viewBox="0 0 393 56" width="100%" height="56" preserveAspectRatio="none" aria-hidden>
        <path d="M0 4 C120 34 273 34 393 4 L393 56 L0 56 Z" fill="var(--bg-card)" />
      </svg>
    </section>
  );
}
