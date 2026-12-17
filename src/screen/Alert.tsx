import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { alert } from '../motion';
import { Flame } from '../components/variants';
import { ShoeIcon } from '../components/atoms';
import { type OppShoe } from './data';

const details: Record<'live' | 'used', string> = {
  live: 'Their steps count double till 7:30 PM',
  used: 'Just ended, +3,421 steps',
};

export type Reminder = 'off' | 'walk' | 'late';

const reminders = {
  walk: { title: 'Going for a walk?', text: 'Turn on your 2× Shoe before you start.' },
  late: { title: 'Your 2× Shoe is unused', text: 'Use it before you hit 15,000 steps.' },
};

export function ShoeAlert({
  shoe,
  reminder,
  hidden,
  onShown,
  onUse,
}: {
  shoe: OppShoe;
  reminder: Reminder;
  hidden: boolean;
  onShown: (shown: boolean) => void;
  onUse: () => void;
}) {
  const [theirs, setTheirs] = useState(false);
  const [mine, setMine] = useState(false);
  useEffect(() => setTheirs(shoe === 'live' || shoe === 'used'), [shoe]);
  useEffect(() => setMine(reminder !== 'off'), [reminder]);
  const kind = hidden
    ? null
    : theirs && (shoe === 'live' || shoe === 'used')
      ? 'theirs'
      : mine && reminder !== 'off'
        ? reminder
        : null;
  const dismiss = () => (kind === 'theirs' ? setTheirs : setMine)(false);
  useEffect(() => {
    onShown(kind !== null);
    if (!kind) return;
    const timer = setTimeout(dismiss, alert.hold * 1000);
    return () => clearTimeout(timer);
  }, [kind]);
  return (
    <div className="alert-layer">
      <AnimatePresence mode="wait">
        {kind && (
          <motion.div
            key={kind}
            className="alert-toast"
            role="status"
            initial={{ y: '-110%' }}
            animate={{ y: 0 }}
            exit={{ y: '-110%' }}
            transition={alert.slide}

            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.6, bottom: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.y < -24 || info.velocity.y < -300) dismiss();
            }}
          >
            <button type="button" className="alert-close" aria-label="Close" onClick={dismiss}>
              ×
            </button>
            {kind === 'theirs' ? (
              <span className="alert-avatar">
                <img src="/assets/avatar-opp.jpg" alt="" />
                <span className="alert-flame">
                  <Flame colour="tip" />
                </span>
              </span>
            ) : (
              <span className="alert-avatar">
                <ShoeIcon size={40} />
              </span>
            )}
            <span className="alert-text">
              {kind === 'theirs' && (shoe === 'live' || shoe === 'used') && (
                <>
                  <b>Saksham activated a 2× Shoe</b>
                  <small>{details[shoe]}</small>
                </>
              )}
              {(kind === 'walk' || kind === 'late') && (
                <>
                  <b>{reminders[kind].title}</b>
                  <small>{reminders[kind].text}</small>
                </>
              )}
            </span>
              <button
                type="button"
                className="alert-use"
                onClick={() => {
                  dismiss();
                  onUse();
                }}
              >
                {kind === 'theirs' ? 'Use yours' : 'Use now'}
              </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
