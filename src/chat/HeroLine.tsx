import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing, instant } from '../motion';
import { sideClass, type Side } from '../components/atoms';
import type { Line, Style } from './useChat';

/* A: the name and sync line widens into the message, then goes back */
export function NameLine({ side, line, children }: { side: Side; line?: Line; children: ReactNode }) {
  const reduced = useReducedMotion();
  const size = reduced ? instant : timing.line;
  return (
    <>
      <motion.div className="meta-text" animate={{ opacity: line ? 0 : 1 }} transition={{ duration: timing.nameFade, delay: line ? 0 : timing.nameFade }}>
        {children}
      </motion.div>
      <AnimatePresence mode="wait">
        {line && (
          <span key={line.id} className={`chat-slot ${sideClass(side)}`} aria-hidden>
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
          </span>
        )}
      </AnimatePresence>
    </>
  );
}

/* B: a small bubble at the avatar's outer side */
export function BesideBubble({ side, line }: { side: Side; line?: Line }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      {line && (
        <motion.span
          key={line.id}
          className={`chat-pill chat-beside ${sideClass(side)}`}
          aria-hidden
          initial={{ opacity: 0, scale: reduced ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={timing.pop}
        >
          {line.text}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* one soft ring when Saksham speaks */
export function Ripple({ id }: { id?: number }) {
  const reduced = useReducedMotion();
  if (!id || reduced) return null;
  return <motion.span key={id} className="chat-ripple" aria-hidden initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.3, opacity: 0 }} transition={timing.ripple} />;
}

export type HeroChat = { style: Style; lines: Partial<Record<Side, Line>> };
