import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat, live } from '../motion';
import { Pressable } from '../components/atoms';
import { ShoeButton, type ShoeButtonState } from '../components/shoe';

const SEEN = 'step-match:tip';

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
  }
};

export const forgetTip = () => {
  try {
    localStorage.removeItem(SEEN);
  } catch {
  }
};

export function useTortyTip(paused: boolean, tip: string) {
  const [waiting, setWaiting] = useState(() => readSeen() !== tip);
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState(false);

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
      if (auto.current) show();
    }, live.tip.delay * 1000);
    return () => clearTimeout(timer);
  }, [tip]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setOpen(false);
      setWaiting(false);
    }, live.tip.hold * 1000);
    return () => clearTimeout(timer);
  }, [open, shown]);

  return { open: open && !paused, waiting, show };
}

const BUBBLE =
  'M16 0H284C292.8 0 300 7.2 300 16V50C300 58.8 292.8 66 284 66H48L38 76L28 66H16C7.2 66 0 58.8 0 50V16C0 7.2 7.2 0 16 0Z';

export function TortyBubble({ open, tip }: { open: boolean; tip: string }) {
  const reduced = useReducedMotion();
  const { duration, rise, ease } = live.tip;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="tip"
          role="status"
          initial={{ opacity: 0, y: reduced ? 0 : rise }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration, ease }}
        >
          <svg viewBox="0 0 300 76" width="300" height="76" aria-hidden>
            <path d={BUBBLE} fill="var(--you-soft)" />
          </svg>
          <p className="tip-title">Torty</p>
          <p className="tip-body">{tip}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LiveLabel() {
  const reduced = useReducedMotion();
  const [steps, setSteps] = useState(false);
  const { every, duration, slide, ease } = live.shoeLabel;
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => setSteps((s) => !s), every * 1000);
    return () => clearInterval(timer);
  }, [reduced]);
  return (
    <span className="shoe-pill" aria-live="off">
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

export function BottomBar({
  shoeState,
  onShoe,
  waiting,
  onTorty,
  shoesLeft,
  unread,
  onChat,
  docked,
}: {
  docked: boolean;
  unread: number;
  onChat: () => void;
  shoesLeft: number;
  shoeState: ShoeButtonState;
  onShoe: () => void;
  waiting: boolean;
  onTorty: () => void;
}) {
  return (
    <nav className={docked ? 'bottom-bar is-docked' : 'bottom-bar'}>
      <div className="bottom-bar-bg">
        <Pressable className="torty" aria-label={waiting ? 'Torty, new tip' : 'Torty'} onClick={onTorty}>
          <img src="/assets/torty-face.png" width={48} height={48} alt="" />
          {waiting && <span className="torty-dot" />}
        </Pressable>
        <Pressable className="icon-button icon-button-chat-unread chat-button" aria-label={unread ? `Chat, ${unread} unread` : 'Chat'} onClick={onChat}>
          <motion.img key={`icon-${unread}`} src="/assets/icons/chat.svg" width={48} height={48} alt="" animate={unread ? { scale: [1, 1.1, 1] } : undefined} transition={chat.pulse} />
          {unread > 0 && (
            <motion.span key={unread} className="chat-badge" initial={{ scale: 1 }} animate={{ scale: [1, 1.12, 1] }} transition={chat.pulse}>
              {unread}
            </motion.span>
          )}
        </Pressable>
      </div>
      <div className="bottom-bar-shoe">
        <ShoeButton state={shoeState} onClick={onShoe} left={shoesLeft} />
        {shoeState === 'Live' && <LiveLabel />}
      </div>
    </nav>
  );
}
