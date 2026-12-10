import { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, useMotionValueEvent, useScroll, useTransform, motion } from 'framer-motion';
import { collapse } from '../motion';
import { ScrollRootContext, StatusBar, type Side } from '../components/atoms';
import { Arena, ArenaCollapsed } from '../components/arena';
import { SwipeHint, TortyTip } from '../components/molecules';
import { BottomBar, ShoeSheet, type ShoeSheetState } from '../components/shoe';
import { PointsOverview, ScoreBreakdown } from '../components/analytics';
import { Takeover } from './Takeover';

const COLLAPSED_HEIGHT = 118;

export function LiveScreen() {
  const scroller = useRef<HTMLDivElement>(null);
  const [boosted, setBoosted] = useState(false);
  const [takingOver, setTakingOver] = useState(false);
  const [sheet, setSheet] = useState<'closed' | 'open' | 'pick'>('closed');
  const [tab, setTab] = useState<Side>('You');
  const [collapsed, setCollapsed] = useState(false);

  // The collapse follows the scroll position: it completes as the arena leaves.
  const { scrollY } = useScroll({ container: scroller });
  const arenaHeight = boosted ? 533 : 507;
  const end = arenaHeight - COLLAPSED_HEIGHT;
  const progress = useTransform(scrollY, [end - collapse.range, end], [0, 1]);
  const y = useTransform(progress, [0, 1], [-collapse.slide, 0]);
  useMotionValueEvent(progress, 'change', (value) => setCollapsed(value > 0.5));

  const scrollToStats = () => {
    const el = scroller.current;
    const stats = el?.querySelector<HTMLElement>('.score-breakdown');
    // 132px is where Score breakdown sits under the collapsed bar in Figma.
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

  let sheetState: ShoeSheetState = boosted ? 'You · Live' : 'You · Ready';
  if (sheet === 'pick') sheetState = 'You · Pick slot';
  if (tab === 'Opponent') sheetState = 'Opponent';

  return (
    <ScrollRootContext.Provider value={scroller}>
      <div className="screen">
        <div className="scroller" ref={scroller}>
          <Arena state={boosted ? 'You boosted' : 'Leading'} />
          <div className="below-arena">
            <TortyTip />
            <SwipeHint onClick={scrollToStats} />
            <div className="analytics">
              <div
                className="peek"
                onClick={() => {
                  if ((scroller.current?.scrollTop ?? 0) < 40) scrollToStats();
                }}
              >
                <ScoreBreakdown />
              </div>
              <PointsOverview />
            </div>
          </div>
        </div>

        <div className="pinned-status">
          <div className="split" />
          <StatusBar />
        </div>

        <motion.div
          className="collapsed-layer"
          style={{ opacity: progress, y, pointerEvents: collapsed ? 'auto' : 'none' }}
          inert={!collapsed}
        >
          <ArenaCollapsed shown={collapsed} onClick={scrollToTop} />
        </motion.div>

        <BottomBar shoeState={boosted ? 'Live' : 'Ready'} onShoe={openSheet} />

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
    </ScrollRootContext.Provider>
  );
}
