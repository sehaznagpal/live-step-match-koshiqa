import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { bigJump as bigJumpMotion, collapse } from '../motion';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { SwipeHint } from '../components/molecules';
import { ShoeSheet, ShoesCard, slots, type LimitStyle, type ShoeSheetState, type Slot, type CardLayout } from '../components/shoe';
import { PointsOverview, type EmptyHours } from '../components/analytics';
import { Collapsed } from './Collapsed';
import { MatchSummary, type ShoeSteps, type SummaryStyle } from './Content';
import { jumpPoints, oppSecondShoeBonus, oppShoeBonus, missed, myBothUsed, mySecondShoe, oppShoes, secondShoeBonus, shoeBonus, snapshot, stepCap, withBonus, scored, split, liveBonus, oppLiveBonus, myLive, type MyShoe, type OppShoe } from './data';
import { activation } from '../panel/options';
import { Hero } from './Hero';
import { celebrateFrom, JumpOverlay, type BigJumpStyle, type Jump } from './BigJump';
import type { LiveBadge, LiveHighlight } from './LiveHighlight';
import { ShoeAlert, type Reminder } from './Alert';
import { ShoeFinish } from './ShoeFinish';
import { InfoSheet, type InfoSheetKind } from './InfoSheets';
import { NewSheet } from './NewSheets';
import { Takeover } from './Takeover';
import { RewardSheet } from './Sheets';
import { CapReached } from './CapReached';
import { BottomBar, TortyBubble, useTortyTip } from './Torty';
import { Arena } from '../chat/Arena';
import { Dock } from '../chat/Dock';
import { Flights } from '../chat/Flights';
import { History } from '../chat/History';
import { useChat, type ChatAction, type Style } from '../chat/useChat';
import { deckFor, headline, moodOf, type MatchMood } from '../chat/data';

const HERO_HEIGHT = 470;
const COLLAPSED_HEIGHT = 118;

export type ChatProps = {
  style: Style;
  mood: MatchMood | 'auto';
  appOpen: boolean;
  muted: boolean;
  action: ChatAction;
  demo: boolean;
  onMute: () => void;
  onOpened: () => void;
};

