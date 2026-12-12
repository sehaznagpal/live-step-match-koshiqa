import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { collapse, refresh as refreshMotion } from '../motion';
import { SyncContext } from '../components/animated';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { SwipeHint } from '../components/molecules';
import { ShoeSheet, ShoesCard, type ShoeSheetState } from '../components/shoe';
import { PointsOverview } from '../components/analytics';
import { Takeover } from '../screens/Takeover';
import { CollapsedV3 } from './Collapsed';
import { LeadAndPrize, MatchSummary } from './Content';
import { nextSnapshot, snapshots } from './data';
import { Hero } from './Hero';
import { InfoSheet, type InfoSheetKind } from './InfoSheets';
import { RewardSheet } from './Sheets';
import { BottomBarV3, TortyBubble, useTortyTip } from './Torty';

const HERO_HEIGHT = 470;
const COLLAPSED_HEIGHT = 118;

export function LiveScreenV3() {
  const scroller = useRef<HTMLDivElement>(null);
  const [boosted, setBoosted] = useState(false);
  const [takingOver, setTakingOver] = useState(false);
  const [sheet, setSheet] = useState<'closed' | 'open' | 'pick' | 'reward' | InfoSheetKind>('closed');
  const [tab, setTab] = useState<Side>('You');
  const [collapsed, setCollapsed] = useState(false);
  const [spins, setSpins] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const data = snapshots[step];
  const shoeOpen = sheet === 'open' || sheet === 'pick';
  const tip = useTortyTip(sheet !== 'closed' || takingOver);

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

  const openShoe = () => {
    setTab('You');
    setSheet('open');
  };
  const openSlotPicker = () => {
    setTab('You');
    setSheet('pick');
  };
  const infoKind = sheet === 'steps' || sheet === 'points' || sheet === 'spread' || sheet === 'opp' ? sheet : null;
  const close = () => setSheet('closed');
  const shoeState = boosted ? 'Live' : 'Ready';

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  if (tab === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <SyncContext.Provider value={{ syncing, synced: step > 0 }}>
        <div className="screen">
          <div className="scroller" ref={scroller}>
            <Hero data={data} onRefresh={refresh} spins={spins} onOpen={(side) => setSheet(side === 'You' ? 'points' : 'opp')} />
            <div className="v3-content">
              <LeadAndPrize data={data} onPrize={() => setSheet('reward')} />
              <MatchSummary data={data} onOpen={setSheet} />
              <SwipeHint onClick={scrollToStats} />
            </div>
            <div className="v3-analytics">
              <div
                className="peek"
                onClick={() => {
                  if ((scroller.current?.scrollTop ?? 0) < 40) scrollToStats();
                }}
              >
                <PointsOverview />
              </div>
              <ShoesCard shoeState={shoeState} onActivate={openSlotPicker} />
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
            <CollapsedV3 data={data} shown={collapsed} onClick={scrollToTop} />
          </motion.div>

          {/* Outside the scroller, so it stays put while content moves under it. */}
          <div className="v3-nav-fade" aria-hidden />
          <BottomBarV3 shoeState={shoeState} onShoe={openShoe} waiting={tip.waiting} onTorty={tip.show} />
          <TortyBubble open={tip.open} />

          {sheet !== 'closed' && !infoKind && <div className="sheet-outside" onClick={close} />}
          <AnimatePresence>
            {shoeOpen && (
              <ShoeSheet
                key="shoe"
                state={sheetState}
                shoesLeft={boosted ? 1 : 2}
                onClose={close}
                onTab={(side) => {
                  setTab(side);
                  setSheet('open');
                }}
                onUse={() => setSheet('pick')}
                onCancel={() => setSheet('open')}
                onActivate={() => {
                  setSheet('closed');
                  setTakingOver(true);
                }}
              />
            )}
            {infoKind && <InfoSheet key={infoKind} kind={infoKind} you={data.you} opp={data.opp} onClose={close} />}
            {sheet === 'reward' && <RewardSheet key="reward" onClose={close} />}
          </AnimatePresence>

          {takingOver && <Takeover onCovered={() => setBoosted(true)} onDone={() => setTakingOver(false)} />}
        </div>
      </SyncContext.Provider>
    </ScrollRootContext.Provider>
  );
}
