import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { bigJump as bigJumpMotion, collapse } from '../motion';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { SwipeHint } from '../components/molecules';
import { ShoeSheet, ShoesCard, slots, type ShoeSheetState, type Slot } from '../components/shoe';
import { PointsOverview, type EmptyHours } from '../components/analytics';
import { Collapsed } from './Collapsed';
import { MatchSummary } from './Content';
import { jumpPoints, mySecondShoe, oppShoes, snapshot, withBonus, type MyShoe, type OppShoe } from './data';
import { Hero } from './Hero';
import { celebrateFrom, JumpOverlay, type BigJumpStyle, type Jump } from './BigJump';
import type { LiveBadge, LiveHighlight } from './LiveHighlight';
import { ShoeAlert } from './Alert';
import { InfoSheet, type InfoSheetKind } from './InfoSheets';
import { Takeover } from './Takeover';
import { RewardSheet } from './Sheets';
import { BottomBar, TortyBubble, useTortyTip } from './Torty';

const HERO_HEIGHT = 470;
const COLLAPSED_HEIGHT = 118;

export function LiveScreen({
  oppShoe,
  emptyHours,
  bigJump,
  jump,
  myShoe,
  highlight,
  badge,
}: {
  highlight: LiveHighlight;
  badge: LiveBadge;
  myShoe: MyShoe;
  oppShoe: OppShoe;
  emptyHours: EmptyHours;
  bigJump: BigJumpStyle;

  jump: { side: Side; n: number } | null;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  const [picked, setPicked] = useState(myShoe);
  if (picked !== myShoe) {
    setPicked(myShoe);
    setActivated(false);
  }
  const boosted = activated || myShoe === 'live';
  const second = myShoe === 'used';
  const shoesLeft = (second ? 1 : 2) - (boosted ? 1 : 0);
  const [takingOver, setTakingOver] = useState(false);
  const [slot, setSlot] = useState<Slot>('Now');
  const [sheet, setSheet] = useState<'closed' | 'open' | 'pick' | 'reward' | InfoSheetKind>('closed');
  const [collapsed, setCollapsed] = useState(false);
  const reduced = useReducedMotion();

  const [bonus, setBonus] = useState({ You: 0, Opponent: 0 });
  const [jumps, setJumps] = useState<Partial<Record<Side, Jump>>>({});
  const [celebrate, setCelebrate] = useState<{ side: Side; n: number }>();
  const data = withBonus(snapshot, bonus);
  const shoeOpen = sheet === 'open' || sheet === 'pick';
  const theirs = oppShoes[oppShoe];
  const oppLive = oppShoe === 'live';
  const tip = useTortyTip(sheet !== 'closed' || takingOver, theirs.tip);

  const land = ({ side, n }: { side: Side; n: number }) => {
    const points = jumpPoints[side];
    setBonus((sum) => ({ ...sum, [side]: sum[side] + points }));
    setJumps((now) => ({ ...now, [side]: { points, n } }));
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
    const stats = el?.querySelector<HTMLElement>('.points-overview');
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
  const infoKind = sheet === 'steps' || sheet === 'points' || sheet === 'spread' || sheet === 'opp' ? sheet : null;
  const close = () => setSheet('closed');
  const openPrize = () => setSheet('reward');
  const shoeState = boosted ? 'Live' : 'Ready';

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  else if (side === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <div className="screen">
        <div className="scroller" ref={scroller}>
          <Hero badge={badge} youHot={boosted ? highlight : undefined} oppHot={oppLive ? highlight : undefined} jumps={jumps} onPrize={openPrize} data={data} onOpen={(side) => setSheet(side === 'You' ? 'points' : 'opp')} />
          <div className="content">
            <SwipeHint onClick={scrollToStats} />
            <MatchSummary data={data} onOpen={setSheet} />
          </div>
          <div className="analytics-block">
            <div
              className="peek"
              onClick={() => {
                if ((scroller.current?.scrollTop ?? 0) < 40) scrollToStats();
              }}
            >
              <PointsOverview emptyHours={emptyHours} />
            </div>
            <ShoesCard shoeState={shoeState} mine={second ? mySecondShoe[boosted ? 'live' : 'ready'] : undefined} onActivate={() => openSlotPicker()} theirs={theirs.tiles} theirsLive={oppLive} onHelp={() => setSheet('steps')} />
          </div>
        </div>

        <div className="pinned">
          <StatusBar />
        </div>

        <ShoeAlert shoe={oppShoe} onUse={openShoe} />

        <motion.div
          className="collapsed-layer"
          style={{ opacity: progress, y: reduced ? 0 : y, pointerEvents: collapsed ? 'auto' : 'none' }}
          inert={!collapsed}
        >
          <Collapsed youLive={boosted} oppLive={oppLive} data={data} shown={collapsed} onClick={scrollToTop} />
        </motion.div>

        <div className="nav-fade" aria-hidden />
        <BottomBar shoesLeft={shoesLeft} shoeState={shoeState} onShoe={openShoe} waiting={tip.waiting} onTorty={tip.show} />
        <TortyBubble open={tip.open} tip={theirs.tip} />

        {sheet !== 'closed' && !infoKind && <div className="sheet-outside" onClick={close} />}
        <AnimatePresence>
          {shoeOpen && (
            <ShoeSheet
              key="shoe"
              state={sheetState}
              second={second}
              shoesLeft={shoesLeft}
              theirs={theirs.tiles}
              onTab={setSide}
              onHelp={() => setSheet('steps')}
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
          {infoKind && <InfoSheet key={infoKind} kind={infoKind} you={data.you} opp={data.opp} onClose={close} />}
          {sheet === 'reward' && <RewardSheet key="reward" onClose={close} />}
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

        {takingOver && <Takeover time={slots[slot].time} onCovered={() => setActivated(true)} onDone={() => setTakingOver(false)} />}
      </div>
    </ScrollRootContext.Provider>
  );
}