export function LiveScreen({
  chatting,
  oppShoe,
  emptyHours,
  bigJump,
  jump,
  preview,
  myShoe,
  finish,
  highlight,
  badge,
  summary,
  reminder,
  limit,
  cardLayout,
  capped,
  maxed,
  shoeSteps,
  sheetStyle,
}: {
  chatting: ChatProps;
  sheetStyle: 'new' | 'current';
  capped: boolean;
  maxed: number;
  shoeSteps: ShoeSteps;
  cardLayout: CardLayout;
  summary: SummaryStyle;
  reminder: Reminder;
  limit: LimitStyle;
  highlight: LiveHighlight;
  badge: LiveBadge;
  myShoe: MyShoe;
  finish: number;
  oppShoe: OppShoe;
  emptyHours: EmptyHours;
  bigJump: BigJumpStyle;

  jump: { side: Side; n: number } | null;
  preview: { id: string; n: number } | null;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  const [picked, setPicked] = useState(myShoe);
  const [toast, setToast] = useState(false);
  if (picked !== myShoe) {
    setPicked(myShoe);
    setActivated(false);
  }
  /* the "Shoe finished" moment: until it lands, the screen still shows the Shoe running */
  const [seen, setSeen] = useState(finish);
  const [ending, setEnding] = useState<{ n: number; landed: boolean }>();
  if (seen !== finish) {
    setSeen(finish);
    setEnding({ n: finish, landed: false });
  }
  const finished = myShoe === 'used' || myShoe === 'both';
  if (ending && !finished) setEnding(undefined);
  const playing = !!ending && finished;
  const running = playing && !ending.landed;
  const used = finished ? (myShoe === 'both' ? 2 : 1) - (running ? 1 : 0) : 0;
  const boosted = activated || running || myShoe === 'live';
  const second = used > 0;
  const spent = used === 2;
  const shoesLeft = capped ? 0 : Math.max(0, 2 - used - (boosted ? 1 : 0));

  const [seenMax, setSeenMax] = useState(maxed);
  const [popup, setPopup] = useState(false);
  if (seenMax !== maxed) {
    setSeenMax(maxed);
    setPopup(true);
  }
  if (popup && !capped) setPopup(false);
  const [takingOver, setTakingOver] = useState(false);
  const [slot, setSlot] = useState<Slot>('Now');
  const [sheet, setSheet] = useState<'closed' | 'open' | 'pick' | 'reward' | 'chat' | 'history' | InfoSheetKind>('closed');
  const [collapsed, setCollapsed] = useState(false);
  const reduced = useReducedMotion();

  const [bonus, setBonus] = useState({ You: 0, Opponent: 0 });
  const [jumps, setJumps] = useState<Partial<Record<Side, Jump>>>({});
  const [celebrate, setCelebrate] = useState<{ side: Side; n: number }>();
  const data = withBonus(snapshot, bonus);
  const myBonus = (used > 0 ? shoeBonus : 0) + (spent ? secondShoeBonus : 0);
  /* steps a 2× Shoe added, counting one that is still running */
  const myBoost = myBonus + (boosted ? liveBonus : 0);
  const oppBoost = oppShoe === 'live' ? oppLiveBonus : oppShoe === 'used' ? oppShoeBonus : oppShoe === 'both' ? oppShoeBonus + oppSecondShoeBonus : 0;
  const walked = capped ? stepCap : data.you.steps - myBoost;
  const board = { you: scored({ ...data.you, steps: walked + myBoost }, myBoost), opp: scored(data.opp, oppBoost) };
  const shoeOpen = sheet === 'open' || sheet === 'pick';
  const theirs = oppShoes[oppShoe];
  const oppLive = oppShoe === 'live';
  const tip = useTortyTip(sheet !== 'closed' || takingOver || popup, theirs.tip);

  const [first, secondTile] = second ? mySecondShoe[boosted ? 'live' : 'ready'] : [];
  let mine = spent ? myBothUsed : second ? [first, secondTile] : undefined;
  if (capped && !spent) {
    const one = second ? first : boosted ? { title: 'Shoe 1', body: 'LIVE · 18m left', card: myLive, owner: 'You' as const, live: true } : missed('Shoe 1');
    mine = [one, second && boosted ? secondTile : missed('Shoe 2')];
  }

  const [synced, setSynced] = useState(0);
  const chatOpen = sheet === 'chat' || sheet === 'history';
  const chat = useChat({
    muted: chatting.muted,
    open: chatOpen,
    appOpen: chatting.appOpen,
    action: chatting.action,
    demo: chatting.demo,
    synced,
    onOpened: chatting.onOpened,
  });
  const gap = board.you.points - board.opp.points;
  const mood = chatting.mood !== 'auto' ? chatting.mood : moodOf({ gap, steps: board.you.steps, myShoe: boosted, oppShoe: oppLive });
  const line = headline(mood, gap);
  const deck = deckFor(mood, !chatting.appOpen);
  const openChat = () => {
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setSheet('chat');
  };
  const wasChatting = useRef(false);
  useEffect(() => {
    if (wasChatting.current && sheet === 'closed') document.querySelector<HTMLElement>('.chat-button')?.focus({ preventScroll: true });
    wasChatting.current = chatOpen;
  }, [sheet]);

  useEffect(() => {
    if (finish || maxed) setSheet('closed');
  }, [finish, maxed]);

  const land = ({ side, n }: { side: Side; n: number }) => {
    const points = jumpPoints[side];
    setBonus((sum) => ({ ...sum, [side]: sum[side] + points }));
    setJumps((now) => ({ ...now, [side]: { points, n } }));
    if (side === 'Opponent') setSynced((v) => v + 1);
  };
  const handled = useRef(0);
  useEffect(() => {
    if (!jump || jump.n === handled.current) return;
    handled.current = jump.n;
    setSheet('closed');
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
    if (bigJump === 'overlay' && jumpPoints[jump.side] >= celebrateFrom) setCelebrate(jump);
    else land(jump);
  }, [jump]);

  useEffect(() => {
    if (!jumps.You && !jumps.Opponent) return;
    const timer = setTimeout(() => setJumps({}), bigJumpMotion.settle * 1000);
    return () => clearTimeout(timer);
  }, [jumps]);

  const { scrollY } = useScroll({ container: scroller });
  const end = HERO_HEIGHT - COLLAPSED_HEIGHT;
  const progress = useTransform(scrollY, [end - collapse.range, end], [0, 1]);
  const y = useTransform(progress, [0, 1], [-collapse.slide, 0]);
  useMotionValueEvent(progress, 'change', (value) => setCollapsed(value > 0.5));

  const scrollToStats = () => {
    const el = scroller.current;
    const stats = el?.querySelector<HTMLElement>('.shoes-card');
    if (el && stats) el.scrollTo({ top: stats.offsetTop - 132, behavior: 'smooth' });
  };
  const scrollToTop = () => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });

  useLayoutEffect(() => {
    if (takingOver) scroller.current?.scrollTo({ top: 0 });
  }, [takingOver]);

  const [side, setSide] = useState<Side>('You');
  const [pickedFromSheet, setPickedFromSheet] = useState(false);
  const openShoe = () => {
    setSide('You');
    setSheet('open');
  };
  const openSlotPicker = (fromSheet = false) => {
    setPickedFromSheet(fromSheet);
    setSheet('pick');
  };
  const infoKind = sheet !== 'closed' && sheet !== 'open' && sheet !== 'pick' && sheet !== 'reward' && sheet !== 'chat' && sheet !== 'history' ? sheet : null;
  /* the old sheets have no Saksham or 2× Shoe pages of their own */
  const open = (kind: InfoSheetKind) =>
    setSheet(sheetStyle !== 'current' ? kind : kind === 'oppSteps' || kind === 'oppSpread' ? 'opp' : kind === 'shoe' || kind === 'oppShoe' ? 'steps' : kind);
  const close = () => setSheet('closed');

  /* a panel option was picked: put what it changes in front of the viewer */
  const shown = useRef(0);
  useEffect(() => {
    if (!preview || preview.n === shown.current) return;
    shown.current = preview.n;
    const { id } = preview;
    if (activation.includes(id)) {
      setActivated(false);
      setTakingOver(false);
      openSlotPicker();
      return;
    }
    if (id === 'sheets') return open('points');
    if (id === 'chat-mood') return openChat();
    if (id.startsWith('chat-')) return;
    close();
    const el = scroller.current;
    if (!el) return;
    if (['live-hero', 'live-badge', 'summary', 'shoe-steps'].includes(id)) el.scrollTo({ top: 0, behavior: 'smooth' });
    const section = ['limit', 'card-layout', 'ready-shoe'].includes(id) ? '.shoes-card' : id === 'empty-hours' ? '.points-overview' : null;
    const target = section && el.querySelector<HTMLElement>(section);
    if (target) el.scrollTo({ top: target.offsetTop - 132, behavior: 'smooth' });
  }, [preview]);
  const openPrize = () => setSheet('reward');
  const shoeState = boosted ? 'Live' : 'Ready';

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  else if (side === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <div className="screen" ref={screen} data-muted={chatting.muted || undefined}>
        <div className="scroller" ref={scroller}>
          <Arena chat={chat} style={chatting.style} screen={screen} scroller={scroller} points={`${board.you.points}-${board.opp.points}`} onHistory={() => setSheet('history')} />
          <Hero badge={badge} youHot={boosted ? highlight : undefined} oppHot={oppLive ? highlight : undefined} jumps={jumps} onPrize={openPrize} data={board} onOpen={(side) => open(side === 'You' ? 'points' : 'opp')} />
          <div className="content">
            <SwipeHint onClick={scrollToStats} />
            <MatchSummary
              data={board}
              shoeSteps={shoeSteps}
              shoes={{
                you: boosted || second ? { live: boosted, count: used, bonus: myBonus } : undefined,
                opp:
                  oppShoe === 'unused'
                    ? undefined
                    : { live: oppLive, count: oppShoe === 'both' ? 2 : 1, bonus: oppBoost },
              }}
              onOpen={open}
              variant={summary}
            />
          </div>
          <div className="analytics-block">
            <div
              className="peek"
              onClick={(event) => {
                if ((event.target as Element).closest('button')) return;
                if ((scroller.current?.scrollTop ?? 0) < 40) scrollToStats();
              }}
            >
              <ShoesCard layout={cardLayout} theirLimit={{ style: limit, walked: Math.min(stepCap, data.opp.steps - oppBoost), used: oppShoe === 'both' ? 2 : oppShoe === 'used' ? 1 : 0, live: oppLive, capped: false }} limit={{ style: limit, walked, used, live: boosted, capped }} shoeState={shoeState} mine={mine} onActivate={() => openSlotPicker()} theirs={theirs.tiles} theirsLive={oppLive} onHelp={(who) => open(who === 'You' ? 'shoe' : 'oppShoe')} />
            </div>
            <PointsOverview emptyHours={emptyHours} />
          </div>
        </div>

        <div className="pinned">
          <StatusBar />
        </div>

        <ShoeAlert
          shoe={oppShoe}
          reminder={boosted || capped || spent ? 'off' : reminder}
          hidden={playing || popup}
          onShown={setToast}
          onUse={openShoe}
        />

        <motion.div
          className="collapsed-layer"
          style={{ opacity: progress, y: reduced ? 0 : y, pointerEvents: collapsed ? 'auto' : 'none' }}
          inert={!collapsed}
        >
          <Collapsed youLive={boosted} oppLive={oppLive} data={board} shown={collapsed} onClick={scrollToTop} />
        </motion.div>

        <div className="nav-fade" aria-hidden />
        <BottomBar docked={sheet === 'chat'} unread={chat.unread} onChat={openChat} shoesLeft={shoesLeft} shoeState={shoeState} onShoe={openShoe} waiting={tip.waiting} onTorty={tip.show} />
        <TortyBubble open={tip.open && !toast && !playing && !popup} tip={theirs.tip} />

        {sheet !== 'closed' && !infoKind && !chatOpen && <div className="sheet-outside" onClick={close} />}
        <AnimatePresence>
          {shoeOpen && (
            <ShoeSheet
              key="shoe"
              state={sheetState}
              second={second}
              spent={spent}
              capped={capped}
              shoesLeft={shoesLeft}
              theirs={theirs.tiles}
              onTab={setSide}
              onHelp={() => open(side === 'You' ? 'shoe' : 'oppShoe')}
              onClose={close}
              onUse={() => openSlotPicker(true)}
              onCancel={() => setSheet(pickedFromSheet ? 'open' : 'closed')}
              onActivate={(picked) => {
                setSlot(picked);
                setSheet('closed');
                setTakingOver(true);
              }}
            />
          )}
          {infoKind &&
            (sheetStyle === 'current' ? (
              <InfoSheet key={infoKind} kind={infoKind} youBonus={myBonus} you={board.you} opp={board.opp} onClose={close} />
            ) : (
              <NewSheet
                key={infoKind}
                kind={infoKind}
                you={split({ ...data.you, steps: walked + myBoost }, myBoost)}
                opp={split(data.opp, oppBoost)}
                spread={{ you: data.you.spread, opp: data.opp.spread }}
                shoes={{
                  you: [0, 1].map((i) => (i < used ? [shoeBonus, secondShoeBonus][i] : i === used && boosted ? liveBonus : 0)),
                  opp: oppShoe === 'live' ? [oppLiveBonus, 0] : [oppShoe === 'unused' ? 0 : oppShoeBonus, oppShoe === 'both' ? oppSecondShoeBonus : 0],
                }}
                live={{ you: boosted ? used : -1, opp: oppLive ? 0 : -1 }}
                onClose={close}
              />
            ))}
          {sheet === 'reward' && <RewardSheet key="reward" plain={sheetStyle !== 'current'} onClose={close} />}
        </AnimatePresence>

        <AnimatePresence>
          {celebrate && (
            <JumpOverlay
              key={celebrate.n}
              side={celebrate.side}
              points={jumpPoints[celebrate.side]}
              onDone={() => {
                setCelebrate(undefined);
                land(celebrate);
              }}
            />
          )}
        </AnimatePresence>

        {playing && (
          <ShoeFinish
            key={ending.n}
            shoe={myShoe === 'both' ? 2 : 1}
            bonus={myShoe === 'both' ? secondShoeBonus : shoeBonus}
            onLand={() => setEnding((now) => now && { ...now, landed: true })}
            onDone={() => setEnding(undefined)}
          />
        )}

        <AnimatePresence>{sheet === 'chat' && <Dock key="dock" chat={chat} line={line} deck={deck} onHistory={() => setSheet('history')} onClose={close} />}</AnimatePresence>
        <AnimatePresence>
          {sheet === 'history' && <History key="history" chat={chat} style={chatting.style} line={line} deck={deck} onMute={chatting.onMute} onClose={close} />}
        </AnimatePresence>
        <Flights chat={chat} style={chatting.style} screen={screen} collapsed={collapsed} blocked={(sheet !== 'closed' && sheet !== 'chat') || takingOver || popup || playing || !!celebrate} />

        <AnimatePresence>{popup && <CapReached onClose={() => setPopup(false)} />}</AnimatePresence>

        {takingOver && <Takeover time={slots[slot].time} onCovered={() => setActivated(true)} onDone={() => setTakingOver(false)} />}
      </div>
    </ScrollRootContext.Provider>
  );
}
