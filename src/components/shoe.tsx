import { useState, type ReactNode, useEffect, type CSSProperties } from 'react';
import { AnimatePresence, animate, motion, useMotionValue , useReducedMotion } from 'framer-motion';
import { sheet, toggle } from '../motion';
import { CountUp, FadeUp } from './animated';
import { BigFlame } from './fire';
import { secondShoeBonus, shoeBonus, stepCap } from '../screen/data';
import { countUp } from '../motion';
import { CountBadge, IconButton, Pressable, ShoeIcon, type ShoeFlame, type ShoeOwner, type Side } from './atoms';
import { SegmentedToggle } from './analytics';
import { Button, Note } from './molecules';
import { ShoeEdge, useShoeVariants, SwipeButton } from './variants';

export type ShoeButtonState = 'Ready' | 'Live';

export function ShoeButton({ state, onClick, left }: { state: ShoeButtonState; onClick: () => void; left: number }) {
  const live = state === 'Live';
  const label = live ? 'LIVE 18:22' : `${left} left`;
  return (
    <Pressable className={`shoe-button state-${state.toLowerCase()}`} aria-label={`2× Shoe, ${label}`} onClick={onClick}>
      {live && <BigFlame className="live-fire" />}
      <span className="fab">
        <span className="fab-shoe">
          <ShoeIcon size={58} flame={live ? 'live' : 'ready'} />
        </span>
        {live && <ShoeEdge round />}
        {left > 0 && <CountBadge count={left} />}
      </span>
      <span className="shoe-button-label">{label}</span>
    </Pressable>
  );
}

export type ShoeRowState = 'Ready' | 'Live' | 'Locked' | 'Used' | 'Opponent used' | 'Opponent idle';

const shoeRows: Record<ShoeRowState, { title: string; body: string; owner: ShoeOwner }> = {
  Ready: { title: 'Shoe 1', body: 'Ready. Pick a 30-min slot.', owner: 'You' },
  Live: { title: 'Shoe 1', body: '+1,240 steps · 18m 22s left', owner: 'You' },
  Locked: { title: 'Shoe 2', body: 'Unlocks when Shoe 1 ends', owner: 'Locked' },
  Used: { title: 'Shoe 1', body: 'Used 2:00 – 2:30 PM · +2,200 steps', owner: 'You' },
  'Opponent used': { title: 'Shoe 1', body: 'Used 6:30 – 7:00 PM · +1,500 steps', owner: 'Opponent' },
  'Opponent idle': { title: 'Shoe 2', body: 'Not activated yet', owner: 'Opponent' },
};

const rowFlame: Record<ShoeRowState, ShoeFlame> = {
  Ready: 'ready',
  Live: 'live',
  Locked: 'off',
  Used: 'off',
  'Opponent used': 'off',
  'Opponent idle': 'ready',
};

const rowStatus: Partial<Record<ShoeRowState, string>> = {
  Live: 'Live',
  Locked: 'Locked',
  Used: 'Used',
  'Opponent used': 'Used',
};

export function ShoeRow({
  state,
  body,
  title,
  onUse,
  owner,
  flame,
  status: asked,
}: {
  status?: string;
  state: ShoeRowState;
  owner?: ShoeOwner;
  flame?: ShoeFlame;
  title?: string;
  body?: string;
  onUse?: () => void;
}) {
  const row = shoeRows[state];
  const status = asked ?? rowStatus[state];
  return (
    <div className={`shoe-row state-${state.toLowerCase().replace(' ', '-')}${owner === 'Opponent' ? ' is-theirs' : ''}`}>
      <ShoeIcon owner={owner ?? row.owner} size={48} flame={flame ?? rowFlame[state]} />
      <div className="shoe-row-text">
        <p className="shoe-row-title">{title ?? row.title}</p>
        <p className="shoe-row-body">{body ?? row.body}</p>
        {state === 'Live' && (
          <span className="shoe-row-progress">
            <span />
          </span>
        )}
      </div>
      {status && <span className="shoe-status">{status}</span>}
      {state === 'Ready' && <Button kind="Pill primary" label="Use" onClick={onUse} />}
      {state === 'Live' && <ShoeEdge />}
    </div>
  );
}

