import { createContext, useContext, useRef, type CSSProperties, type RefObject } from 'react';
import { motion, useInView, type HTMLMotionProps } from 'framer-motion';
import { barFill, flame, tap } from '../motion';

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

export function IconButton({ icon, onClick }: { icon: IconButtonIcon; onClick?: () => void }) {
  const kind = icon.toLowerCase().replace(' ', '-');
  return (
    <Pressable className={`icon-button icon-button-${kind}`} aria-label={icon} onClick={onClick}>
      {icon === 'Back' && <img src="/assets/icons/back.svg" width={20} height={20} alt="" />}
      {icon === 'Refresh' && <img src="/assets/icons/refresh.svg" width={20} height={20} alt="" />}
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

/** Shoe illustration. The flame is its own layer and always flickers. */
export function ShoeIcon({ owner = 'You', size = 48 }: { owner?: ShoeOwner; size?: number }) {
  const style = {
    '--shoe-body': shoeBody[owner],
    // The flame stays orange whatever the player colour; locked Shoes are grey.
    '--shoe-flame': owner === 'Locked' ? '#d6d6db' : '#ff7a2f',
  } as CSSProperties;
  return (
    <svg className="shoe-icon" width={size} height={size} viewBox="0 0 145 145" style={style} aria-hidden>
      <use href="/assets/shoe.svg#base" width="145" height="145" />
      <motion.g
        animate={flame.animate}
        transition={flame.transition}
        style={{ originX: 0.6, originY: 1 }}
      >
        <use href="/assets/shoe.svg#flame" width="145" height="145" />
      </motion.g>
    </svg>
  );
}

export function CountBadge({ count }: { count: string | number }) {
  return <span className="count-badge">{count}</span>;
}

export type Leader = 'You' | 'Opponent' | 'Even';

const youShare: Record<Leader, number> = { You: 58.05, Opponent: 41.95, Even: 50 };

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
  const inView = shown ?? observed;
  const share = `${youShare[leader]}%`;
  return (
    <div className="lead-bar" ref={ref}>
      <div className="lead-bar-track" />
      <motion.div
        className="lead-bar-you"
        initial={{ width: '0%' }}
        animate={{ width: inView ? share : '0%' }}
        transition={barFill}
      />
      <div className="lead-bar-centre" />
    </div>
  );
}

export function StatChip({ side, surface = 'Tint', label }: { side: Side; surface?: Surface; label: string }) {
  return <span className={`stat-chip ${sideClass(side)} surface-${surface.toLowerCase()}`}>{label}</span>;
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
}: {
  status: SyncStatus;
  surface?: Surface;
  label?: string;
}) {
  return (
    <span className={`sync-label surface-${surface.toLowerCase()}`}>
      <span className={`sync-dot sync-${status.toLowerCase().replace(' ', '-')}`} />
      {label}
    </span>
  );
}

export function VSBadge() {
  return <span className="vs-badge">VS</span>;
}

export function TimePill({ status = 'Default', label }: { status?: 'Default' | 'Urgent'; label?: string }) {
  return (
    <span className={`time-pill${status === 'Urgent' ? ' urgent' : ''}`}>
      <Glyph icon="Clock" />
      {label ?? (status === 'Urgent' ? 'Final hour · 48m left' : '7h 34m left')}
    </span>
  );
}
