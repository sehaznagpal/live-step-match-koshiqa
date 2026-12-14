import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { v3 } from '../motion';
import { IconButton, Pressable } from '../components/atoms';
import { ShoeButton, type ShoeButtonState } from '../components/shoe';

const SEEN = 'step-match:v3-tip';

const readSeen = () => {
  try {
    return localStorage.getItem(SEEN);
  } catch {
    return null;
  }
};

const writeSeen = (tip: string) => {
  try {
    localStorage.setItem(SEEN, tip);
  } catch {
    // Private windows can refuse storage; the tip then shows again next visit.
  }
};

/** Used by Reset, so the demo can be replayed. */
export const forgetTip = () => {
  try {
    localStorage.removeItem(SEEN);
  } catch {
    // Nothing was stored.
  }
};

/**
 * Shows a new tip once, shortly after load, and again whenever the tip changes.
 * `show` brings it back on demand.
 */
export function useTortyTip(paused: boolean, tip: string) {
  const [waiting, setWaiting] = useState(() => readSeen() !== tip);
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);
  /** The tip on load, until it first changes. */
  const first = useRef<string | null>(tip);
  const auto = useRef(true);

  const show = () => {
    auto.current = false;
    writeSeen(tip);
    setOpen(true);
    setShown((n) => n + 1);
  };

  useEffect(() => {
    if (first.current !== tip) first.current = null;
    else if (readSeen() === tip) return;
    auto.current = true;
    setOpen(false);
    setWaiting(true);
    const timer = setTimeout(() => {
      // A tap on Torty in the meantime has already shown it.
      if (auto.current) show();
    }, v3.tip.delay * 1000);
    return () => clearTimeout(timer);
  }, [tip]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setOpen(false);
      setWaiting(false);
    }, v3.tip.hold * 1000);
    return () => clearTimeout(timer);
  }, [open, shown]);

  return { open: open && !paused, waiting, show };
}

// Figma "v3 / Torty tip": 300 × 76, tail under the Torty button.
const BUBBLE =
  'M16 0H284C292.8 0 300 7.2 300 16V50C300 58.8 292.8 66 284 66H48L38 76L28 66H16C7.2 66 0 58.8 0 50V16C0 7.2 7.2 0 16 0Z';

export function TortyBubble({ open, tip }: { open: boolean; tip: string }) {
  const reduced = useReducedMotion();
  const { duration, rise, ease } = v3.tip;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="v3-tip"
          role="status"
          initial={{ opacity: 0, y: reduced ? 0 : rise }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration, ease }}
        >
          <svg viewBox="0 0 300 76" width="300" height="76" aria-hidden>
            <path d={BUBBLE} fill="var(--you-soft)" />
          </svg>
          <p className="v3-tip-title">Torty</p>
          <p className="v3-tip-body">{tip}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** While a Shoe is live, the pill under the button swaps between time and steps. */
function LiveLabel() {
  const reduced = useReducedMotion();
  const [steps, setSteps] = useState(false);
  const { every, duration, slide, ease } = v3.shoeLabel;
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setSteps((s) => !s), every * 1000);
    return () => clearInterval(timer);
  }, [reduced]);
  return (
    <span className="v3-shoe-pill" aria-live="off">
      <AnimatePresence initial={false}>
        <motion.span
          key={steps ? 'steps' : 'time'}
          className={steps ? 'is-steps' : 'is-time'}
          initial={{ opacity: 0, y: slide }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -slide }}
          transition={{ duration, ease }}
        >
          {steps ? '+1,240 steps' : '18m left'}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** The v2 bottom bar with Torty on the left in place of the gift, and Chat on the right. */
export function BottomBarV3({
  shoeState,
  onShoe,
  waiting,
  onTorty,
  shoesLeft,
}: {
  shoesLeft: number;
  shoeState: ShoeButtonState;
  onShoe: () => void;
  waiting: boolean;
  onTorty: () => void;
}) {
  return (
    <nav className="bottom-bar">
      <div className="bottom-bar-bg">
        <Pressable className="v3-torty" aria-label={waiting ? 'Torty, new tip' : 'Torty'} onClick={onTorty}>
          <img src="/assets/v3/torty-face.png" width={48} height={48} alt="" />
          {waiting && <span className="v3-torty-dot" />}
        </Pressable>
        <IconButton icon="Chat unread" />
      </div>
      <div className="bottom-bar-shoe">
        <ShoeButton state={shoeState} onClick={onShoe} left={shoesLeft} />
        {shoeState === 'Live' && <LiveLabel />}
      </div>
    </nav>
  );
}
