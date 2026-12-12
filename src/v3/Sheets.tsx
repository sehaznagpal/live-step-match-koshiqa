// The Booster Card sheet. It moves and closes like the Shoe sheet.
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

export function RewardSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet label="Booster Card" title="Booster Card" onClose={onClose}>
      <img className="v3-reward-art" src="/assets/v3/booster-card.png" width={249} height={240} alt="Booster Card" />
      <p className="v3-reward-text">You're playing for a Booster Card.</p>
      <RewardRows />
    </Sheet>
  );
}
