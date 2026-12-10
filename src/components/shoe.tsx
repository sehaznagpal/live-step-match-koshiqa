import { useState } from 'react';
import { motion } from 'framer-motion';
import { sheet, toggle } from '../motion';
import { CountBadge, IconButton, Pressable, ShoeIcon, type ShoeOwner, type Side } from './atoms';
import { Button, Note } from './molecules';

export type ShoeButtonState = 'Ready' | 'Recommended' | 'Scheduled' | 'Live' | 'Used up';

const shoeButtons: Record<ShoeButtonState, { label: string; count?: number; ring?: number; glow?: boolean }> = {
  Ready: { label: '2 left', count: 2 },
  Recommended: { label: 'Use now', count: 2, glow: true },
  Scheduled: { label: 'In 12:04', count: 2, ring: 0.35 },
  Live: { label: 'LIVE 18:22', count: 1, ring: 0.6, glow: true },
  'Used up': { label: '0 left' },
};

export function ShoeButton({
  state = 'Ready',
  onClick,
}: {
  layout?: 'Raised';
  state?: ShoeButtonState;
  onClick?: () => void;
}) {
  const { label, count, ring, glow } = shoeButtons[state];
  return (
    <Pressable
      className={`shoe-button state-${state.toLowerCase().replace(' ', '-')}`}
      aria-label={`2× Shoe, ${label}`}
      onClick={onClick}
    >
      <span className={`fab${glow ? ' glow' : ''}`}>
        {ring !== undefined && (
          <svg className="fab-ring" viewBox="0 0 76 76" width="76" height="76" aria-hidden>
            <circle cx="38" cy="38" r="36.1" pathLength={1} strokeDasharray={`${ring} 1`} />
          </svg>
        )}
        <span className="fab-shoe">
          <ShoeIcon owner={state === 'Used up' ? 'Locked' : 'You'} size={58} />
        </span>
        {count !== undefined && <CountBadge count={count} />}
      </span>
      <span className="shoe-button-label">{label}</span>
    </Pressable>
  );
}

export function BottomBar({
  shoeState = 'Ready',
  onShoe,
}: {
  layout?: 'Raised';
  shoeState?: ShoeButtonState;
  onShoe?: () => void;
}) {
  return (
    <nav className="bottom-bar">
      <div className="bottom-bar-bg">
        <IconButton icon="Chat unread" />
        <IconButton icon="Rewards" />
      </div>
      <div className="bottom-bar-shoe">
        <ShoeButton state={shoeState} onClick={onShoe} />
      </div>
    </nav>
  );
}

export type ShoeRowState =
  | 'Ready'
  | 'Scheduled'
  | 'Live'
  | 'Locked'
  | 'Used'
  | 'Missed'
  | 'Opponent used'
  | 'Opponent idle';

const shoeRows: Record<ShoeRowState, { title: string; body: string; owner: ShoeOwner; tag?: string }> = {
  Ready: { title: 'Shoe 1', body: 'Ready. Pick a 30-min slot.', owner: 'You' },
  Scheduled: { title: 'Shoe 1', body: 'Starts in 12m 04s · 8:00 – 8:30 PM', owner: 'You', tag: 'SCHEDULED' },
  Live: { title: 'Shoe 1', body: '+1,240 steps · 18m 22s left', owner: 'You', tag: 'LIVE' },
  Locked: { title: 'Shoe 2', body: 'Unlocks when Shoe 1 ends', owner: 'Locked' },
  Used: { title: 'Shoe 1', body: 'Used 2:00 – 2:30 PM · +2,980 steps', owner: 'You' },
  Missed: { title: 'Shoe 2', body: 'Missed. You hit the cap first.', owner: 'Locked' },
  'Opponent used': { title: 'Shoe 1', body: 'Used 6:30 – 7:00 PM · +3,421 steps', owner: 'Opponent' },
  'Opponent idle': { title: 'Shoe 2', body: 'Not activated yet', owner: 'Opponent' },
};

export function ShoeRow({
  state = 'Ready',
  body,
  onUse,
}: {
  state?: ShoeRowState;
  /** Overrides the second line. */
  body?: string;
  onUse?: () => void;
}) {
  const row = shoeRows[state];
  return (
    <div className={`shoe-row state-${state.toLowerCase().replace(' ', '-')}`}>
      <ShoeIcon owner={row.owner} size={48} />
      <div className="shoe-row-text">
        <p className="shoe-row-title">
          {row.title}
          {row.tag && <span className="tag">{row.tag}</span>}
        </p>
        <p className="shoe-row-body">{body ?? row.body}</p>
        {state === 'Live' && (
          <span className="shoe-row-progress">
            <span />
          </span>
        )}
      </div>
      {state === 'Ready' && <Button kind="Pill primary" label="Use" onClick={onUse} />}
      {state === 'Scheduled' && <Button kind="Pill ghost" label="Change" />}
    </div>
  );
}

export function SlotOption({
  selected = false,
  title,
  body,
  onClick,
}: {
  selected?: boolean;
  title: string;
  body: string;
  onClick?: () => void;
}) {
  return (
    <Pressable
      className={`slot-option${selected ? ' selected' : ''}`}
      role="radio"
      aria-checked={selected}
      onClick={onClick}
    >
      <span className="radio" />
      <span className="slot-text">
        <span className="slot-title">{title}</span>
        <span className="slot-body">{body}</span>
      </span>
    </Pressable>
  );
}

