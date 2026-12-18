import { useContext, useState } from 'react';
import { GuideContext } from '../guide/context';
import { motion, useReducedMotion } from 'framer-motion';
import { cameraMove, instant, live } from '../motion';
import { CountUp } from '../components/animated';
import { StatusBar, SyncLabel, sideClass, type Side } from '../components/atoms';
import { TopBar } from '../components/molecules';
import { leaderOf, type Snapshot } from './data';
import { AvatarBadge, BarHighlight, type LiveBadge, type LiveHighlight } from './LiveHighlight';
import { LeadCircle } from './LeadCircle';
import { FlyingNumbers, type Jump } from './BigJump';
import { HeroAvatar } from '../chat/HeroChat';
import type { Chat } from '../chat/useChat';

const FOOT = 34;

const COLUMN: Record<Side, number> = { You: 50, Opponent: 219 };

const TOPMOST = 250;

const FULL = 1000;

const BASE = 0.25;

const MARK_EVERY = 250;

const MARKS = 64;

const HOLDS = 106;

const LABEL_ROOM = 26;

function camera(a: number, b: number) {
  const zoom = 1 / Math.max(1, BASE + ((1 - BASE) * Math.max(a, b)) / FULL);
  const base = (TOPMOST - FOOT) * BASE * zoom;
  const scale = ((TOPMOST - FOOT) * (1 - BASE) * zoom) / FULL;
  return { base, scale, height: (points: number) => FOOT + base + points * scale };
}

function Marks({ base, scale }: { base: number; scale: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="marks" aria-hidden>
      {Array.from({ length: MARKS }, (_, i) => {
        const y = -(base + (i + 1) * MARK_EVERY * scale);
        return <motion.i key={i} initial={{ y }} animate={{ y }} transition={reduced ? instant : cameraMove} />;
      })}
    </span>
  );
}

export function Player({
  side,
  points,
  leader,
  onOpen,
  hot,
  badge,
  jump,
  height,
  chat,
}: {
  height: number;
  chat: Chat;

  jump?: Jump;
  badge: LiveBadge;
  side: Side;
  points: number;
  leader: boolean;
  onOpen: () => void;

  hot?: LiveHighlight;
}) {
  const reduced = useReducedMotion();

  const guide = useContext(GuideContext);
  const arrival = chat.arrival?.over === side ? chat.arrival : undefined;
  /* a bubble or the island pill sits over the name while it's there; an envelope opens on the ring */
  const covered =
    !!arrival &&
    (arrival.phase === 'typing' ||
      (arrival.style === 'speak' && arrival.phase !== 'leave' && !arrival.emoji) ||
      (arrival.style === 'dropin' && !arrival.read && (arrival.phase === 'speak' || arrival.phase === 'travel')));

  const [delay] = useState(leader ? live.bar.leader : live.bar.other);
  const you = side === 'You';

  const [first] = useState(height);
  const short = height < HOLDS;
  const room = short ? LABEL_ROOM : 0;
  const status = you ? 'Live' : 'Stale';
  const label = you ? 'Live' : 'Synced 2h ago';

  return (
    <div className={`player ${sideClass(side)}${short ? ' is-short' : ''}`} style={{ left: COLUMN[side] }}>
      <motion.div
        className={`meta${covered ? ' is-covered' : ''}`}
        initial={{ opacity: 0, y: reduced ? 0 : live.meta.distance }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: live.meta.duration, delay: reduced ? 0 : delay + live.meta.after, ease: live.meta.ease }}
      >
        <span className="name">{you ? 'You' : 'Saksham'}</span>
        <button type="button" className="guide-sync-link" aria-label={`${label}. How syncing works`} onClick={() => guide('live')}>
          <SyncLabel status={status} label={label} />
        </button>
      </motion.div>

      <motion.div
        className="hero-avatar"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: live.avatar.from }}
        animate={
          reduced
            ? { opacity: 1 }
            : { opacity: 1, y: live.avatar.y, scaleX: live.avatar.scaleX, scaleY: live.avatar.scaleY }
        }
        transition={{
          duration: live.avatar.duration,
          delay: reduced ? 0 : delay + live.avatar.after,
          times: reduced ? undefined : live.avatar.times,
          ease: live.avatar.ease,
          opacity: { duration: live.avatar.opacity, delay: reduced ? 0 : delay + live.avatar.after },
        }}
      >
        <HeroAvatar side={side} chat={chat} crowded={!!hot && badge === 'corner'}>
          <img src={`/assets/avatar-${you ? 'you' : 'opp'}.jpg`} alt="" />
        </HeroAvatar>
        {hot && <AvatarBadge kind={badge} />}
      </motion.div>

      {jump && <FlyingNumbers key={jump.n} points={jump.points} from={height} />}

      <motion.button
        type="button"
        className="bar"
        aria-label={`${you ? 'Your' : "Saksham's"} ${points} points. Open the points breakdown`}
        onClick={onOpen}
        whileTap={reduced ? undefined : { scale: live.press.scale }}
        initial={{ height: reduced ? height : 0, marginTop: room }}
        animate={{ height, marginTop: room }}
        transition={reduced ? instant : height !== first || jump ? cameraMove : { ...live.bar.spring, delay }}
      >
        <span className="face" />
        {hot && <BarHighlight kind={hot} />}
        <span className="label">
          <span className="score">
            <CountUp value={points} fromZero delay={delay} duration={jump ? cameraMove.duration : undefined} />
          </span>
          <span className="unit">pts</span>
        </span>
      </motion.button>
    </div>
  );
}

