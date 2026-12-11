import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph } from '../components/atoms';
import { leaderOf, type Snapshot } from './data';

function Enter({ order, children, className }: { order: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const { delay, stagger, distance, duration, ease } = v3.content;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, ease, delay: reduced ? 0 : delay + order * stagger }}
    >
      {children}
    </motion.div>
  );
}

export function LeadAndPrize({ data, onPrize }: { data: Snapshot; onPrize: () => void }) {
  const leader = leaderOf(data);
  const gap = Math.abs(data.you.points - data.opp.points);
  return (
    <div className="v3-lead">
      <Enter order={0} className="v3-lead-slot">
        {/* Both wordings share one spot, so a lead change cross-fades. */}
        <AnimatePresence initial={false}>
          <motion.p
            key={leader}
            className={`v3-lead-pill ${leader === 'You' ? 'side-you' : 'side-opp'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={v3.leadSwap}
          >
            {leader === 'You' ? 'Leading by' : 'Behind by'}
            <strong>
              <CountUp value={gap} fromZero delay={v3.content.delay} />
            </strong>
            pts
          </motion.p>
        </AnimatePresence>
      </Enter>
      <Enter order={1}>
        <p className="v3-prize">
          <Glyph icon="Gift" />
          <span>
            Playing for a{' '}
            <button type="button" className="v3-link" onClick={onPrize}>
              Booster Card
            </button>
          </span>
        </p>
      </Enter>
    </div>
  );
}

function StatRow({ icon, label, you, opp }: { icon: 'steps' | 'spread'; label: string; you: number; opp: number }) {
  return (
    <span className="v3-stat">
      <span className="side-you">
        <CountUp value={you} />
      </span>
      <span className="v3-stat-label">
        <img src={`/assets/v3/${icon}.svg`} width={20} height={20} alt="" />
        {label}
      </span>
      <span className="side-opp">
        <CountUp value={opp} />
      </span>
    </span>
  );
}

export function MatchSummary({ data, onOpen }: { data: Snapshot; onOpen: () => void }) {
  const reduced = useReducedMotion();
  return (
    <Enter order={2}>
      <motion.button
        type="button"
        className="v3-summary"
        onClick={onOpen}
        whileTap={reduced ? undefined : { scale: v3.press.scale }}
      >
        <span className="v3-summary-header">
          <span>Match summary</span>
          <span className="v3-link">How points work</span>
        </span>
        <StatRow icon="steps" label="Steps" you={data.you.steps} opp={data.opp.steps} />
        <StatRow icon="spread" label="Spread score" you={data.you.spread} opp={data.opp.spread} />
      </motion.button>
    </Enter>
  );
}
