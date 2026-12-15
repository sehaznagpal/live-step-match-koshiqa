// The toast for Saksham's 2× Shoe, under the top bar.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame } from '../components/variants';
import type { OppShoe } from './data';

/** How long the toast stays, in ms. */
const TOAST = 8000;

const details: Record<Exclude<OppShoe, 'unused'>, string> = {
  live: 'Their steps count double till 7:30 PM',
  ended: 'Just ended, +3,421 steps',
};

/** Shows when Saksham's Shoe is live or has just ended, on opening and whenever that changes. */
export function ShoeAlert({ shoe, onUse }: { shoe: OppShoe; onUse: () => void }) {
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(shoe !== 'unused'), [shoe]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), TOAST);
    return () => clearTimeout(timer);
  }, [shown]);
  if (shoe === 'unused') return null;
  return (
    <div className="alert-layer">
      <AnimatePresence>
        {shown && (
          <motion.div
            key="toast"
            className="alert-toast"
            role="status"
            initial={{ y: '-110%' }}
            animate={{ y: 0 }}
            exit={{ y: '-110%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            // Swipe up to send it away.
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.6, bottom: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.y < -24 || info.velocity.y < -300) setShown(false);
            }}
          >
            <button type="button" className="alert-close" aria-label="Close" onClick={() => setShown(false)}>
              ×
            </button>
            <span className="alert-avatar">
              <img src="/assets/avatar-opp.jpg" alt="" />
              <span className="alert-flame">
                <Flame colour="tip" />
              </span>
            </span>
            <span className="alert-text">
              <b>Saksham activated a 2× Shoe</b>
              <small>{details[shoe]}</small>
            </span>
            <button
              type="button"
              className="alert-use"
              onClick={() => {
                setShown(false);
                onUse();
              }}
            >
              Use yours
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
