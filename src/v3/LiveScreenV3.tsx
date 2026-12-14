import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { collapse, refresh as refreshMotion } from '../motion';
import { SyncContext } from '../components/animated';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { SwipeHint } from '../components/molecules';
import { ShoeSheet, ShoesCard, slots, type ShoeSheetState, type Slot } from '../components/shoe';
import { PointsOverview, type ChartStyle } from '../components/analytics';
import { CollapsedV3 } from './Collapsed';
import { MatchSummary, Prize } from './Content';
import { mySecondShoe, nextSnapshot, oppShoes, snapshots, type MyShoe, type OppShoe } from './data';
import { Hero } from './Hero';
import type { MiddleCircle } from './LeadCircle';
import type { LiveHighlight } from './LiveHighlight';
import type { BoosterLine } from './options';
import { InfoSheet, type InfoSheetKind } from './InfoSheets';
import { TakeoverV3 } from './TakeoverV3';
import { RewardSheet } from './Sheets';
import { BottomBarV3, TortyBubble, useTortyTip } from './Torty';

const HERO_HEIGHT = 470;
const COLLAPSED_HEIGHT = 118;

export function LiveScreenV3({
  oppShoe,
  emptyHours,
  circle,
  boosterLine,
  myShoe,
  highlight,
  whose,
  mark,
  heading,
}: {
  whose: ChartStyle['whose'];
  mark: ChartStyle['mark'];
  heading: ChartStyle['heading'];
  highlight: LiveHighlight;
  myShoe: MyShoe;
  oppShoe: OppShoe;
  emptyHours: ChartStyle['empty'];
  circle: MiddleCircle;
  boosterLine: BoosterLine;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);
  // Picking a state in the panel drops whatever was activated here.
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
  const [spins, setSpins] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const data = snapshots[step];
  const shoeOpen = sheet === 'open' || sheet === 'pick';
  const theirs = oppShoes[oppShoe];
  const oppLive = oppShoe === 'live';
  const tip = useTortyTip(sheet !== 'closed' || takingOver, theirs.tip);

  // Fake sync: spin and shimmer, then the new numbers arrive.
  const refresh = () => {
    if (syncing) return;
    if (reduced) {
      setStep(nextSnapshot);
      return;
    }
    setSpins((n) => n + 1);
    setSyncing(true);
  };
  useEffect(() => {
    if (!syncing) return;
    const timer = setTimeout(() => {
      setSyncing(false);
      setStep(nextSnapshot);
    }, refreshMotion.shimmer.duration * 1000);
    return () => clearTimeout(timer);
  }, [syncing]);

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

  // Which tab the use sheet shows, and where Cancel on the activation sheet returns to.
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
  const infoKind = sheet === 'steps' || sheet === 'points' || sheet === 'spread' || sheet === 'opp' || sheet === 'shoes' ? sheet : null;
  const close = () => setSheet('closed');
  const openPrize = () => setSheet('reward');
  const shoeState = boosted ? 'Live' : 'Ready';

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  else if (side === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <SyncContext.Provider value={{ syncing, synced: step > 0 }}>
        <div className="screen">
          <div className="scroller" ref={scroller}>
            <Hero youHot={boosted ? highlight : undefined} oppHot={oppLive ? highlight : undefined} circle={circle} onPrize={openPrize} data={data} onRefresh={refresh} spins={spins} onOpen={(side) => setSheet(side === 'You' ? 'points' : 'opp')} />
            <div className="v3-content">
              {boosterLine === 'hero' && <Prize onPrize={openPrize} />}
              <SwipeHint onClick={scrollToStats} />
              <MatchSummary data={data} onOpen={setSheet} onPrize={boosterLine === 'summary' ? openPrize : undefined} />
            </div>
            <div className="v3-analytics">
              <div
                className="peek"
                onClick={() => {
                  if ((scroller.current?.scrollTop ?? 0) < 40) scrollToStats();
                }}
              >
                <PointsOverview v3={{ empty: emptyHours, whose, mark, heading }} />
              </div>
              <ShoesCard shoeState={shoeState} mine={second ? mySecondShoe[boosted ? 'live' : 'ready'] : undefined} onActivate={() => openSlotPicker()} theirs={theirs.tiles} theirsLive={oppLive} onHelp={() => setSheet('shoes')} />
            </div>
          </div>

          <div className="v3-pinned">
            <StatusBar />
          </div>

          <motion.div
            className="collapsed-layer"
            style={{ opacity: progress, y: reduced ? 0 : y, pointerEvents: collapsed ? 'auto' : 'none' }}
            inert={!collapsed}
          >
            <CollapsedV3 oppLive={oppLive} data={data} shown={collapsed} onClick={scrollToTop} />
          </motion.div>

          {/* Outside the scroller, so it stays put while content moves under it. */}
          <div className="v3-nav-fade" aria-hidden />
          <BottomBarV3 shoesLeft={shoesLeft} shoeState={shoeState} onShoe={openShoe} waiting={tip.waiting} onTorty={tip.show} />
          <TortyBubble open={tip.open} tip={theirs.tip} />

          {sheet !== 'closed' && !infoKind && <div className="sheet-outside" onClick={close} />}
          <AnimatePresence>
            {shoeOpen && (
              <ShoeSheet
                key="shoe"
                state={sheetState}
                bare={sheet === 'pick'}
                second={second}
                shoesLeft={shoesLeft}
                theirs={theirs.tiles}
                onTab={setSide}
                onHelp={() => setSheet('shoes')}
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

          {takingOver && <TakeoverV3 time={slots[slot].time} onCovered={() => setActivated(true)} onDone={() => setTakingOver(false)} />}
        </div>
      </SyncContext.Provider>
    </ScrollRootContext.Provider>
  );
}
