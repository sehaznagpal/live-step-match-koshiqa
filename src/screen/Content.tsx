import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { live } from '../motion';
import { CountUp } from '../components/animated';
import { type Snapshot } from './data';
import { Press, type InfoSheetKind } from './InfoSheets';

function Enter({ order, children, className }: { order: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const { delay, stagger, distance, duration, ease } = live.content;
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
    <span className="stat">
      <span className="side-you">
        <Press className="value" aria-label={`Your ${label}: ${you.toLocaleString('en-US')}`} onClick={onYou}>
          <CountUp value={you} />
        </Press>
      </span>
      <Press className="stat-label" aria-label={`How ${label} points are worked out`} onClick={onLabel}>
        <img src={`/assets/${icon}.svg`} width={20} height={20} alt="" />
        <span>{label}</span>
      </Press>
      <span className="side-opp">
        <Press className="value" aria-label={`Saksham's ${label}: ${opp.toLocaleString('en-US')}`} onClick={onOpp}>
          <CountUp value={opp} />
        </Press>
      </span>
    </span>
  );
}

export function MatchSummary({ data, onOpen }: { data: Snapshot; onOpen: Open }) {
  return (
    <Enter order={2}>
      <div className="summary">
        <span className="border-label summary-title">Match summary</span>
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
        <span className="sync-chips">
          <span className="border-label">
            <span className="sync-dot sync-live" />
            Live
          </span>
          <span className="border-label">
            <span className="sync-dot sync-stale" />
            2:26 PM
          </span>
        </span>
      </div>
    </Enter>
  );
}
