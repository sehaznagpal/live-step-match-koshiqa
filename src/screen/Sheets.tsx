import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { sheet } from '../motion';
import { IconButton } from '../components/atoms';
import { RewardRows } from './InfoSheets';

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

export function RewardSheet({ plain, onClose }: { plain: boolean; onClose: () => void }) {
  return (
    <Sheet label="Booster Card" title="Booster Card" onClose={onClose}>
      <img className="reward-art" src="/assets/booster-card.png" width={249} height={240} alt="Booster Card" />
      <p className="reward-text">You're playing for a Booster Card.</p>
      {plain ? (
        <div className="reward-plain">
          <p>Win this match and your best day this week counts double.</p>
          <span>1 Community match a week</span>
        </div>
      ) : (
        <RewardRows />
      )}
    </Sheet>
  );
}
