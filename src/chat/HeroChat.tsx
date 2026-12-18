import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import { Emoji } from './Emoji';
import { emojis } from './data';
import type { Chat } from './useChat';

export type HeroChat = { chat: Chat; onOpen: (id: number) => void };

/* everything that happens on one player's avatar: the flip, the drift and the dot it leaves */
export function HeroAvatar({ side, talk, children }: { side: Side; talk: HeroChat; children: ReactNode }) {
  const { chat, onOpen } = talk;
  const reduced = useReducedMotion();
  const mine = chat.arrival?.side === side ? chat.arrival : undefined;
  const flip = mine?.kind === 'flip' ? mine : undefined;
  const drift = mine?.kind === 'drift' ? mine : undefined;
  const dot = chat.dots[side];
  const from = side === 'You' ? -1 : 1;
  /* the back face keeps its emoji while it turns away */
  const [back, setBack] = useState(flip);
  if (flip && back?.id !== flip.id) setBack(flip);
  const turn = { duration: timing.flip.turn };
  return (
    <>
      <motion.span
        className="chat-flip"
        initial={false}
        animate={{ rotateY: flip && !reduced ? 180 : 0 }}
        transition={turn}
      >
        <motion.span className="chat-front" initial={false} animate={{ opacity: flip && reduced ? 0 : 1 }} transition={turn}>
          {children}
        </motion.span>
        {back && (
          <motion.button
            type="button"
            className={`chat-back ${sideClass(side)}${reduced ? '' : ' is-turned'}`}
            aria-label={`Play ${emojis[back.text]} large`}
            disabled={!flip}
            initial={false}
            animate={{ opacity: reduced && !flip ? 0 : 1 }}
            transition={turn}
            onClick={() => chat.play(back.text, back.from)}
          >
            <Emoji key={back.id} char={back.text} size={52} play={1} />
          </motion.button>
        )}
      </motion.span>

      <span className={`chat-beside ${sideClass(side)}`}>
        <AnimatePresence>
          {drift && (
            <motion.button
              key={drift.id}
              type="button"
              className="chat-drift"
              aria-label={drift.emoji ? `Play ${emojis[drift.text]} large` : `${drift.text}. Open in chat`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: from * 96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.1, x: from * -32, transition: { duration: timing.drift.out } }}
              transition={reduced ? { duration: 0.2 } : timing.drift.in}
              onClick={() => (drift.emoji ? chat.play(drift.text, drift.from) : onOpen(drift.id))}
            >
              <motion.span
                className={drift.emoji ? undefined : 'chat-note'}
                animate={reduced ? undefined : { y: [0, -4, 0, 4, 0] }}
                transition={{ duration: timing.drift.bob, ease: 'easeInOut', repeat: Infinity }}
              >
                {drift.emoji ? <Emoji char={drift.text} size={40} play={1} /> : drift.text}
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </span>

      <AnimatePresence>{dot && !drift && <Dot key={dot.id} side={side} onTap={() => chat.replay(side)} onGone={() => chat.undot(side)} />}</AnimatePresence>
    </>
  );
}

/* what is left of a drifting message, on the avatar's ring */
function Dot({ side, onTap, onGone }: { side: Side; onTap: () => void; onGone: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const timer = setTimeout(onGone, timing.drift.dot * 1000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <motion.button
      type="button"
      className={`chat-dot ${sideClass(side)}`}
      aria-label="Replay message"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onTap}
    >
      <motion.span
        animate={reduced ? undefined : { scale: [1, 1.5, 1], opacity: [1, 0.6, 1] }}
        transition={{ duration: timing.drift.bob, ease: 'easeInOut', repeat: Infinity }}
      />
    </motion.button>
  );
}
