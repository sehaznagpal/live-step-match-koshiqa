import { useEffect, useState, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideClass } from '../components/atoms';
import { Emoji } from './Emoji';
import type { Arrival, Big, Chat } from './useChat';

const WIDTH = 393;
/* under the collapsed header */
const TOP = 128;

/* just above the highest score, so the card never covers one or the lead pill */
function laneTop(screen: HTMLElement, collapsed: boolean) {
  if (collapsed) return TOP;
  const box = screen.getBoundingClientRect();
  const k = box.width / WIDTH;
  const tops = [...screen.querySelectorAll('.hero .score, .hero .lead-circle')].map((e) => (e.getBoundingClientRect().top - box.top) / k);
  return Math.max(TOP, Math.floor((Math.min(...tops) - 36) / 4) * 4);
}

function Lane({ arrival, screen, collapsed, onOpen }: { arrival: Arrival; screen: HTMLElement; collapsed: boolean; onOpen: (id: number) => void }) {
  const reduced = useReducedMotion();
  const [top] = useState(() => laneTop(screen, collapsed));
  const edge = arrival.kind === 'edge';
  /* 1 starts on the left, -1 on the right */
  const from = arrival.side === 'You' ? 1 : -1;
  const away = edge ? { x: from * -280 } : { x: from * -WIDTH };
  const after = reduced ? { opacity: 0 } : edge ? { x: from * -280 } : { x: from * WIDTH };
  const wait = edge && !reduced ? timing.edge.bar : 0;
  return (
    <motion.div className={`chat-arrival ${sideClass(arrival.side)}`} exit="gone">
      {edge && !reduced && (
        <motion.span
          className="chat-edge"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          variants={{ gone: { opacity: 0 } }}
          transition={{ duration: timing.edge.bar, ease: 'easeInOut' }}
          aria-hidden
        />
      )}
      <div className={`chat-lane${edge ? ' is-edge' : ''}`} style={{ top }}>
        <motion.button
          type="button"
          className="chat-card"
          aria-label={`${arrival.text}. Open in chat`}
          initial={reduced ? { opacity: 0 } : away}
          animate={{ x: 0, opacity: 1 }}
          variants={{ gone: { ...after, transition: timing.out } }}
          transition={reduced ? { duration: 0.2 } : { ...timing.slide, delay: wait }}
          onClick={() => onOpen(arrival.id)}
        >
          <img src={`/assets/avatar-${arrival.side === 'You' ? 'you' : 'opp'}.jpg`} width={24} height={24} alt="" />
          {arrival.text}
        </motion.button>
      </div>
    </motion.div>
  );
}

const PIECES = ['var(--you)', 'var(--opp)', 'var(--you-mid)', 'var(--opp-mid)'];

/* a tapped emoji, large, with a quiet extra for three of them */
function Large({ big, onDone }: { big: Big; onDone: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const timer = setTimeout(onDone, timing.big * 1000);
    return () => clearTimeout(timer);
  }, []);
  const extra = reduced ? '' : big.emoji;
  return (
    <motion.div
      className={`chat-big ${sideClass(big.side)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      aria-hidden
    >
      {extra === '🎉' &&
        Array.from({ length: 24 }, (_, i) => (
          <motion.i
            key={i}
            className="chat-confetti"
            style={{ left: i * 16 + 8, background: PIECES[i % 4] }}
            initial={{ y: 64 + (i % 5) * 16, opacity: 1, rotate: 0 }}
            animate={{ y: 280 + (i % 7) * 24, opacity: 0, rotate: (i % 2 ? 1 : -1) * 180 }}
            transition={{ duration: timing.confetti - (i % 6) * 0.04, delay: (i % 6) * 0.04, ease: 'easeIn' }}
          />
        ))}
      {extra === '👏' &&
        [0, 1, 2].map((i) => (
          <motion.span key={i} className="chat-ring" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 2, opacity: [0, 0.6, 0] }} transition={{ duration: 1.2, delay: i * 0.24, ease: 'easeOut' }} />
        ))}
      <motion.span className="chat-big-emoji" animate={extra === '😂' ? { rotate: [0, 3, -3, 3, -3, 3, -3, 0] } : undefined} transition={{ duration: 1.2 }}>
        <Emoji char={big.emoji} size={120} play={1} />
      </motion.span>
    </motion.div>
  );
}

export function Arrivals({ chat, screen: ref, collapsed, onOpen }: { chat: Chat; screen: RefObject<HTMLDivElement | null>; collapsed: boolean; onOpen: (id: number) => void }) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  useEffect(() => setScreen(ref.current), []);
  const card = chat.arrival && (chat.arrival.kind === 'sweep' || chat.arrival.kind === 'edge') ? chat.arrival : undefined;
  return (
    <>
      <div className="chat-arrivals">
        <AnimatePresence>{screen && card && <Lane key={card.id} arrival={card} screen={screen} collapsed={collapsed} onOpen={onOpen} />}</AnimatePresence>
      </div>
      <div className="chat-effects">
        <AnimatePresence>{chat.big && <Large key={chat.big.n} big={chat.big} onDone={chat.endBig} />}</AnimatePresence>
      </div>
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </>
  );
}
