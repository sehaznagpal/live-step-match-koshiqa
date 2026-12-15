import { createContext, useContext, useId, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { motion, useInView, useReducedMotion, useTransform, type HTMLMotionProps, type MotionValue } from 'framer-motion';
import { barFill, flame, flameReady, halo, instant, tap } from '../motion';
import { FireGradient, shoeFlame, shoeFlameBase } from './fire';
import { readyEffects } from './ready';
import { useShoeVariants } from './variants';

export type Side = 'You' | 'Opponent';
const leadShare = 58.05;

export const sideClass = (side: Side) => (side === 'You' ? 'side-you' : 'side-opp');

export const ScrollRootContext = createContext<RefObject<HTMLDivElement | null> | undefined>(undefined);

export function useFillInView<T extends Element>() {
  const ref = useRef<T>(null);
  const root = useContext(ScrollRootContext);
  const inView = useInView(ref, { root, once: true, amount: 'all', margin: '0px 0px -122px 0px' });
  return [ref, inView] as const;
}

export function Pressable({ type = 'button', ...props }: HTMLMotionProps<'button'>) {
  return <motion.button type={type} {...tap} {...props} />;
}

export function StatusBar() {
  return (
    <div className="status-bar">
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
  | 'Status';

const glyphFile: Record<GlyphIcon, string> = {
  Gift: 'gift',
  Clock: 'clock',
  Refresh: 'refresh-sm',
  'Chevron up': 'chevron-up',
  'Chevron down': 'chevron-down',
  Status: 'status',
};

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

export type IconButtonIcon = 'Back' | 'Gift' | 'Help' | 'Chat unread' | 'Close';

export function IconButton({
  icon,
  onClick,
}: {
  icon: IconButtonIcon;
  onClick?: () => void;
}) {
  const kind = icon.toLowerCase().replace(' ', '-');
  return (
    <Pressable className={`icon-button icon-button-${kind}`} aria-label={icon} onClick={onClick}>
      {icon === 'Back' && <img src="/assets/icons/back.svg" width={20} height={20} alt="" />}
      {icon === 'Gift' && <Glyph icon="Gift" />}
      {icon === 'Help' && '?'}
      {icon === 'Chat unread' && <img src="/assets/icons/chat-unread.svg" width={48} height={48} alt="" />}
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

function Lick({ id, x, y, duration, delay = 0, paint }: { id: keyof typeof shoeFlame; x: number; y: number; duration: number; delay?: number; paint: string }) {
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
          <path d={shoeFlame[id]} fill={id === 'flame' ? paint : 'var(--fire-tip)'} />
          {id === 'flame' && (
            <>
              <clipPath id={clip}>
                <path d={shoeFlame.flame} />
              </clipPath>
              <path d={shoeFlameBase} fill="none" stroke="var(--fire-core)" strokeWidth="9" clipPath={`url(#${clip})`} />
            </>
          )}
        </g>
      </motion.g>
    </g>
  );
}

export type ShoeFlame = 'ready' | 'live' | 'off' | 'igniting';

function FlameLevel({ mode, grow, children }: { mode: ShoeFlame; grow?: number; children: ReactNode }) {
  const { dim, ignite } = flameReady;
  const level = { scale: 1, opacity: 1, x: 0, y: 0 };

  return (
    <g transform="translate(92.7 92.8)">
      <motion.g
        initial={mode === 'live' ? false : dim}
        animate={level}
        transition={{ duration: grow ?? ignite, ease: flameReady.ease }}
        style={{ transformBox: 'view-box', originX: '0px', originY: '0px' }}
      >
        <g transform="translate(-92.7 -92.8)">{children}</g>
      </motion.g>
    </g>
  );
}

function GrowFlame({ level, children }: { level: MotionValue<number>; children: ReactNode }) {
  const { dim } = flameReady;
  const scale = useTransform(level, [0, 1], [dim.scale, 1]);
  const opacity = useTransform(level, [0, 1], [0, 1]);
  const x = useTransform(level, [0, 1], [dim.x, 0]);
  const y = useTransform(level, [0, 1], [dim.y, 0]);
  return (
    <g transform="translate(92.7 92.8)">
      <motion.g style={{ scale, opacity, x, y, transformBox: 'view-box', originX: '0px', originY: '0px' }}>
        <g transform="translate(-92.7 -92.8)">{children}</g>
      </motion.g>
    </g>
  );
}

function GiveWay({ level, children }: { level: MotionValue<number>; children: ReactNode }) {
  const opacity = useTransform(level, [0, 0.7], [1, 0]);
  return <motion.g style={{ opacity }}>{children}</motion.g>;
}

export function ShoeIcon({
  owner = 'You',
  size = 48,
  flame: asked = 'live',
  grow,
  level,
}: {
  owner?: ShoeOwner;
  size?: number;

  flame?: ShoeFlame;

  grow?: number;

  level?: MotionValue<number>;
}) {
  const mode: ShoeFlame = owner === 'Locked' ? 'off' : asked;
  const fire = mode !== 'off';
  const gradient = useId();
  const choices = useShoeVariants();
  const Ready = mode === 'ready' ? readyEffects[choices.ready] : null;
  const burning = mode === 'live' || (mode === 'ready' && choices.ready === 'full');
  const growing = mode === 'ready' && !burning ? level : undefined;
  const paint = `url(#${gradient})`;
  const style = {
    '--shoe-body': shoeBody[owner],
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
      {Ready && (growing ? <GiveWay level={growing}><Ready /></GiveWay> : <Ready />)}
      {growing && <GrowFlame level={growing}>{licks}</GrowFlame>}
      {mode === 'igniting' && <FlameLevel mode={mode} grow={grow}>{licks}</FlameLevel>}
      <use href="/assets/shoe.svg#base" width="145" height="145" />
      {burning && <FlameLevel mode="live">{licks}</FlameLevel>}
    </svg>
  );
}

export function CountBadge({ count }: { count: string | number }) {
  return <span className="count-badge">{count}</span>;
}

export type Leader = 'You' | 'Opponent';

export function LeadBar({ leader, shown }: { leader: Leader; shown: boolean }) {
  const reduced = useReducedMotion();
  const filled = reduced || shown;
  const share = { You: leadShare, Opponent: 100 - leadShare }[leader];
  const transition = reduced ? instant : barFill;
  const closed = 'inset(0% 50% 0% 50% round 4px)';
  const open = 'inset(0% 0% 0% 0% round 4px)';
  return (
    <div className="lead-bar">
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

export type SyncStatus = 'Live' | 'Stale';

export function SyncLabel({ status, label }: { status: SyncStatus; label: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="sync-label">
      <span className={`sync-dot sync-${status.toLowerCase()}`}>
        {status === 'Live' && !reduced && (
          <motion.span
            className="sync-halo"
            animate={{ scale: [1, halo.scale], opacity: [halo.opacity, 0] }}
            transition={{ duration: halo.duration, ease: halo.ease, repeat: Infinity }}
          />
        )}
      </span>
      {label}
    </span>
  );
}
