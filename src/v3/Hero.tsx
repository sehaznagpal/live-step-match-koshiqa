import { useContext, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { CountUp, SyncContext } from '../components/animated';
import { StatusBar, SyncLabel, sideClass, type Side } from '../components/atoms';
import { TopBar } from '../components/molecules';
import { leaderOf, type Snapshot } from './data';
import { AvatarFlames, BarFlames, ScoreTag, type OppInHero } from './OppShoeHero';
import { LeadCircle, type MiddleCircle } from './LeadCircle';

const BAR_SCALE = 272 / 1000;
/** The part of each bar hidden under the curve. */
const HIDDEN = 24;
/** Left edge of each 124px column, from the Figma Arena. */
const COLUMN: Record<Side, number> = { You: 50, Opponent: 219 };

const barHeight = (points: number) => Math.round(points * BAR_SCALE) + HIDDEN;
function Player({
  side,
  points,
  leader,
  onOpen,
  hot,
}: {
  side: Side;
  points: number;
  leader: boolean;
  onOpen: () => void;
  /** Set while this player's 2× Shoe is live. */
  hot?: OppInHero;
}) {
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
        className={`v3-avatar${hot === 'ring' ? ' has-flames' : ''}`}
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
        {hot === 'ring' && <AvatarFlames />}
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
        {hot === 'bars' && <BarFlames />}
        <span className={`v3-score${hot === 'tag' ? ' opp-score' : ''}`}>
          <CountUp value={points} fromZero delay={delay} />
          {hot === 'tag' && <ScoreTag />}
        </span>
        <span className="v3-unit">pts</span>
      </motion.button>
    </div>
  );
}

export function Hero({
  data,
  onRefresh,
  spins,
  onOpen,
  circle,
  onPrize,
  oppHot,
}: {
  /** How to show the opponent's live Shoe; unset when it is not live. */
  oppHot?: OppInHero;
  circle: MiddleCircle;
  /** Set when the circle is where the prize is shown. */
  onPrize?: () => void;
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
        <Player side="Opponent" points={data.opp.points} leader={leader === 'Opponent'} onOpen={() => onOpen('Opponent')} hot={oppHot} />
      </div>

      {/* Stays centred between the two avatars as the bars move. */}
      <motion.div
        className="v3-vs"
        initial={false}
        animate={{ bottom: heights + 33 }}
        transition={reduced ? { duration: 0 } : v3.bar.spring}
      >
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, ...v3.vs.from }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
          transition={reduced ? v3.heroFade : { ...v3.vs.spring, delay: v3.vs.delay }}
        >
          <LeadCircle
            leader={leader}
            gap={Math.abs(data.you.points - data.opp.points)}
            variant={circle}
            onPrize={onPrize}
          />
        </motion.div>
      </motion.div>

      {/* Static: the bars grow up from behind it. */}
      <svg className="v3-curve" viewBox="0 0 393 56" width="100%" height="56" preserveAspectRatio="none" aria-hidden>
        <path d="M0 4 C120 34 273 34 393 4 L393 56 L0 56 Z" fill="var(--bg-card)" />
      </svg>
    </section>
  );
}
