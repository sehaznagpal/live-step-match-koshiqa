import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { motion, useInView, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { barFill, fadeUp, flame, flameReady, halo, refresh, tap, vsBadge } from '../motion';
import { youShare } from '../data';
import { SyncContext } from './animated';
import { BIG, FireContext, FireGradient, shoeFlame, shoeFlameBase } from './fire';
import { ShoeVariantContext } from './variants';

export type Side = 'You' | 'Opponent';
export type Surface = 'Tint' | 'Solid';

export const sideClass = (side: Side) => (side === 'You' ? 'side-you' : 'side-opp');

/** The element the app scrolls inside, so "in view" is measured against the phone. */
export const ScrollRootContext = createContext<RefObject<HTMLDivElement | null> | undefined>(undefined);

/** True once the element is on screen and clear of the bottom bar. */
export function useFillInView<T extends Element>() {
  const ref = useRef<T>(null);
  const root = useContext(ScrollRootContext);
  const inView = useInView(ref, { root, once: true, amount: 'all', margin: '0px 0px -122px 0px' });
  return [ref, inView] as const;
}

/** Any tappable element. Presses down to 96%. */
export function Pressable({ type = 'button', ...props }: HTMLMotionProps<'button'>) {
  return <motion.button type={type} {...tap} {...props} />;
}

export function StatusBar({ surface = 'Tint' }: { surface?: Surface }) {
  return (
    <div className={`status-bar surface-${surface.toLowerCase()}`}>
      <span>9:41</span>
      <Glyph icon="Status" />
    </div>
  );
}

export type GlyphIcon =
  | 'Gift'
  | 'Clock'
  | 'Refresh'
  | 'Chevron up'
  | 'Chevron down'
  | 'Warning'
  | 'Status';

const glyphFile: Record<GlyphIcon, string> = {
  Gift: 'gift',
  Clock: 'clock',
  Refresh: 'refresh-sm',
  'Chevron up': 'chevron-up',
  'Chevron down': 'chevron-down',
  Warning: 'warning',
  Status: 'status',
};

/** 16px UI icon, painted with the current text colour. */
export function Glyph({ icon }: { icon: GlyphIcon }) {
  const url = `url(/assets/icons/${glyphFile[icon]}.svg)`;
  return (
    <span
      className={`glyph${icon === 'Status' ? ' glyph-status' : ''}`}
      style={{ maskImage: url, WebkitMaskImage: url }}
      aria-hidden
    />
  );
}

export type IconButtonIcon = 'Back' | 'Refresh' | 'Help' | 'Chat unread' | 'Rewards' | 'Close';

export function IconButton({
  icon,
  onClick,
  spins = 0,
}: {
  icon: IconButtonIcon;
  onClick?: () => void;
  /** Each increment turns the Refresh icon once. */
  spins?: number;
}) {
  const kind = icon.toLowerCase().replace(' ', '-');
  return (
    <Pressable className={`icon-button icon-button-${kind}`} aria-label={icon} onClick={onClick}>
      {icon === 'Back' && <img src="/assets/icons/back.svg" width={20} height={20} alt="" />}
      {icon === 'Refresh' && (
        <motion.img
          src="/assets/icons/refresh.svg"
          width={20}
          height={20}
          alt=""
          initial={false}
          animate={{ rotate: spins * 360 }}
          transition={refresh.spin}
        />
      )}
      {icon === 'Help' && '?'}
      {icon === 'Chat unread' && <img src="/assets/icons/chat-unread.svg" width={48} height={48} alt="" />}
      {icon === 'Rewards' && <img src="/assets/icons/rewards.svg" width={24} height={24} alt="" />}
      {icon === 'Close' && <img src="/assets/icons/close.svg" width={36} height={36} alt="" />}
    </Pressable>
  );
}

export type ShoeOwner = 'You' | 'Opponent' | 'Locked';

const shoeBody: Record<ShoeOwner, string> = {
  You: 'var(--you)',
  Opponent: 'var(--opp)',
  Locked: 'var(--text-disabled)',
};

/** One flame shape breathing from its bottom centre (x, y in the 145px artboard). */
function Lick({ id, x, y, duration, delay = 0, paint }: { id: keyof typeof shoeFlame; x: number; y: number; duration: number; delay?: number; paint?: string }) {
  const reduced = useReducedMotion();
  const clip = useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g
        animate={reduced ? undefined : { scaleX: flame.scaleX, scaleY: flame.scaleY, rotate: flame.rotate }}
        transition={{ duration, delay, times: flame.times, ease: flame.ease, repeat: Infinity }}
        style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}
      >
        <g transform={`translate(${-x} ${-y})`}>
          {paint ? (
            <>
              <path d={shoeFlame[id]} fill={id === 'flame' ? paint : 'var(--fire-tip)'} />
              {id === 'flame' && (
                <>
                  <clipPath id={clip}>
                    <path d={shoeFlame.flame} />
                  </clipPath>
                  <path d={shoeFlameBase} fill="none" stroke="var(--fire-core)" strokeWidth="9" clipPath={`url(#${clip})`} />
                </>
              )}
            </>
          ) : (
            <use href={`/assets/shoe.svg#${id}`} width="145" height="145" />
          )}
        </g>
      </motion.g>
    </g>
  );
}