function SlotOption({ selected, title, body, onClick }: { selected: boolean; title: string; body: string; onClick: () => void }) {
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

function Tabs({
  active,
  youCount,
  oppCount,
  onChange,
}: {
  active: Side;
  youCount: string;
  oppCount: string;
  onChange: (side: Side) => void;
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
          onClick={() => onChange(tab.side)}
        >
          {active === tab.side && <motion.span layoutId="tab-pill" className="tab-pill" transition={toggle} />}
          <span className="tab-label">{tab.name}</span>
          <span className={`tab-count ${tab.cls}`}>{tab.count}</span>
        </Pressable>
      ))}
    </div>
  );
}

function SheetHeader({ onClose, flame }: { onClose: () => void; flame: ShoeFlame }) {
  return (
    <div className="sheet-header">
      <span className="sheet-art">
        <ShoeIcon size={60} flame={flame} />
      </span>
      <div className="sheet-title">
        <h2>2× Shoe</h2>
      </div>
      <IconButton icon="Close" onClick={onClose} />
    </div>
  );
}

export type ShoeSheetState = 'You · Ready' | 'You · Pick slot' | 'You · Live' | 'Opponent';

export type Slot = 'Now' | 'Next';

export const slots: Record<Slot, { time: string; body: string }> = {
  Now: { time: '7:00 – 7:30 PM', body: '18 min left in this slot' },
  Next: { time: '7:30 – 8:00 PM', body: 'Full 30 minutes' },
};

const notes = {
  'You · Ready': "Best used before 10k steps. You're at 6,420.",
  'You · Live': 'Keep moving. Every step counts twice until 7:30 PM.',
  Opponent: "Saksham's Shoes update when they open the app. Last synced 2h ago.",
};

function Item({ order, children }: { order: number; children: ReactNode }) {
  const { distance, duration, delay, stagger } = sheet.items;
  return (
    <FadeUp className="sheet-item" distance={distance} duration={duration} delay={delay + order * stagger}>
      {children}
    </FadeUp>
  );
}

