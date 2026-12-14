import { useContext, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { CountUp, SyncContext } from '../components/animated';
import { Glyph } from '../components/atoms';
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

export function Prize({ onPrize }: { onPrize: () => void }) {
  return (
    <div className="v3-lead">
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

type Open = (kind: InfoSheetKind) => void;

function StatRow({
  icon,
  label,
  you,
  opp,
  onYou,
  onOpp,
}: {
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
      <span className="v3-stat-label">
        <img src={`/assets/v3/${icon}.svg`} width={20} height={20} alt="" />
        {label}
      </span>
      <span className="side-opp">
        <Press className="v3-value" aria-label={`Saksham's ${label}: ${opp.toLocaleString('en-US')}`} onClick={onOpp}>
          <CountUp value={opp} />
        </Press>
      </span>
    </span>
  );
}

export function MatchSummary({ data, onOpen, onPrize }: { data: Snapshot; onOpen: Open; onPrize?: () => void }) {
  // Fresh once the opponent has synced.
  const { synced } = useContext(SyncContext);
  return (
    <Enter order={2}>
      <div className="v3-summary">
        <span className="v3-summary-header">
          <span>Match summary</span>
          <Press className="v3-link" onClick={() => onOpen('points')}>
            How points work
          </Press>
        </span>
        <StatRow
          icon="steps"
          label="Steps"
          you={data.you.steps}
          opp={data.opp.steps}
          onYou={() => onOpen('steps')}
          onOpp={() => onOpen('opp')}
        />
        <StatRow
          icon="spread"
          label="Spread score"
          you={data.you.spread}
          opp={data.opp.spread}
          onYou={() => onOpen('spread')}
          onOpp={() => onOpen('opp')}
        />
        {/* One tag under each column of numbers. You are always live. */}
        <span className="v3-sync-chips">
          <span className="v3-sync-chip">
            <span className="sync-dot sync-live" />
            Live
          </span>
          <span className="v3-sync-chip">
            <span className={`sync-dot sync-${synced ? 'live' : 'stale'}`} />
            {synced ? 'Live' : '2:26 PM'}
          </span>
        </span>
        {onPrize && (
          <p className="v3-prize v3-summary-prize">
            <Glyph icon="Gift" />
            <span>
              Playing for a{' '}
              <button type="button" className="v3-link" onClick={onPrize}>
                Booster Card
              </button>
            </span>
          </p>
        )}
      </div>
    </Enter>
  );
}