/** `ready`: dim, growing now and then. `live`: always on. `igniting`, `flare`: the sheet's hold. */
export type ShoeFlame = 'ready' | 'live' | 'off' | 'igniting' | 'flare';

/** True for a moment every 5 to 10 seconds while `active`. */
function useNowAndThen(active: boolean) {
  const reduced = useReducedMotion();
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false);
    if (reduced || !active) return;
    const { min, max } = flameReady.every;
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      timer = setTimeout(
        () => {
          setOn(true);
          timer = setTimeout(() => {
            setOn(false);
            wait();
          }, flameReady.stay * 1000);
        },
        (min + Math.random() * (max - min)) * 1000,
      );
    };
    wait();
    return () => clearTimeout(timer);
  }, [reduced, active]);
  return on;
}

/** Scales from its own (0, 0). */
const fromBase = { transformBox: 'view-box', originX: '0px', originY: '0px' } as const;

/** One small steady tongue at the heel, growing a little now and then. */
function PilotLight() {
  const grown = useNowAndThen(true);
  return (
    // Its base is tucked behind the heel.
    <g transform="translate(103 101) rotate(28)">
      <motion.g
        initial={false}
        animate={{ scale: grown ? flameReady.pilot : 1 }}
        transition={{ duration: flameReady.grow, ease: 'easeInOut' }}
        style={fromBase}
      >
        <g transform="scale(0.23) translate(-75 -200)">
          <path d={BIG} fill="var(--fire-tip)" />
          <path d={BIG} fill="var(--fire-core)" transform="translate(37.5 90) scale(0.5 0.52)" />
        </g>
      </motion.g>
    </g>
  );
}