export function ShoeSheet({
  state,
  shoesLeft,
  onClose,
  onTab,
  onUse,
  onCancel,
  onActivate,
  second,
  onHelp,
  theirs,
  spent,
  capped,
}: {
  spent: boolean;
  capped: boolean;
  onHelp: () => void;
  theirs: Tile[];
  second: boolean;
  state: ShoeSheetState;
  shoesLeft: number;
  onClose: () => void;
  onTab: (side: Side) => void;
  onUse: () => void;
  onCancel: () => void;
  onActivate: (slot: Slot) => void;
}) {
  const [slot, setSlot] = useState<Slot | null>(null);
  const level = useMotionValue(0);
  const variants = useShoeVariants();
  const activation = state === 'You · Pick slot';
  const [from, to] = slot ? slots[slot].time.split(' – ') : [];
  const activate = () => slot && onActivate(slot);

  return (
    <motion.div
      className={`shoe-sheet${activation ? ' is-activation' : ' is-use'}`}
      role="dialog"
      aria-label={activation ? 'Activate 2× Shoe' : '2× Shoe'}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={sheet.spring}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 1 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > sheet.closeOffset || info.velocity.y > sheet.closeVelocity) onClose();
      }}
    >
      <span className="handle" />
      <Item order={0}>
        {activation ? (
          <div className="stage-head">
            <IconButton
              icon="Back"
              onClick={() => {
                setSlot(null);
                onCancel();
              }}
            />
            <span className="stage-shoe" data-shoe-origin>
              <ShoeIcon size={112} flame="ready" level={level} />
            </span>
            <h2>Activate 2× Shoe</h2>
            <p>
              Using <b>{second ? 2 : 1}</b> of your <b>2</b> Shoes
            </p>
          </div>
        ) : (
          <SheetHeader onClose={onClose} flame={state === 'You · Live' ? 'live' : 'ready'} />
        )}
      </Item>
      {activation && (
        <Item order={1}>
          <Note
            text={
              <>
                <b>Important:</b> Once activated, a Shoe can't be paused.
              </>
            }
          />
        </Item>
      )}
      {!activation && (
        <Item order={1}>
          <Tabs
            active={state === 'Opponent' ? 'Opponent' : 'You'}
            youCount={`${shoesLeft} left`}
            oppCount={`${2 - theirs.filter((tile) => tile.used || tile.live).length} left`}
            onChange={onTab}
          />
        </Item>
      )}

      {state === 'You · Ready' && (
        <>
          <Item order={2}>
            <Note text={notes[state]} />
          </Item>
          <Item order={2}>{second ? <ShoeRow state="Used" /> : capped ? <ShoeRow state="Locked" title="Shoe 1" body="Steps are maxed out" status="Missed" /> : <ShoeRow state="Ready" onUse={onUse} />}</Item>
          <Item order={3}>
            {spent ? (
              <ShoeRow state="Used" title="Shoe 2" body="Used 5:00 – 5:30 PM · +1,800 steps" />
            ) : capped ? (
              <ShoeRow state="Locked" body="Steps are maxed out" status="Missed" />
            ) : second ? (
              <ShoeRow state="Ready" title="Shoe 2" onUse={onUse} />
            ) : (
              <ShoeRow state="Locked" />
            )}
          </Item>
        </>
      )}
      {activation && (
        <Item order={2}>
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
        </Item>
      )}
      {state === 'You · Live' && (
        <>
          <Item order={2}>{second ? <ShoeRow state="Used" /> : <ShoeRow state="Live" />}</Item>
          <Item order={3}>
            {second ? <ShoeRow state="Live" title="Shoe 2" /> : <ShoeRow state="Locked" body={capped ? 'Steps are maxed out' : 'Unlocks at 7:30 PM'} status={capped ? 'Missed' : undefined} />}
          </Item>
        </>
      )}
      {state === 'Opponent' &&
        theirs.map((tile, i) => (
          <Item key={tile.title} order={2 + i}>
            <ShoeRow
              state={tile.live ? 'Live' : tile.used ? 'Opponent used' : tile.owner === 'Locked' ? 'Locked' : 'Opponent idle'}
              owner={tile.owner}
              flame={tile.live ? 'live' : tile.used || tile.owner === 'Locked' ? 'off' : 'ready'}
              title={tile.title}
              body={tile.body}
            />
          </Item>
        ))}

      {!activation && state !== 'You · Ready' && (
        <Item order={4}>
          <Note text={notes[state]} />
        </Item>
      )}
      {activation && (
        <>
          <Item order={5}>
            <AnimatePresence initial={false}>
              {slot && (
                <motion.div
                  className="stage-line"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  transition={sheet.stageLine}
                >
                  <p>
                    Your steps count double from <b>{from}</b> to <b>{to}</b>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            {variants.button === 'swipe' ? (
              <SwipeButton label="Swipe to activate" match={variants.takeover === 'matchstick'} disabled={!slot} onDone={activate} level={level} />
            ) : (
              <Button
                label={slot ? `Activate for ${slots[slot].time}` : 'Activate'}
                disabled={!slot}
                onClick={() => {
                  if (level.get() > 0) return;
                  animate(level, 1, { ...sheet.tapGrow, onComplete: activate });
                }}
              />
            )}
          </Item>
          <Item order={6}>
            <Button
              kind="Text"
              label="Cancel"
              onClick={() => {
                setSlot(null);
                onCancel();
              }}
            />
          </Item>
        </>
      )}
      {!activation && (
        <Item order={5}>
          <div className="shoe-help">
            <Button kind="Text" label="How 2× Shoes work" onClick={onHelp} />
          </div>
        </Item>
      )}
    </motion.div>
  );
}

export type Tile = {
  title: string;
  body: string;
  card?: { line: string; sub?: string };
  owner: ShoeOwner;
  live?: boolean;
  used?: boolean;
  action?: 'Activate' | 'Locked' | 'Missed';
};

