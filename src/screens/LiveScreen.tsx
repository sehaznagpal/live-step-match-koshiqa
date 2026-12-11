import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, useMotionValueEvent, useReducedMotion, useScroll, useTransform, motion } from 'framer-motion';
import { collapse, refresh as refreshMotion, tipDismiss } from '../motion';
import { SyncContext } from '../components/animated';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { Arena, ArenaCollapsed, type ArenaTone } from '../components/arena';
import { SwipeHint, TortyTip } from '../components/molecules';
import { BottomBar, ShoeSheet, ShoesCard, type ShoeSheetState } from '../components/shoe';
import { PointsOverview } from '../components/analytics';
import { Takeover } from './Takeover';

const COLLAPSED_HEIGHT = 118;

export function LiveScreen({ tone = 'Light' }: { tone?: ArenaTone }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [boosted, setBoosted] = useState(false);
  const [takingOver, setTakingOver] = useState(false);
  const [sheet, setSheet] = useState<'closed' | 'open' | 'pick'>('closed');
  const [tab, setTab] = useState<Side>('You');
  const [collapsed, setCollapsed] = useState(false);
  // Stays closed until Reset remounts the screen.
  const [tipShown, setTipShown] = useState(true);
  const [spins, setSpins] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const reduced = useReducedMotion();

  // Fake sync: spin and shimmer, then the opponent's new numbers arrive.
  const refresh = () => {
    if (syncing) return;
    if (reduced) {
      setSynced(true);
      return;
    }
    setSpins((n) => n + 1);
    setSyncing(true);
  };
  useEffect(() => {
    if (!syncing) return;
    const timer = setTimeout(() => {
      setSyncing(false);
      setSynced(true);
    }, refreshMotion.shimmer.duration * 1000);
    return () => clearTimeout(timer);
  }, [syncing]);

  // The collapse follows the scroll position: it completes as the arena leaves.
  const { scrollY } = useScroll({ container: scroller });
  const arenaHeight = boosted ? 533 : 507;
  const end = arenaHeight - COLLAPSED_HEIGHT;
  const progress = useTransform(scrollY, [end - collapse.range, end], [0, 1]);
  const y = useTransform(progress, [0, 1], [-collapse.slide, 0]);
  useMotionValueEvent(progress, 'change', (value) => setCollapsed(value > 0.5));

  const scrollToStats = () => {
    const el = scroller.current;
    const stats = el?.querySelector<HTMLElement>('.points-overview');
    // 132px leaves the first section just under the collapsed bar.
    if (el && stats) el.scrollTo({ top: stats.offsetTop - 132, behavior: 'smooth' });
  };
  const scrollToTop = () => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });

  useLayoutEffect(() => {
    if (takingOver) scroller.current?.scrollTo({ top: 0 });
  }, [takingOver]);

  const openSheet = () => {
    setTab('You');
    setSheet('open');
  };
  const closeSheet = () => setSheet('closed');
  const openSlotPicker = () => {
    setTab('You');
    setSheet('pick');
  };
  // One source for the bottom bar's Shoe button and the 2× Shoes card.
  const shoeState = boosted ? 'Live' : 'Ready';

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  if (tab === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <SyncContext.Provider value={{ syncing, synced }}>
      <div className="screen">
        <div className="scroller" ref={scroller}>
          <Arena tone={tone} state={boosted ? 'You boosted' : 'Leading'} onRefresh={refresh} spins={spins} />
          <div className="below-arena">
            <AnimatePresence initial={false}>
              {tipShown && (
                <motion.div
                  className="tip-slot"
                  exit={{
                    opacity: 0,
                    x: tipDismiss.slide,
                    height: 0,
                    // Takes the column gap with it, so nothing jumps at the end.
                    marginBottom: -16,
                    overflow: 'hidden',
                  }}
                  transition={tipDismiss}
                >
                  <TortyTip onClose={() => setTipShown(false)} />
                </motion.div>
              )}
            </AnimatePresence>
            <SwipeHint onClick={scrollToStats} />
            <div className="analytics">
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
        </div>

        <div className="pinned-status" data-tone={tone.toLowerCase()}>
          <div className="split" />
          <StatusBar />
        </div>

        <motion.div
          className="collapsed-layer"
          style={{ opacity: progress, y, pointerEvents: collapsed ? 'auto' : 'none' }}
          inert={!collapsed}
        >
          <ArenaCollapsed tone={tone} shown={collapsed} onClick={scrollToTop} />
        </motion.div>

        <BottomBar shoeState={shoeState} onShoe={openSheet} />

        {/* Catches taps outside the sheet. Transparent: no dark backdrop. */}
        {sheet !== 'closed' && <div className="sheet-outside" onClick={closeSheet} />}
        <AnimatePresence>
          {sheet !== 'closed' && (
            <ShoeSheet
              key="sheet"
              state={sheetState}
              shoesLeft={boosted ? 1 : 2}
              onClose={closeSheet}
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
        </AnimatePresence>

        {takingOver && (
          <Takeover
            onCovered={() => setBoosted(true)}
            onDone={() => setTakingOver(false)}
          />
        )}
      </div>
      </SyncContext.Provider>
    </ScrollRootContext.Provider>
  );
}