export function Tabs({
  active = 'You',
  youCount,
  oppCount,
  onChange,
}: {
  active?: Side;
  youCount: string;
  oppCount: string;
  onChange?: (side: Side) => void;
}) {
  const tabs: { side: Side; name: string; count: string; cls: string }[] = [
    { side: 'You', name: 'You', count: youCount, cls: 'side-you' },
    { side: 'Opponent', name: 'Saksham', count: oppCount, cls: 'side-opp' },
  ];
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <Pressable
          key={tab.side}
          role="tab"
          aria-selected={active === tab.side}
          className={`tab${active === tab.side ? ' active' : ''}`}
          onClick={() => onChange?.(tab.side)}
        >
          {active === tab.side && <motion.span layoutId="tab-pill" className="tab-pill" transition={toggle} />}
          <span className="tab-label">{tab.name}</span>
          <span className={`tab-count ${tab.cls}`}>{tab.count}</span>
        </Pressable>
      ))}
    </div>
  );
}

export function SheetHeader({ onClose }: { onClose?: () => void }) {
  return (
    <div className="sheet-header">
      <span className="sheet-art">
        <ShoeIcon size={60} />
      </span>
      <div className="sheet-title">
        <h2>2× Shoe</h2>
        <p>Doubles your steps for one 30-min slot.</p>
      </div>
      <IconButton icon="Close" onClick={onClose} />
    </div>
  );
}

export type ShoeSheetState =
  | 'You · Ready'
  | 'You · Pick slot'
  | 'You · Scheduled'
  | 'You · Live'
  | 'Opponent'
  | 'You · Capped';

export type Slot = 'Now' | 'Next';

const slots: Record<Slot, { time: string; body: string }> = {
  Now: { time: '7:00 – 7:30 PM', body: '18 min left in this slot' },
  Next: { time: '7:30 – 8:00 PM', body: 'Full 30 minutes' },
};

const notes: Record<ShoeSheetState, string> = {
  'You · Ready': "Best used before 10k steps. You're at 6,420.",
  'You · Pick slot': "Once activated, a Shoe can't be paused. Shoe 2 unlocks after this one ends.",
  'You · Scheduled': "We'll double every step you take in this slot.",
  'You · Live': 'Keep moving. Every step counts twice until 7:30 PM.',
  Opponent: "Saksham's Shoes update when they open the app. Last synced 2h ago.",
  'You · Capped': "You've moved 15,000 steps. Shoes can't add points now, but Spread Score still counts.",
};

const youLeft: Record<ShoeSheetState, number> = {
  'You · Ready': 2,
  'You · Pick slot': 2,
  'You · Scheduled': 2,
  'You · Live': 1,
  Opponent: 1,
  'You · Capped': 0,
};

export function ShoeSheet({
  state,
  shoesLeft = youLeft[state],
  onClose,
  onTab,
  onUse,
  onCancel,
  onActivate,
}: {
  state: ShoeSheetState;
  /** Your Shoes left, shown on the tab. */
  shoesLeft?: number;
  onClose?: () => void;
  onTab?: (side: Side) => void;
  onUse?: () => void;
  onCancel?: () => void;
  onActivate?: (slot: Slot) => void;
}) {
  const [slot, setSlot] = useState<Slot>('Now');

  return (
    <motion.div
      className="shoe-sheet"
      role="dialog"
      aria-label="2× Shoe"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={sheet.spring}
      // Drag from anywhere on the sheet; past the threshold it closes.
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 1 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > sheet.closeOffset || info.velocity.y > sheet.closeVelocity) onClose?.();
      }}
    >
      <span className="handle" />
      <SheetHeader onClose={onClose} />
      <Tabs
        active={state === 'Opponent' ? 'Opponent' : 'You'}
        youCount={`${shoesLeft} left`}
        oppCount="1 left"
        onChange={onTab}
      />

      {state === 'You · Ready' && (
        <>
          <ShoeRow state="Ready" onUse={onUse} />
          <ShoeRow state="Locked" />
        </>
      )}
      {state === 'You · Pick slot' && (
        <div className="slot-list" role="radiogroup">
          {(Object.keys(slots) as Slot[]).map((key) => (
            <SlotOption
              key={key}
              selected={slot === key}
              title={`${key} · ${slots[key].time}`}
              body={slots[key].body}
              onClick={() => setSlot(key)}
            />
          ))}
        </div>
      )}
      {state === 'You · Scheduled' && (
        <>
          <ShoeRow state="Scheduled" />
          <ShoeRow state="Locked" />
        </>
      )}
      {state === 'You · Live' && (
        <>
          <ShoeRow state="Live" />
          <ShoeRow state="Locked" body="Unlocks at 7:30 PM" />
        </>
      )}
      {state === 'Opponent' && (
        <>
          <ShoeRow state="Opponent used" />
          <ShoeRow state="Opponent idle" />
        </>
      )}
      {state === 'You · Capped' && (
        <>
          <ShoeRow state="Used" />
          <ShoeRow state="Missed" />
        </>
      )}

      <Note text={notes[state]} />

      {state === 'You · Pick slot' && (
        <>
          <Button label={`Activate for ${slots[slot].time}`} onClick={() => onActivate?.(slot)} />
          <Button kind="Text" label="Cancel" onClick={onCancel} />
        </>
      )}
      <Button kind="Text" label="How 2× Shoes work" />
    </motion.div>
  );
}
