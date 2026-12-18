import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing, instant } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import type { Line } from './useChat';

/* the name and sync line widens into the message, then goes back */
export function NameLine({ side, line, onOpen, children }: { side: Side; line?: Line; onOpen: (id: number) => void; children: ReactNode }) {
  const reduced = useReducedMotion();
  const size = reduced ? instant : timing.line;
  return (
    <>
      <motion.div className="meta-text" animate={{ opacity: line ? 0 : 1 }} transition={{ duration: timing.nameFade, delay: line ? 0 : timing.nameFade }}>
        {children}
      </motion.div>
      <AnimatePresence mode="wait">
        {line && (
          <span key={line.id} className={`chat-slot ${sideClass(side)}`}>
            <button type="button" className="chat-say" aria-label={`${line.text}. Open in chat`} onClick={() => onOpen(line.id)}>
            <motion.span
              className="chat-pill"
              initial={reduced ? { opacity: 0 } : { width: 96, height: 36, opacity: 0 }}
              animate={{ width: 'auto', height: 32, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 96, height: 36, opacity: 0 }}
              transition={{ width: size, height: size, opacity: { duration: timing.nameFade } }}
            >
              <motion.span initial={reduced ? false : { y: 4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: timing.textUp }}>
                {line.text}
              </motion.span>
            </motion.span>
            </button>
          </span>
        )}
      </AnimatePresence>
    </>
  );
}

/* one soft ring when Saksham speaks */
export function Ripple({ id }: { id?: number }) {
  const reduced = useReducedMotion();
  if (!id || reduced) return null;
  return <motion.span key={id} className="chat-ripple" aria-hidden initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.3, opacity: 0 }} transition={timing.ripple} />;
}

export type HeroChat = { lines: Partial<Record<Side, Line>>; onOpen: (id: number) => void };
