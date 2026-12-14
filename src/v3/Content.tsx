import { useContext, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { CountUp, SyncContext } from '../components/animated';
import { type Snapshot } from './data';
import { Press, type InfoSheetKind } from './InfoSheets';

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

type Open = (kind: InfoSheetKind) => void;

function StatRow({
  icon,
  label,
  you,
  opp,
  onYou,
  onOpp,
  onLabel,
}: {
  onLabel: () => void;
  icon: 'steps' | 'spread';
  label: string;
  you: number;
  opp: number;
  onYou: () => void;
  onOpp: () => void;
}) {
  return (
    <span className="v3-stat">
      <span className="side-you">
        <Press className="v3-value" aria-label={`Your ${label}: ${you.toLocaleString('en-US')}`} onClick={onYou}>
          <CountUp value={you} />
        </Press>
      </span>
      <Press className="v3-stat-label" aria-label={`How ${label} points are worked out`} onClick={onLabel}>
        <img src={`/assets/v3/${icon}.svg`} width={20} height={20} alt="" />
        <span>{label}</span>
      </Press>
      <span className="side-opp">
        <Press className="v3-value" aria-label={`Saksham's ${label}: ${opp.toLocaleString('en-US')}`} onClick={onOpp}>
          <CountUp value={opp} />
        </Press>
      </span>
    </span>
  );
}

export function MatchSummary({ data, onOpen }: { data: Snapshot; onOpen: Open }) {
  // Fresh once the opponent has synced.
  const { synced } = useContext(SyncContext);
  return (
    <Enter order={2}>
      <div className="v3-summary">
        <span className="v3-border-label v3-summary-title">Match summary</span>
        <StatRow
          icon="steps"
          label="Steps"
          you={data.you.steps}
          opp={data.opp.steps}
          onLabel={() => onOpen('steps')}
          onYou={() => onOpen('steps')}
          onOpp={() => onOpen('opp')}
        />
        <StatRow
          icon="spread"
          label="Spread score"
          you={data.you.spread}
          opp={data.opp.spread}
          onLabel={() => onOpen('spread')}
          onYou={() => onOpen('spread')}
          onOpp={() => onOpen('opp')}
        />
        {/* On the bottom border, one under each column of numbers. You are always live. */}
        <span className="v3-sync-chips">
          <span className="v3-border-label">
            <span className="sync-dot sync-live" />
            Live
          </span>
          <span className="v3-border-label">
            <span className={`sync-dot sync-${synced ? 'live' : 'stale'}`} />
            {synced ? 'Live' : '2:26 PM'}
          </span>
        </span>
      </div>
    </Enter>
  );
}
