// The two sheets v3 links to. They move and close like the Shoe sheet.
import { useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { barFill, sheet } from '../motion';
import { SegmentedToggle } from '../components/analytics';
import { CountUp } from '../components/animated';
import { IconButton, ShoeIcon, Glyph, sideClass, type Side } from '../components/atoms';
import type { Snapshot } from './data';

function Sheet({ label, title, onClose, children }: { label: string; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <motion.div
      className="shoe-sheet"
      role="dialog"
      aria-label={label}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={sheet.spring}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 1 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > sheet.closeOffset || info.velocity.y > sheet.closeVelocity) onClose();
      }}
    >
      <span className="handle" />
      <div className="sheet-header">
        <div className="sheet-title">
          <h2>{title}</h2>
        </div>
        <IconButton icon="Close" onClick={onClose} />
      </div>
      {children}
    </motion.div>
  );
}

const max = { Steps: 700, Spread: 300 };

function PointsBar({ side, kind, value }: { side: Side; kind: 'Steps' | 'Spread'; value: number }) {
  const reduced = useReducedMotion();
  const width = `${(value / max[kind]) * 100}%`;
  const left = max[kind] - value;
  return (
    <div className="v3-points">
      <p className="v3-points-top">
        {kind === 'Steps' ? <ShoeIcon owner={side} size={18} /> : <Glyph icon="Clock" />}
        <span>{kind === 'Steps' ? 'Step Points' : 'Spread Points'}</span>
        <span className="v3-points-value">
          <strong>
            <CountUp value={value} fromZero />
          </strong>
          / {max[kind]}
        </span>
      </p>
      <span className="v3-points-track">
        <motion.span
          key={side}
          initial={{ width: reduced ? width : '0%' }}
          animate={{ width }}
          transition={reduced ? { duration: 0 } : barFill}
        />
      </span>
      <p className="v3-points-caption">{kind === 'Steps' ? `+${left} at 15,000` : `+${left} still open`}</p>
    </div>
  );
}

/** Figma "v3 / Score breakdown". */
export function PointsSheet({ data, onClose }: { data: Snapshot; onClose: () => void }) {
  const [side, setSide] = useState<Side>('You');
  const numbers = side === 'You' ? data.you : data.opp;
  return (
    <Sheet label="Points breakdown" title="Score breakdown" onClose={onClose}>
      <div className={`v3-points-head ${sideClass(side)}`}>
        <p>
          <strong>{numbers.points}</strong> of 1,000 Match Points
        </p>
        <SegmentedToggle<Side>
          id="v3-points-pill"
          options={[
            { value: 'You', label: 'You' },
            { value: 'Opponent', label: 'Saksham' },
          ]}
          active={side}
          onChange={setSide}
        />
      </div>
      <div className={`v3-points-list ${sideClass(side)}`}>
        <PointsBar side={side} kind="Steps" value={numbers.stepPoints} />
        <PointsBar side={side} kind="Spread" value={numbers.spreadPoints} />
      </div>
    </Sheet>
  );
}

export function RewardSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet label="Booster Card" title="Booster Card" onClose={onClose}>
      <img className="v3-reward-art" src="/assets/v3/booster-card.png" width={249} height={240} alt="Booster Card" />
      <p className="v3-reward-text">You're playing for a Booster Card.</p>
    </Sheet>
  );
}
