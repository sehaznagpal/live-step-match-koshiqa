import { useEffect, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { sideOf, type Chat, type Float } from './useChat';

const WIDTH = 393;
const STEPS = Array.from({ length: 9 }, (_, i) => i / 8);

function Rising({ float, screen, onDone }: { float: Float; screen: HTMLDivElement; onDone: () => void }) {
  const reduced = useReducedMotion();
  /* the avatar's centre, in the phone's own pixels */
  const [from] = useState(() => {
    const s = screen.getBoundingClientRect();
    const avatar = screen.querySelector(`.hero .player.${sideOf[float.from] === 'You' ? 'side-you' : 'side-opp'} .hero-avatar`);
    const r = (avatar ?? screen).getBoundingClientRect();
    const k = s.width / WIDTH;
    return { x: (r.left - s.left + r.width / 2) / k + float.dx, y: (r.top - s.top + r.height / 2) / k };
  });
  return (
    <motion.span
      className="chat-float"
      style={{ left: from.x - 16, top: from.y - 16 }}
      initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
      animate={
        reduced
          ? { opacity: [0, 1, 1, 0] }
          : { x: STEPS.map((t) => Math.round(Math.sin(t * Math.PI * 3) * 8)), y: STEPS.map((t) => -120 * t), scale: [0.6, 1, 0.9], opacity: [1, 1, 0] }
      }
      transition={{
        duration: timing.float,
        delay: float.delay,
        ease: 'linear',
        opacity: { duration: timing.float, delay: float.delay, times: reduced ? [0, 0.2, 0.6, 1] : [0, 0.6, 1] },
      }}
      onAnimationComplete={onDone}
    >
      {float.emoji}
    </motion.span>
  );
}

export function Floats({ chat, screen: ref }: { chat: Chat; screen: RefObject<HTMLDivElement | null> }) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  useEffect(() => setScreen(ref.current), []);
  return (
    <div className="chat-floats">
      <div aria-hidden>{screen && chat.floats.map((f) => <Rising key={f.id} float={f} screen={screen} onDone={() => chat.landed(f.id)} />)}</div>
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </div>
  );
}
