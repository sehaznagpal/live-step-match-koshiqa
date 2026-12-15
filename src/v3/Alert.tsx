// The alert for Saksham's 2× Shoe: a toast under the top bar, or a short moment first.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoeIcon } from '../components/atoms';
import { Flame } from '../components/variants';
import type { OppShoe } from './data';

export type OppAlert = 'toast' | 'moment' | 'off';

/** How long the moment fills the screen, and how long the toast stays, in ms. */
const MOMENT = 1500;
const TOAST = 5000;

const HEADLINE = 'Saksham activated a 2× Shoe';
const details: Record<Exclude<OppShoe, 'unused'>, string> = {
  live: 'Their steps count double till 7:30 PM',
  ended: 'Just ended, +3,421 steps',
};

/** Shows when Saksham's Shoe is live or has just ended, on opening and whenever that changes. */
export function ShoeAlert({ style, shoe, onUse }: { style: OppAlert; shoe: OppShoe; onUse: () => void }) {
  const [phase, setPhase] = useState<'moment' | 'toast' | 'gone'>('gone');
  useEffect(() => {
    setPhase(shoe === 'unused' || style === 'off' ? 'gone' : style === 'moment' ? 'moment' : 'toast');
  }, [style, shoe]);
  useEffect(() => {
    if (phase === 'gone') return;
    const timer = setTimeout(() => setPhase(phase === 'moment' ? 'toast' : 'gone'), phase === 'moment' ? MOMENT : TOAST);
    return () => clearTimeout(timer);
  }, [phase]);
  if (shoe === 'unused') return null;
  return (
    <>
      <AnimatePresence>
        {phase === 'moment' && (
          <motion.div
            key="moment"
            className="alert-moment"
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="alert-moment-pair">
              <motion.img
                src="/assets/avatar-opp.jpg"
                alt=""
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              />
              <motion.span
                className="alert-moment-shoe"
                initial={{ scale: 0, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.3 }}
              >
                <ShoeIcon owner="Opponent" size={84} flame="live" />
              </motion.span>
            </div>
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.3 }}>
              {HEADLINE}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="alert-layer">
        <AnimatePresence>
          {phase === 'toast' && (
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
                if (info.offset.y < -24 || info.velocity.y < -300) setPhase('gone');
              }}
            >
              <span className="alert-avatar">
                <img src="/assets/avatar-opp.jpg" alt="" />
                <span className="alert-flame">
                  <Flame colour="tip" />
                </span>
              </span>
              <span className="alert-text">
                <b>{HEADLINE}</b>
                <small>{details[shoe]}</small>
              </span>
              <button
                type="button"
                className="alert-use"
                onClick={() => {
                  setPhase('gone');
                  onUse();
                }}
              >
                Use yours
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
