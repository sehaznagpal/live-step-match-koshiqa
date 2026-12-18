import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { Pressable } from '../components/atoms';
import { Composer, Cooldown, useTrap } from './Composer';
import type { Phrase } from './data';
import type { Chat } from './useChat';

/* the nav pill, stretched into a card */
export function Dock({ chat, line, deck, onHistory, onClose }: { chat: Chat; line: string; deck: Phrase[]; onHistory: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useTrap(ref, onClose);
  return (
    <motion.div
      ref={ref}
      className="chat-dock"
      role="dialog"
      aria-label="Chat"
      tabIndex={-1}
      initial={reduced ? { opacity: 0, height: 240 } : { height: 70 }}
      animate={{ opacity: 1, height: 240 }}
      exit={reduced ? { opacity: 0 } : { height: 70, opacity: 0, transition: { height: timing.dock, opacity: { duration: 0.12, delay: 0.2 } } }}
      transition={reduced ? { duration: timing.leave } : timing.dock}
    >
      <Cooldown id={chat.cooling} />
      <Composer
        chat={chat}
        line={line}
        deck={deck}
        actions={
          <>
            <Pressable className="chat-chip" onClick={onHistory}>
              History · {chat.messages.length}
            </Pressable>
            {/* the nav's chat button, now the close */}
            <motion.div initial={reduced ? false : { x: -8 }} animate={{ x: 0 }} transition={timing.dock}>
              <Pressable className="chat-close" aria-label="Close chat" onClick={onClose}>
                <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
              </Pressable>
            </motion.div>
          </>
        }
      />
    </motion.div>
  );
}