export function Hero({
  data,
  onOpen,
  onPrize,
  onHelp,
  youHot,
  oppHot,
  badge,
  jumps,
  chat,
}: {
  chat: Chat;
  jumps: Partial<Record<Side, Jump>>;
  badge: LiveBadge;

  youHot?: LiveHighlight;
  oppHot?: LiveHighlight;

  onPrize: () => void;
  onHelp: () => void;
  data: Snapshot;
  onOpen: (side: Side) => void;
}) {
  const reduced = useReducedMotion();
  const leader = leaderOf(data);
  const view = camera(data.you.points, data.opp.points);
  return (
    <section className="hero">
      <motion.div
        className="hero-bg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={live.heroFade}
      />
      <StatusBar />
      <TopBar onGift={onPrize} onHelp={onHelp} />

      <div className="stage">
        <Marks base={view.base} scale={view.scale} />
        <Player chat={chat} side="You" points={data.you.points} leader={leader === 'You'} onOpen={() => onOpen('You')} hot={youHot} badge={badge} jump={jumps.You} height={view.height(data.you.points)} />
        <Player chat={chat} side="Opponent" points={data.opp.points} leader={leader === 'Opponent'} onOpen={() => onOpen('Opponent')} hot={oppHot} badge={badge} jump={jumps.Opponent} height={view.height(data.opp.points)} />
      </div>

      <div className="vs">
        <motion.div
          initial={false}
          animate={{ x: { You: -39.5, Opponent: 39.5 }[leader], y: -1 }}
          transition={reduced ? instant : cameraMove}
        >
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, ...live.vs.from }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
          transition={reduced ? live.heroFade : { ...live.vs.spring, delay: live.vs.delay }}
        >
          <LeadCircle
            leader={leader}
            gap={Math.abs(data.you.points - data.opp.points)}
            onPrize={onPrize}
          />
        </motion.div>
        </motion.div>
      </div>

      <svg className="curve" viewBox="0 0 393 56" width="100%" height="56" preserveAspectRatio="none" aria-hidden>
        <path d="M0 4 C120 34 273 34 393 4 L393 56 L0 56 Z" fill="var(--bg-card)" />
      </svg>
    </section>
  );
}