const locked: Tile = { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', card: { line: 'Unlocks after Shoe 1' }, owner: 'Locked', action: 'Locked' };

const yourTiles: Record<'Ready' | 'Live', Tile[]> = {
  Ready: [
    { title: 'Shoe 1', body: 'Doubles every step you take for 30 minutes.', card: { line: 'Best before a walk' }, owner: 'You', action: 'Activate' },
    locked,
  ],
  Live: [{ title: 'Shoe 1', body: 'LIVE · 18m left', card: { line: '18m left · +1,240 steps' }, owner: 'You', live: true }, locked],
};

/* Joined: the steps this Shoe adds to the sum */
const shoeSteps = (tile: Tile) => Number((tile.used ? tile.body : (tile.card?.line ?? '')).match(/\+([\d,]+) steps/)?.[1].replace(/,/g, '') ?? 0);

/* "pill" is the label pinned to a card; "numbers" lets it count the Shoe's steps instead of always reading 2× */
function ShoeTag({ tile, side, pill, numbers }: { tile: Tile; side: Side; pill?: boolean; numbers?: boolean }) {
  const state = tile.used ? 'used' : tile.live ? 'live' : tile.action === 'Missed' ? 'missed' : tile.owner === 'Locked' ? 'locked' : 'ready';
  const steps = shoeSteps(tile);
  return (
    <span className={`shoe-tag is-${state} ${side === 'You' ? 'side-you' : 'side-opp'}${pill ? ' is-pill' : ''}`} data-count={numbers || undefined}>
      <span className="shoe-tag-plus" aria-hidden>
        <svg viewBox="0 0 10 10" width="10" height="10">
          <path d="M5 1.5v7M1.5 5h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={numbers ? state : 'label'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <b>{!numbers || state === 'ready' || state === 'locked' ? '2×' : state === 'live' ? <CountUp value={steps} fromZero /> : count(steps)}</b> <small>steps</small>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export type CardStyle = 'status' | 'pill' | 'simple' | 'first';

/* minutes left on a live Shoe, ticking down */
function LiveLeft({ from }: { from: number }) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const timer = setInterval(() => setLeft((m) => Math.max(1, m - 1)), 60000);
    return () => clearInterval(timer);
  }, []);
  return <>{left}m left</>;
}

/* the button (or, on Saksham's tab, plain text) says what the detail line used to */
function CardState({ tile, onActivate, side }: { tile: Tile; onActivate: () => void; side: Side }) {
  const locked = tile.owner === 'Locked' && tile.action !== 'Missed';
  const label = tile.live ? (
    <LiveLeft from={Number(tile.card?.line.match(/(\d+)m left/)?.[1] ?? 24)} />
  ) : tile.used ? (
    (tile.card?.sub ?? 'Used')
  ) : tile.action === 'Missed' ? (
    'Missed'
  ) : locked ? (
    <>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
        <rect x="2" y="5" width="8" height="5.5" rx="1.2" fill="currentColor" />
        <path d="M4 5V3.8a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      After Shoe 1
    </>
  ) : (
    'Unused'
  );
  const live = tile.live ? ' is-live' : '';
  if (side === 'Opponent') return <p className={`shoe-status${live}`}>{label}</p>;
  if (tile.action === 'Activate') return <Button kind="Pill primary" label="Activate" onClick={onActivate} />;
  return (
    <button type="button" className={`button button-pill-ghost shoe-state${live}`} disabled>
      {label}
    </button>
  );
}

/* Simple and Shoe first: the same pieces, arranged two ways */
function StyledTile({ tile, onActivate, side, joined, pill, look }: { tile: Tile; onActivate: () => void; side: Side; joined?: boolean; pill: boolean; look: 'simple' | 'first' }) {
  const kind = tile.used ? 'locked' : tile.live ? 'live' : tile.owner.toLowerCase();
  const off = tile.owner === 'Locked' || tile.used;
  /* Shoe first is 20% bigger; less where a step count or the seam "+" needs the room */
  const size = look === 'first' ? (joined ? 80 : 89) : 74;
  const shoe = (
    <span className={`shoe-tile-shoe is-${off ? 'off' : tile.live ? 'live' : 'ready'}`} style={{ '--art': `${size}px` } as CSSProperties}>
      <ShoeIcon owner={tile.used ? 'Locked' : tile.owner} size={size} flame={tile.live ? 'live' : tile.used ? 'off' : 'ready'} />
    </span>
  );
  const tag = <ShoeTag tile={tile} side={side} pill={pill} numbers={joined} />;
  return (
    <div
      data-shoe={tile.owner === 'You' ? `mine-${tile.title.slice(-1)}` : undefined}
      className={`shoe-tile is-styled card-${look} tile-${kind}${tile.live && tile.owner === 'Opponent' ? ' tile-their-live' : ''}${tile.used ? ' is-used' : ''}${tile.action === 'Missed' ? ' is-missed' : ''}`}
    >
      <div className="shoe-tile-head">
        {look === 'simple' && (
          <>
            {tag}
            {shoe}
          </>
        )}
        {look === 'first' && (
          <>
            {shoe}
            {tag}
          </>
        )}
      </div>
      <p className="shoe-tile-title">{tile.title}</p>
      <div className="shoe-tile-slot">
        <CardState tile={tile} onActivate={onActivate} side={side} />
      </div>
      {tile.live && <ShoeEdge />}
    </div>
  );
}

