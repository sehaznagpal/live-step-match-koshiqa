import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { flameReady, liveFire, sheet, toggle } from '../motion';
import { opponent } from '../data';
import { FadeUp, SyncContext } from './animated';
import { BigFlame, FireContext, FireGradient } from './fire';
import { CountBadge, IconButton, Pressable, ShoeIcon, type ShoeFlame, type ShoeOwner, type Side } from './atoms';
import { SegmentedToggle } from './analytics';
import { Button, Note } from './molecules';
import { HoldButton, ShoeEdge, ShoeVariantContext } from './variants';

export type ShoeButtonState = 'Ready' | 'Recommended' | 'Scheduled' | 'Live' | 'Used up';

const shoeButtons: Record<ShoeButtonState, { label: string; count?: number; ring?: number; glow?: boolean }> = {
  Ready: { label: '2 left', count: 2 },
  Recommended: { label: 'Use now', count: 2, glow: true },
  Scheduled: { label: 'In 12:04', count: 2, ring: 0.35 },
  Live: { label: 'LIVE 18:22', count: 1, ring: 0.6, glow: true },
  'Used up': { label: '0 left' },
};

// Same soft flame shape as the Figma "Flame glow", painted orange.
const FIRE =
  'M75 0C82.5 32.5 110 50 127.5 82.5C145 115 147.5 152.5 130 175C115 192.5 97.5 200 75 200C52.5 200 35 192.5 20 175C2.5 152.5 5 117.5 22.5 90C32.5 75 45 67.5 50 47.5C60 62.5 62.5 72.5 65 82.5C72.5 55 77.5 30 75 0Z';

/** Fire flickering behind the Shoe button. Only while a Shoe is live. */
function LiveFire() {
  const reduced = useReducedMotion();
  const layer = (key: 'outer' | 'inner') => {
    const { times, duration, ...keyframes } = liveFire[key];
    return {
      animate: reduced ? undefined : keyframes,
      transition: { duration, times, ease: liveFire.ease, repeat: Infinity },
      style: { originX: 0.5, originY: 1 },
    };
  };
  return (
    <motion.svg
      className="live-fire"
      viewBox="0 0 150 200"
      preserveAspectRatio="none"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={liveFire.fadeIn}
      aria-hidden
    >
      <motion.path d={FIRE} fill="var(--accent-flame)" fillOpacity={0.55} {...layer('outer')} />
      <g transform="translate(18 36) scale(0.76 0.82)">
        <motion.path d={FIRE} fill="#ff7a2f" fillOpacity={0.9} {...layer('inner')} />
      </g>
    </motion.svg>
  );
}