/** Sizes the flame for its state, from its base. */
function FlameLevel({ mode, children }: { mode: ShoeFlame; children: ReactNode }) {
  const reduced = useReducedMotion();
  const ready = mode === 'ready';
  const grown = useNowAndThen(ready);
  const { dim, grow, breathe, flare, ignite } = flameReady;
  const full = { scale: 1, opacity: 1, x: 0, y: 0 };
  const level =
    mode === 'flare' ? { ...full, scale: flare.scale } : ready ? (grown ? flameReady.grown : dim) : full;
  const duration = mode === 'igniting' ? ignite : mode === 'flare' ? flare.duration : grow;
  // Grows from the base of the flame, at (92.7, 92.8) in the artboard.
  return (
    <g transform="translate(92.7 92.8)">
      <motion.g
        initial={mode === 'live' ? false : dim}
        animate={level}
        transition={{ duration, ease: mode === 'igniting' ? 'linear' : 'easeInOut' }}
        style={fromBase}
      >
        <motion.g
          animate={{ scale: ready && !reduced ? breathe.scale : 1 }}
          transition={ready ? { duration: breathe.duration, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
          style={fromBase}
        >
          <g transform="translate(-92.7 -92.8)">{children}</g>
        </motion.g>
      </motion.g>
    </g>
  );
}

/** Shoe illustration. The flame is its own layer and flickers. v2 always shows it. */
export function ShoeIcon({
  owner = 'You',
  size = 48,
  flame: asked = 'live',
}: {
  owner?: ShoeOwner;
  size?: number;
  /** v3 only. */
  flame?: ShoeFlame;
}) {
  const v3 = useContext(FireContext);
  const mode: ShoeFlame = !v3 ? 'live' : owner === 'Locked' ? 'off' : asked;
  const fire = v3 && mode !== 'off';
  const gradient = useId();
  const readyStyle = useContext(ShoeVariantContext)?.ready;
  const paint = fire ? `url(#${gradient})` : undefined;
  const style = {
    '--shoe-body': shoeBody[owner],
    // The flame stays orange whatever the player colour; locked Shoes are grey.
    '--shoe-flame': owner === 'Locked' ? '#d6d6db' : '#ff7a2f',
  } as CSSProperties;
  const licks = (
    <>
      <Lick id="flame" x={92.7} y={92.8} duration={flame.duration} paint={paint} />
      <Lick id="spark" x={94} y={36.7} duration={flame.spark.duration} delay={flame.spark.delay} paint={paint} />
    </>
  );
  return (
    <svg className="shoe-icon" width={size} height={size} viewBox="0 0 145 145" style={style} aria-hidden>
      {fire && (
        <defs>
          <FireGradient id={gradient} />
        </defs>
      )}
      {/* Only a live flame sits on top of the shoe; a ready one is behind it. */}
      {v3 && mode === 'ready' && readyStyle === 'pilot' ? (
        <PilotLight />
      ) : (
        v3 && mode !== 'off' && mode !== 'live' && <FlameLevel mode={mode}>{licks}</FlameLevel>
      )}
      <use href="/assets/shoe.svg#base" width="145" height="145" />
      {!v3 ? licks : mode === 'live' && <FlameLevel mode={mode}>{licks}</FlameLevel>}
    </svg>
  );
}

export function CountBadge({ count }: { count: string | number }) {
  return <span className="count-badge">{count}</span>;
}

export type Leader = 'You' | 'Opponent' | 'Even';

/** Hallway style: one track, colours meet at the share point, centre tick marks even. */
export function LeadBar({
  leader = 'You',
  shown,
}: {
  style?: 'Hallway';
  leader?: Leader;
  /** For bars outside the scroll area: fill when this turns true. */
  shown?: boolean;
}) {
  const [ref, observed] = useFillInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const { synced } = useContext(SyncContext);
  const filled = reduced || (shown ?? observed);
  const lead = synced ? youShare.after : youShare.before;
  const share = { You: lead, Opponent: 100 - lead, Even: 50 }[leader];
  const transition = reduced ? { duration: 0 } : barFill;
  const closed = 'inset(0% 50% 0% 50% round 4px)';
  const open = 'inset(0% 0% 0% 0% round 4px)';
  return (
    <div className="lead-bar" ref={ref}>
      {/* Opens out from the centre while the split slides to its place. */}
      <motion.div
        className="lead-bar-fill"
        initial={{ clipPath: closed }}
        animate={{ clipPath: filled ? open : closed }}
        transition={transition}
      >
        <div className="lead-bar-track" />
        <motion.div
          className="lead-bar-you"
          initial={{ width: '50%' }}
          animate={{ width: filled ? `${share}%` : '50%' }}
          transition={transition}
        />
      </motion.div>
      <div className="lead-bar-centre" />
    </div>
  );
}

/** Starting state and timing for the chips and sync tags that fade up on load. */
function useFadeUp(order?: number) {
  const reduced = useReducedMotion();
  if (order === undefined || reduced) return {};
  return {
    initial: { opacity: 0, y: fadeUp.distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: fadeUp.duration, delay: order * fadeUp.stagger, ease: fadeUp.ease },
  };
}

export function StatChip({
  side,
  surface = 'Tint',
  label,
  order,
}: {
  side: Side;
  surface?: Surface;
  label: ReactNode;
  /** Position in the load-in sequence. */
  order?: number;
}) {
  const enter = useFadeUp(order);
  return (
    <motion.span className={`stat-chip ${sideClass(side)} surface-${surface.toLowerCase()}`} {...enter}>
      {label}
    </motion.span>
  );
}

export type SyncStatus = 'Live' | 'Stale' | 'Not synced';

const syncCopy: Record<SyncStatus, string> = {
  Live: 'live now',
  Stale: 'synced 2h ago',
  'Not synced': 'not synced yet',
};

export function SyncLabel({
  status,
  surface = 'Tint',
  label = syncCopy[status],
  order,
}: {
  status: SyncStatus;
  surface?: Surface;
  label?: string;
  order?: number;
}) {
  const enter = useFadeUp(order);
  const reduced = useReducedMotion();
  return (
    <motion.span className={`sync-label surface-${surface.toLowerCase()}`} {...enter}>
      <span className={`sync-dot sync-${status.toLowerCase().replace(' ', '-')}`}>
        {status === 'Live' && !reduced && (
          <motion.span
            className="sync-halo"
            animate={{ scale: [1, halo.scale], opacity: [halo.opacity, 0] }}
            transition={{ duration: halo.duration, ease: halo.ease, repeat: Infinity }}
          />
        )}
      </span>
      {label}
    </motion.span>
  );
}

export function VSBadge() {
  const reduced = useReducedMotion();
  const { pulse, shine } = vsBadge;
  return (
    <motion.span
      className="vs-badge"
      animate={reduced ? undefined : { scale: pulse.scale }}
      transition={{ duration: pulse.duration, ease: pulse.ease, repeat: Infinity }}
    >
      {!reduced && (
        <motion.span
          className="vs-shine"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: shine.duration, ease: shine.ease, repeat: Infinity, repeatDelay: shine.pause }}
        />
      )}
      <span className="vs-text">VS</span>
    </motion.span>
  );
}

export function TimePill({ status = 'Default', label }: { status?: 'Default' | 'Urgent'; label?: string }) {
  return (
    <span className={`time-pill${status === 'Urgent' ? ' urgent' : ''}`}>
      <Glyph icon="Clock" />
      {label ?? (status === 'Urgent' ? 'Final hour · 48m left' : '7h 34m left')}
    </span>
  );
}
