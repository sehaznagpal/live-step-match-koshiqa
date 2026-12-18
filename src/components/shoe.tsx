import { useState, type ReactNode, useEffect } from 'react';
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

export function SlotOption({ selected, title, body, onClick }: { selected: boolean; title: string; body: string; onClick: () => void }) {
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
            <Button kind="Text" label={<><span>How 2× Shoes work</span>&nbsp;›</>} onClick={onHelp} />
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

/* minutes left on a live Shoe, ticking down */
function LiveLeft({ from }: { from: number }) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    const timer = setInterval(() => setLeft((m) => Math.max(1, m - 1)), 60000);
    return () => clearInterval(timer);
  }, []);
  return <>{left}m left</>;
}

const lock = (
  <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden>
    <rect x="2" y="5" width="8" height="5.5" rx="1.2" fill="currentColor" />
    <path d="M4 5V3.8a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

const check = (
  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
    <path d="M2 6.5l2.8 2.8L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const stateOf = (tile: Tile) => (tile.used ? 'used' : tile.live ? 'live' : tile.action === 'Missed' ? 'missed' : tile.owner === 'Locked' ? 'locked' : 'ready');

/* Each part says one thing: the pill what the Shoe does or gave, the button (or Saksham's line) the action or when */
export type CardLayout = 'corner' | 'row';

function ShoeCard({ tile, onActivate, side, layout }: { tile: Tile; onActivate: () => void; side: Side; layout: CardLayout }) {
  const state = stateOf(tile);
  const kind = tile.used ? 'locked' : tile.live ? 'live' : tile.owner.toLowerCase();
  const theirs = side === 'Opponent';
  const left = <LiveLeft from={Number(tile.card?.line.match(/(\d+)m left/)?.[1] ?? 18)} />;
  const usedAt = tile.card?.sub ?? 'Used';
  const corner = layout === 'corner';
  const shoe = (
    <span className="row-shoe">
      <ShoeIcon owner={tile.used ? 'Locked' : tile.owner} size={corner ? 88 : 76} flame={state === 'live' ? 'live' : state === 'ready' ? 'ready' : 'off'} />
    </span>
  );
  /* a finished Shoe's steps land here */
  const pill = (
    <p className={`row-line is-${state}`} data-count={state === 'live' || state === 'used' || undefined}>
      {state === 'locked' ? lock : state === 'live' && <i />}
      <span>
        {state === 'ready' ? (
          '2× steps'
        ) : state === 'locked' ? (
          'Locked'
        ) : state === 'live' ? (
          <>
            +<CountUp value={shoeSteps(tile)} fromZero /> so far
          </>
        ) : state === 'used' ? (
          `+${count(shoeSteps(tile))} steps`
        ) : (
          '0 steps'
        )}
      </span>
    </p>
  );
  const title = <p className="shoe-tile-title">{tile.title}</p>;
  return (
    <div className={`shoe-cell ${theirs ? 'side-opp' : 'side-you'}`} data-shoe={tile.owner === 'You' ? `mine-${tile.title.slice(-1)}` : undefined}>
      <div
        className={`shoe-tile is-styled is-row layout-${layout}${theirs ? ' is-theirs' : ''} tile-${kind}${tile.live && tile.owner === 'Opponent' ? ' tile-their-live' : ''}${tile.used ? ' is-used' : ''}${tile.action === 'Missed' ? ' is-missed' : ''}`}
      >
        <div className="row-top">
          {shoe}
          {corner ? (
            pill
          ) : (
            <div className="row-text">
              {title}
              {pill}
            </div>
          )}
        </div>
        {corner && title}
        {theirs ? (
          <p className="shoe-when">{state === 'live' ? left : state === 'used' ? usedAt : state === 'locked' ? 'After Shoe 1' : state === 'missed' ? 'Missed' : 'Not used yet'}</p>
        ) : (
          <div className="shoe-tile-slot">
            {state === 'ready' ? (
              <Button kind="Pill primary" label="Activate" onClick={onActivate} />
            ) : (
              <button type="button" className={`button button-pill-ghost shoe-state${state === 'live' ? ' is-live' : ''}`} disabled>
                {state === 'used' && check}
                {state === 'live' ? left : state === 'used' ? usedAt : state === 'locked' ? 'After Shoe 1' : 'Missed'}
              </button>
            )}
          </div>
        )}
        {tile.live && <ShoeEdge />}
      </div>
    </div>
  );
}

export type LimitStyle = 'both' | 'none' | 'tile';

type Limit = { style: LimitStyle; walked: number; used: number; live: boolean; capped: boolean };

const sideClassOf = (side: Side) => (side === 'You' ? 'side-you' : 'side-opp');

const count = (n: number) => n.toLocaleString('en-US');

const bonuses = [shoeBonus, secondShoeBonus];

export function LimitBar({ walked, used, live, capped, side }: Limit & { side: Side }) {
  const reduced = useReducedMotion();
  const transition = { duration: reduced ? 0 : countUp.duration, ease: countUp.ease };
  const state = (i: number) => (i < used ? 'used' : live && i === used ? 'live' : 'unused');
  const mine = capped ? `${count(stepCap)} steps, maxed` : `${count(walked)} / ${count(stepCap)} steps`;
  const spoken = `${mine}. ${[0, 1].map((i) => `Shoe ${i + 1} ${state(i) === 'used' ? `+${count(bonuses[i])}` : state(i) === 'live' ? 'live' : 'not used'}`).join(', ')}.`;
  return (
    <div className={`limit ${sideClassOf(side)}`} role="img" aria-label={spoken}>
      <div className="limit-seg is-mine">
        <div className="limit-col">
          <span className="limit-zone">
            <motion.span className="limit-fill is-you" initial={false} animate={{ width: `${Math.min(1, walked / stepCap) * 100}%` }} transition={transition} />
          </span>
          <span className="limit-value">{mine}</span>
        </div>
      </div>
      {[0, 1].map((i) => (
          <div key={i} className={`limit-seg is-${state(i)}`}>
            <span className="limit-plus">+</span>
            <div className="limit-col">
              <span className="limit-zone is-bonus">
                <motion.span className="limit-fill" initial={false} animate={{ width: state(i) === 'used' ? '100%' : '0%' }} transition={transition} />
              </span>
              <span className={`limit-value${state(i) === 'used' ? ' is-bonus' : ''}`}>Shoe {i + 1}</span>
            </div>
          </div>
        ))}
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
  theirLimit,
  layout,
}: {
  layout: CardLayout;
  limit?: Limit;
  theirLimit?: Limit;
  onHelp: (side: Side) => void;
  theirsLive: boolean;
  mine?: Tile[];
  shoeState: 'Ready' | 'Live';
  onActivate: () => void;
  theirs: Tile[];
}) {
  const [side, setSide] = useState<Side>('You');
  /* Saksham's tab carries their own bar or tile, in their colour */
  const shown = side === 'You' ? limit : theirLimit;
  const block = shown?.style === 'tile' ? shown : undefined;
  const tiles = side === 'You' ? (mine ?? yourTiles[shoeState]) : theirs;
  const bar = shown?.style === 'both' && <LimitBar {...shown} side={side} />;
  const cards = (
    <div className="shoe-tiles is-styled is-rows">
      {tiles.map((tile) => (
        <ShoeCard key={`${side}-${tile.title}-${layout}`} layout={layout} tile={tile} onActivate={onActivate} side={side} />
      ))}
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
      {block ? (
        <div className={`shoe-block is-tile ${sideClassOf(side)}`}>
          <WalkedTile {...block} />
          <div className="shoe-block-cards">
            {cards}
            <Seams tiles={tiles} />
          </div>
        </div>
      ) : (
        cards
      )}
      {bar}
      <div className="shoe-help">
        <Button kind="Text" label={<><span>How 2× Shoes work</span>&nbsp;›</>} onClick={() => onHelp(side)} />
      </div>
    </section>
  );
}