const lock = (
  <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden>
    <rect x="2" y="5" width="8" height="5.5" rx="1.2" fill="currentColor" />
    <path d="M4 5V3.8a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/* Status line and Pill: shoe beside the title, a line (or pill) under it, the button below */
function RowTile({ tile, onActivate, side, pill, tab }: { tile: Tile; onActivate: () => void; side: Side; pill: boolean; tab: boolean }) {
  const reduced = useReducedMotion();
  const state = tile.used ? 'used' : tile.live ? 'live' : tile.action === 'Missed' ? 'missed' : tile.owner === 'Locked' ? 'locked' : 'ready';
  const kind = tile.used ? 'locked' : tile.live ? 'live' : tile.owner.toLowerCase();
  const steps = shoeSteps(tile);
  const soFar = (
    <span>
      +<CountUp value={steps} fromZero /> so far
    </span>
  );
  const tabbed = tab && (state === 'live' || state === 'used');
  return (
    <div className={`shoe-cell ${side === 'You' ? 'side-you' : 'side-opp'}`} data-shoe={tile.owner === 'You' ? `mine-${tile.title.slice(-1)}` : undefined}>
      <div
        className={`shoe-tile is-styled is-row tile-${kind}${tile.live && tile.owner === 'Opponent' ? ' tile-their-live' : ''}${tile.used ? ' is-used' : ''}${tile.action === 'Missed' ? ' is-missed' : ''}`}
      >
        <div className="row-top">
          <span className="row-shoe">
            <ShoeIcon owner={tile.used ? 'Locked' : tile.owner} size={74} flame={state === 'live' ? 'live' : state === 'ready' ? 'ready' : 'off'} />
          </span>
          <div className="row-text">
            <p className="shoe-tile-title">{tile.title}</p>
            {/* the finished Shoe's steps land here, or on the tab when it is on */}
            <p className={`row-line is-${state}${pill ? ' is-pill' : ''}`} data-count={(!tab && (state === 'live' || state === 'used')) || undefined}>
              {state === 'locked' ? lock : (state === 'ready' || state === 'live') && !(pill && state === 'ready') && <i />}
              <span>
                {state === 'ready' ? (
                  '2× steps'
                ) : state === 'locked' ? (
                  'After Shoe 1'
                ) : state === 'live' ? (
                  <>
                    Live, <LiveLeft from={Number(tile.card?.line.match(/(\d+)m left/)?.[1] ?? 24)} />
                  </>
                ) : state === 'used' ? (
                  (tile.card?.sub ?? 'Used')
                ) : (
                  'Steps maxed out'
                )}
              </span>
            </p>
          </div>
        </div>
        {side === 'You' &&
          (state === 'ready' ? (
            <div className="shoe-tile-slot">
              <Button kind="Pill primary" label="Activate" onClick={onActivate} />
            </div>
          ) : (
            <div className="shoe-tile-slot">
              <button type="button" className={`button button-pill-ghost shoe-state${state === 'live' ? ' is-live' : ''}`} disabled>
                {state === 'live' ? soFar : state === 'used' ? 'Used' : state === 'locked' ? 'Locked' : 'Missed'}
              </button>
            </div>
          ))}
        {tile.live && <ShoeEdge />}
      </div>
      <AnimatePresence initial={false}>
        {tabbed && (
          <motion.div
            key={state}
            className={`shoe-drawer is-${state}`}
            data-count
            initial={reduced ? false : { y: -28 }}
            animate={{ y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: reduced ? 0 : 0.35, ease: 'easeOut' }}
          >
            <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
              {state === 'live' ? (
                <path d="M7 .5 2.5 7H6l-1 4.5L9.5 5H6z" fill="currentColor" />
              ) : (
                <path d="m2 6.5 2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
            {state === 'live' ? soFar : <span>+{count(steps)} steps added</span>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export type LimitStyle = 'both' | 'one' | 'none' | 'tile';

export type BarText = 'one' | 'two';

type Limit = { style: LimitStyle; text: BarText; walked: number; used: number; live: boolean; capped: boolean; below: boolean };

const count = (n: number) => n.toLocaleString('en-US');

const bonuses = [shoeBonus, secondShoeBonus];

function LimitBar({ style, text, walked, used, live, capped }: Limit) {
  const reduced = useReducedMotion();
  const transition = { duration: reduced ? 0 : countUp.duration, ease: countUp.ease };
  const shoes = style === 'one' && used === 0 ? [0] : [0, 1];
  const state = (i: number) => (i < used ? 'used' : live && i === used ? 'live' : 'unused');
  const two = text === 'two';
  const steps = `${count(walked)} / ${count(stepCap)}`;
  const mine = capped ? `${count(stepCap)} steps, maxed` : two ? steps : `${steps} steps`;
  const spoken = `${mine}. ${[0, 1].map((i) => `Shoe ${i + 1} ${state(i) === 'used' ? `+${count(bonuses[i])}` : state(i) === 'live' ? 'live' : 'not used'}`).join(', ')}.`;
  return (
    <div className="limit" role="img" aria-label={spoken}>
      <div className="limit-seg is-mine">
        <div className="limit-col">
          <span className="limit-zone">
            <motion.span className="limit-fill is-you" initial={false} animate={{ width: `${Math.min(1, walked / stepCap) * 100}%` }} transition={transition} />
          </span>
          <span className="limit-value">{mine}</span>
          {two && <span className="limit-name">Your steps</span>}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {shoes.map((i) => (
          <motion.div
            key={i}
            className={`limit-seg is-${state(i)}`}
            initial={{ flexGrow: 0, opacity: 0 }}
            animate={{ flexGrow: 1, opacity: 1 }}
            exit={{ flexGrow: 0, opacity: 0 }}
            transition={transition}
          >
            <span className="limit-plus">+</span>
            <div className="limit-col">
              <span className="limit-zone is-bonus">
                <motion.span className="limit-fill" initial={false} animate={{ width: state(i) === 'used' ? '100%' : '0%' }} transition={transition} />
              </span>
              <span className={`limit-value${state(i) === 'used' ? ' is-bonus' : two && state(i) === 'unused' ? ' is-empty' : ''}`}>
                {state(i) === 'used' ? `+${count(bonuses[i])}` : two ? (state(i) === 'live' ? 'Live' : '0') : `Shoe ${i + 1}`}
              </span>
              {two && <span className="limit-name">Shoe {i + 1}</span>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* Tile: my walked steps as the first piece of the block, filled as far as the cap allows */
function WalkedTile({ walked, capped }: Limit) {
  const reduced = useReducedMotion();
  const share = Math.min(1, walked / stepCap);
  return (
    <div className="walked-tile">
      <motion.span
        className="walked-fill"
        aria-hidden
        initial={false}
        animate={{ width: `${share * 100}%` }}
        transition={{ duration: reduced ? 0 : countUp.duration, ease: countUp.ease }}
      />
      <span className="walked-steps">
        <b>{count(capped ? stepCap : walked)}</b> steps walked
      </span>
      <span className="walked-max">{capped ? 'maxed' : `max ${count(stepCap)}`}</span>
    </div>
  );
}

const hint = (style: LimitStyle, walked: number) => {
  if (walked < 10000) return 'Best before a walk';
  const left = count(stepCap - walked);
  if (style === 'none') return `${left} steps left to use`;
  return walked < 13500 ? `Use before ${count(stepCap)} steps` : `Only ${left} steps left`;
};

/* one "+" on each seam between the walked tile and a card */
function Seams({ tiles }: { tiles: Tile[] }) {
  return (
    <span className="shoe-seams" aria-hidden>
      {tiles.map((tile) => (
        <span key={tile.title} className={`shoe-seam${tile.used ? ' is-used' : tile.owner === 'Locked' || tile.action === 'Missed' ? ' is-off' : ''}`}>
          <i>
            <svg viewBox="0 0 10 10" width="12" height="12">
              <path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </i>
        </span>
      ))}
    </span>
  );
}

export function ShoesCard({
  shoeState,
  onActivate,
  theirs,
  mine,
  theirsLive,
  onHelp,
  limit,
  look,
  resultTab,
}: {
  resultTab: boolean;
  look: CardStyle;
  limit?: Limit;
  onHelp: (side: Side) => void;
  theirsLive: boolean;
  mine?: Tile[];
  shoeState: 'Ready' | 'Live';
  onActivate: () => void;
  theirs: Tile[];
}) {
  const [side, setSide] = useState<Side>('You');
  const style = limit?.style;
  /* No bar and Tile: the cards carry the Shoe steps themselves */
  const tagged = style === 'none' || style === 'tile';
  const block = side === 'You' && style === 'tile' ? limit : undefined;
  const shownTiles = side === 'You' ? (mine ?? yourTiles[shoeState]) : theirs;
  const tiles =
    tagged && side === 'You' ? shownTiles.map((tile) => (tile.action === 'Activate' ? { ...tile, card: { line: hint(style, limit!.walked) } } : tile)) : shownTiles;
  const bar = limit && !tagged && side === 'You' && <LimitBar {...limit} />;
  /* a four-digit number gets a touch smaller, in both cards so they still match */
  const long = tiles.some((tile) => (tile.used || tile.live) && shoeSteps(tile) >= 1000) ? ' is-long' : '';
  const row = look === 'status' || look === 'pill';
  const cards = (
    <div className={`shoe-tiles is-styled${row ? ' is-rows' : ''}${row && resultTab ? ' has-drawer' : ''}`}>
      {tiles.map((tile) => {
        const props = { tile, onActivate, side, joined: tagged, pill: style !== 'tile' };
        return look === 'status' || look === 'pill' ? (
          <RowTile key={`${side}-${tile.title}`} tile={tile} onActivate={onActivate} side={side} pill={look === 'pill'} tab={resultTab} />
        ) : (
          <StyledTile key={`${side}-${tile.title}-${look}`} look={look} {...props} />
        );
      })}
    </div>
  );
  return (
    <section className="shoes-card">
      <div className="shoes-header">
        <div>
          <h3>2× Shoes</h3>
          <p className="section-subtitle">{side === 'You' ? 'Double your steps for 30 minutes' : 'Beware, their steps can double too'}</p>
        </div>
        <SegmentedToggle<Side>
          id="shoes-pill"
          options={[
            { value: 'You', label: 'You' },
            {
              value: 'Opponent',
              label: theirsLive ? (
                <>
                  Saksham
                  <span className="opp-dot" role="img" aria-label="2× Shoe live" />
                </>
              ) : (
                'Saksham'
              ),
            },
          ]}
          active={side}
          onChange={setSide}
        />
      </div>
      {!limit?.below && bar}
      {block ? (
        <div className={`shoe-block is-tile side-you${long}`}>
          <WalkedTile {...block} />
          <div className="shoe-block-cards">
            {cards}
            <Seams tiles={tiles} />
          </div>
        </div>
      ) : tagged ? (
        <div className={`shoe-tagged${style === 'tile' ? ` is-tile ${side === 'You' ? 'side-you' : 'side-opp'}${long}` : ''}`}>{cards}</div>
      ) : (
        cards
      )}
      {limit?.below && bar}
      <div className="shoe-help">
        <Button kind="Text" label="How 2× Shoes work" onClick={() => onHelp(side)} />
      </div>
    </section>
  );
}
