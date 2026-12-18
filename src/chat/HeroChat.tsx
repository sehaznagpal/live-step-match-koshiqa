import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import { Emoji } from './Emoji';
import { Flap } from './Delivery';
import { emojis } from './data';
import { spot } from './spot';
import type { Chat } from './useChat';

/* the avatar nods as it speaks and turns over for an emoji; his carries the envelope */
export function HeroAvatar({ side, chat, crowded, children }: { side: Side; chat: Chat; crowded: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const mine = chat.arrival?.over === side ? chat.arrival : undefined;
  const flip = mine?.phase === 'flip' ? mine : undefined;
  const speaking = mine?.style === 'speak' && mine.phase === 'speak' && !mine.emoji;
  /* the back face keeps its emoji while it turns away */
  const [back, setBack] = useState(flip);
  if (flip && back?.id !== flip.id) setBack(flip);
  const turn = { duration: timing.flip.turn };
  const slot = chat.style !== 'speak';
  const delivery = side === 'Opponent' ? chat.delivery : undefined;
  return (
    <>
      <motion.span className="chat-flip" initial={false} animate={{ rotateY: flip && !reduced ? 180 : 0 }} transition={turn}>
        <motion.span
          className="chat-front"
          initial={false}
          animate={{ opacity: flip && reduced ? 0 : 1, rotate: speaking && !reduced ? [0, side === 'You' ? -4 : 4, 0] : 0 }}
          transition={{ opacity: turn, rotate: { duration: timing.nod } }}
        >
          {children}
        </motion.span>
        {back && (
          <motion.button
            type="button"
            className={`chat-back ${sideClass(back.side)}${reduced ? '' : ' is-turned'}`}
            aria-label={`Play ${emojis[back.text]}`}
            disabled={!flip}
            initial={false}
            animate={{ opacity: reduced && !flip ? 0 : 1 }}
            transition={turn}
            onClick={(e) => chat.play(back.text, back.from, ...spot(e))}
          >
            <Emoji key={back.id} char={back.text} size={52} play={1} />
          </motion.button>
        )}
      </motion.span>

      <AnimatePresence mode="wait">
        {delivery && (
          <motion.span
            key={delivery}
            className={`chat-receipt${slot ? ` is-slot is-${delivery}` : crowded ? ' is-left' : ''}`}
            role="img"
            aria-label={delivery === 'seen' ? 'Seen by Saksham' : 'Saksham has not opened the app yet'}
            initial={{ opacity: 0, scale: reduced || slot ? 1 : 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced || slot || delivery === 'seen' ? { opacity: 0 } : { scale: [1, 1.2, 0], transition: { duration: 0.3 } }}
            transition={reduced || slot ? { duration: 0.2 } : timing.grow}
          >
            {slot && delivery === 'waiting' ? (
              <span className="chat-docked side-you">
                <Flap open={false} />
              </span>
            ) : (
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {delivery === 'seen' ? <path d="M5 12l5 5 9-10" /> : <path d="M3 6h18v12H3zM3 7l9 7 9-7" />}
            </svg>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
}