export function ShoeButton({
  state = 'Ready',
  onClick,
  left,
}: {
  layout?: 'Raised';
  state?: ShoeButtonState;
  onClick?: () => void;
  /** Overrides your Shoes left. */
  left?: number;
}) {
  const preset = shoeButtons[state];
  const { ring, glow } = preset;
  const label = left !== undefined && state === 'Ready' ? `${left} left` : preset.label;
  const count = left === 0 ? undefined : (left ?? preset.count);
  // v3 marks a live Shoe with its chosen style, in place of the glow and timer ring.
  const styled = useContext(ShoeVariantContext) !== null && state === 'Live';
  const fire = useContext(FireContext);
  const gradient = useId();
  return (
    <Pressable
      className={`shoe-button state-${state.toLowerCase().replace(' ', '-')}`}
      aria-label={`2× Shoe, ${label}`}
      onClick={onClick}
    >
      {state === 'Live' && (fire ? <BigFlame className="live-fire" /> : <LiveFire />)}
      <span className={`fab${glow && !styled ? ' glow' : ''}`}>
        {ring !== undefined && !styled && (
          <svg className="fab-ring" viewBox="0 0 76 76" width="76" height="76" aria-hidden>
            {fire && (
              <defs>
                <FireGradient id={gradient} />
              </defs>
            )}
            <circle cx="38" cy="38" r="36.1" pathLength={1} strokeDasharray={`${ring} 1`} style={fire ? { stroke: `url(#${gradient})` } : undefined} />
          </svg>
        )}
        <span className="fab-shoe">
          <ShoeIcon
            owner={state === 'Used up' ? 'Locked' : 'You'}
            size={58}
            flame={state === 'Live' ? 'live' : left === 0 ? 'off' : 'ready'}
          />
        </span>
        {styled && <ShoeEdge round />}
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

/** Which rows show a flame in v3: live ones, and unused unlocked ones now and then. */
const rowFlame: Record<ShoeRowState, ShoeFlame> = {
  Ready: 'ready',
  Scheduled: 'ready',
  Live: 'live',
  Locked: 'off',
  Used: 'off',
  Missed: 'off',
  'Opponent used': 'off',
  'Opponent idle': 'ready',
};

const rowStatus: Partial<Record<ShoeRowState, string>> = {
  Live: 'Live',
  Locked: 'Locked',
  Used: 'Used',
  Missed: 'Missed',
  'Opponent used': 'Used',
};

export function ShoeRow({
  state = 'Ready',
  body,
  title,
  onUse,
  owner,
  flame,
}: {
  owner?: ShoeOwner;
  flame?: ShoeFlame;
  state?: ShoeRowState;
  title?: string;
  /** Overrides the second line. */
  body?: string;
  onUse?: () => void;
}) {
  const row = shoeRows[state];
  // v3 puts a row's status where its button would be.
  const v3 = useContext(ShoeVariantContext) !== null;
  const status = v3 ? rowStatus[state] : undefined;
  return (
    <div className={`shoe-row state-${state.toLowerCase().replace(' ', '-')}${owner === 'Opponent' ? ' is-theirs' : ''}`}>
      <ShoeIcon owner={owner ?? row.owner} size={48} flame={flame ?? rowFlame[state]} />
      <div className="shoe-row-text">
        <p className="shoe-row-title">
          {title ?? row.title}
          {row.tag && !(status && state === 'Live') && <span className="tag">{row.tag}</span>}
        </p>
        <p className="shoe-row-body">{body ?? row.body}</p>
        {state === 'Live' && (
          <span className="shoe-row-progress">
            <span />
          </span>
        )}
      </div>
      {status && <span className="shoe-status">{status}</span>}
      {state === 'Ready' && <Button kind="Pill primary" label="Use" onClick={onUse} />}
      {state === 'Scheduled' && <Button kind="Pill ghost" label="Change" />}
      {state === 'Live' && <ShoeEdge />}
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

export function SheetHeader({ onClose, flame, sub, title = '2× Shoe', origin = false }: { onClose?: () => void; flame?: ShoeFlame; sub?: ReactNode; title?: string; origin?: boolean }) {
  return (
    <div className="sheet-header">
      <span className="sheet-art" data-shoe-origin={origin || undefined}>
        <ShoeIcon size={60} flame={flame} />
      </span>
      <div className="sheet-title">
        <h2>{title}</h2>
        {sub !== null && <p>{sub ?? 'Doubles your steps for one 30-min slot.'}</p>}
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

export const slots: Record<Slot, { time: string; body: string }> = {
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
  shoesLeft = youLeft[state],
  onClose,
  onTab,
  onUse,
  onCancel,
  onActivate,
  bare = false,
  second = false,
  onHelp,
  theirs,
}: {
  /** Opens the explainer. */
  onHelp?: () => void;
  /** v3: Saksham's Shoes as they stand. */
  theirs?: Tile[];
  /** Shoe 1 is used, so this is about Shoe 2. */
  second?: boolean;
  state: ShoeSheetState;
  /** No You / opponent tabs and no help link. */
  bare?: boolean;
  /** Your Shoes left, shown on the tab. */
  shoesLeft?: number;
  onClose?: () => void;
  onTab?: (side: Side) => void;
  onUse?: () => void;
  onCancel?: () => void;
  onActivate?: (slot: Slot) => void;
}) {
  const [chosen, setSlot] = useState<Slot | null>(null);
  const { synced } = useContext(SyncContext);
  const variants = useContext(ShoeVariantContext);
  // v3 keeps two sheets apart: one to see your Shoes, one to activate.
  const activation = variants !== null && state === 'You · Pick slot';
  const use = variants !== null && !bare;
  // Stage centres the Shoe and waits for a slot; the other layouts start on Now.
  const stage = activation && variants.layout === 'stage';
  const slot = chosen ?? (stage ? null : 'Now');
  const [from, to] = slot ? slots[slot].time.split(' – ') : [];
  const activate = () => slot && onActivate?.(slot);
  // Holding to ignite grows the header's flame; full, it flares and then activates.
  const [ignition, setIgnition] = useState<'ready' | 'igniting' | 'flare'>('ready');
  const flare = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(flare.current), []);
  const ignite = () => {
    setIgnition('flare');
    flare.current = setTimeout(activate, flameReady.flare.duration * 1000);
  };
  const note =
    state === 'Opponent' && synced
      ? notes[state].replace('2h ago', opponent.after.syncLabel.replace('synced ', ''))
      : second && state === 'You · Pick slot'
        ? "Once activated, a Shoe can't be paused."
        : notes[state];

  return (
    <motion.div
      className={`shoe-sheet${activation ? ' is-activation' : ''}${use ? ' is-use' : ''}${stage ? ' is-stage' : ''}`}
      role="dialog"
      aria-label={activation ? 'Activate 2× Shoe' : '2× Shoe'}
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
      <Item order={0}>
        {stage ? (
          <div className="stage-head">
            <IconButton
              icon="Back"
              onClick={() => {
                setSlot(null);
                onCancel?.();
              }}
            />
            {/* The activation animation can lift the Shoe from here. */}
            <span className="stage-shoe" data-shoe-origin>
              <ShoeIcon size={112} flame={ignition} />
            </span>
            <h2>Activate 2× Shoe</h2>
            <p>
              Using <b>{second ? 2 : 1}</b> of your <b>2</b> Shoes
            </p>
          </div>
        ) : (
          <SheetHeader
            onClose={onClose}
            title={activation ? 'Activate 2× Shoe' : undefined}
            origin={activation}
            sub={
              activation ? (
                <>
                  Using <b>{second ? 2 : 1}</b> of your <b>2</b> Shoes
                </>
              ) : variants ? null : undefined
            }
            flame={state === 'You · Live' ? 'live' : state === 'You · Capped' ? 'off' : state === 'You · Pick slot' ? ignition : 'ready'} />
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
      {!bare && (
        <Item order={1}>
          <Tabs
            active={state === 'Opponent' ? 'Opponent' : 'You'}
            youCount={`${shoesLeft} left`}
            oppCount={theirs ? `${2 - theirs.filter((tile) => tile.used || tile.live).length} left` : '1 left'}
            onChange={onTab}
          />
        </Item>
      )}

      {/* The use sheet leads with its tip; each row has its own button. */}
      {use && state === 'You · Ready' && (
        <Item order={2}>
          <Note text={note} />
        </Item>
      )}
      {state === 'You · Ready' && (
        <>
          <Item order={2}>{second ? <ShoeRow state="Used" /> : <ShoeRow state="Ready" onUse={onUse} />}</Item>
          <Item order={3}>
            {second ? <ShoeRow state="Ready" title="Shoe 2" onUse={onUse} /> : <ShoeRow state="Locked" />}
          </Item>
        </>
      )}
      {state === 'You · Pick slot' && (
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
      {state === 'You · Scheduled' && (
        <>
          <Item order={2}>
            <ShoeRow state="Scheduled" />
          </Item>
          <Item order={3}>
            <ShoeRow state="Locked" />
          </Item>
        </>
      )}
      {state === 'You · Live' && (
        <>
          <Item order={2}>{second ? <ShoeRow state="Used" /> : <ShoeRow state="Live" />}</Item>
          <Item order={3}>
            {second ? <ShoeRow state="Live" title="Shoe 2" /> : <ShoeRow state="Locked" body="Unlocks at 7:30 PM" />}
          </Item>
        </>
      )}
      {state === 'Opponent' &&
        theirs?.map((tile, i) => (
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
      {state === 'Opponent' && !theirs && (
        <>
          <Item order={2}>
            <ShoeRow state="Opponent used" />
          </Item>
          <Item order={3}>
            <ShoeRow state="Opponent idle" />
          </Item>
        </>
      )}
      {state === 'You · Capped' && (
        <>
          <Item order={2}>
            <ShoeRow state="Used" />
          </Item>
          <Item order={3}>
            <ShoeRow state="Missed" />
          </Item>
        </>
      )}

      {!activation && !(use && state === 'You · Ready') && (
        <Item order={4}>
          <Note text={note} />
        </Item>
      )}
      {state === 'You · Pick slot' && (
        <>
          <Item order={5}>
            <AnimatePresence initial={false}>
              {stage && slot && (
                <motion.div
                  className="stage-line"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <p>
                    Your steps count double from <b>{from}</b> to <b>{to}</b>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            {variants?.button === 'ignite' ? (
              <HoldButton
                label="Hold to ignite"
                ignite
                disabled={!slot}
                onHold={(holding) => setIgnition(holding ? 'igniting' : 'ready')}
                onDone={ignite}
              />
            ) : variants?.button === 'hold' ? (
              <HoldButton label="Hold to activate" disabled={!slot} onDone={activate} />
            ) : (
              <Button label={slot ? `Activate for ${slots[slot].time}` : 'Activate'} disabled={!slot} onClick={activate} />
            )}
          </Item>
          <Item order={6}>
            <Button
              kind="Text"
              label="Cancel"
              onClick={() => {
                setSlot(null);
                onCancel?.();
              }}
            />
          </Item>
        </>
      )}
      {!bare && (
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
  owner: ShoeOwner;
  live?: boolean;
  used?: boolean;
  action?: 'Activate' | 'Locked';
};

const locked: Tile = { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', owner: 'Locked', action: 'Locked' };

// Your tiles for each state of the bottom bar's Shoe button.
const yourTiles: Record<'Ready' | 'Live' | 'Used up', Tile[]> = {
  Ready: [
    { title: 'Shoe 1', body: 'Doubles every step you take for 30 minutes.', owner: 'You', action: 'Activate' },
    locked,
  ],
  Live: [{ title: 'Shoe 1', body: 'LIVE · 18m left', owner: 'You', live: true }, locked],
  'Used up': [
    { title: 'Shoe 1', body: shoeRows.Used.body, owner: 'Locked' },
    { title: 'Shoe 2', body: shoeRows.Missed.body, owner: 'Locked' },
  ],
};

const theirTiles: Tile[] = [
  { title: 'Shoe 1', body: shoeRows['Opponent used'].body, owner: 'Opponent', used: true },
  { title: 'Shoe 2', body: shoeRows['Opponent idle'].body, owner: 'Opponent' },
];

function ShoeTile({ tile, onActivate }: { tile: Tile; onActivate?: () => void }) {
  const kind = tile.live ? 'live' : tile.owner.toLowerCase();
  return (
    <div className={`shoe-tile tile-${kind}${tile.live && tile.owner === 'Opponent' ? ' tile-their-live' : ''}`}>
      <ShoeIcon owner={tile.owner} size={56} flame={tile.live ? 'live' : tile.used ? 'off' : 'ready'} />
      <p className="shoe-tile-title">{tile.title}</p>
      <p className="shoe-tile-body">{tile.body}</p>
      {tile.live && (
        <span className="shoe-tile-progress">
          <span />
        </span>
      )}
      {tile.action === 'Activate' && <Button kind="Pill primary" label="Activate" onClick={onActivate} />}
      {tile.action === 'Locked' && <Button kind="Pill ghost" label="Locked" disabled />}
      {tile.live && <ShoeEdge />}
    </div>
  );
}

/** "2× Shoes" section: both Shoes for you, or Saksham's, read-only. */
export function ShoesCard({
  shoeState = 'Ready',
  onActivate,
  theirs = theirTiles,
  mine,
  theirsLive = false,
  onHelp,
}: {
  /** Adds the "How 2× Shoes work" link under the Shoes. */
  onHelp?: () => void;
  /** Marks Saksham's tab with a fire dot. */
  theirsLive?: boolean;
  /** Overrides your two Shoes. */
  mine?: Tile[];
  shoeState?: 'Ready' | 'Live' | 'Used up';
  onActivate?: () => void;
  /** Saksham's two Shoes. */
  theirs?: Tile[];
}) {
  const [side, setSide] = useState<Side>('You');
  const tiles = side === 'You' ? (mine ?? yourTiles[shoeState]) : theirs;
  return (
    <section className="shoes-card">
      <div className="shoes-header">
        <h3>2× Shoes</h3>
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
      <div className="shoe-tiles">
        {tiles.map((tile) => (
          <ShoeTile key={`${side}-${tile.title}`} tile={tile} onActivate={onActivate} />
        ))}
      </div>
      {onHelp && (
        <div className="shoe-help">
          <Button kind="Text" label="How 2× Shoes work" onClick={onHelp} />
        </div>
      )}
    </section>
  );
}
