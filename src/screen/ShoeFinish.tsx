import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { shoeFinish as timing } from '../motion';
import { CountUp } from '../components/animated';
import { ShoeIcon } from '../components/atoms';

const prints = ['core', 'mid', 'tip'];
const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;
const plus = (n: number) => `+${n.toLocaleString('en-US')}`;

/* the card's detail line if it can be seen, otherwise my score in the sticky header or the hero */
function findTarget(screen: HTMLElement, shoe: number) {
  const box = screen.getBoundingClientRect();
  const k = box.width / screen.offsetWidth;
  const inert = screen.querySelector('.collapsed-layer')?.hasAttribute('inert');
  const top = box.top + (inert ? 60 : 118) * k;
  const bottom = box.bottom - 116 * k;
  const card = `[data-shoe="mine-${shoe}"]`;
  const line = screen.querySelector<HTMLElement>(`${card} [data-count]`) ?? screen.querySelector<HTMLElement>(`${card} .shoe-tile-body`) ?? screen.querySelector<HTMLElement>(`${card} .shoe-tile-slot`);
  const seen = line?.getBoundingClientRect();
  if (line && seen && seen.top >= top && seen.bottom <= bottom) return { element: line, pulse: false };
  const score = screen.querySelector<HTMLElement>(inert ? '.scroller .player.side-you .score' : '.compact-player.side-you');
  return score && { element: score, pulse: true };
}

export function ShoeFinish({ bonus, shoe, onLand, onDone }: { bonus: number; shoe: number; onLand: () => void; onDone: () => void }) {
  const reduced = useReducedMotion();
  const layer = useRef<HTMLButtonElement>(null);
  const number = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'count' | 'pop' | 'fly' | 'fade'>('count');
  const [to, setTo] = useState({ x: 0, y: 0 });
  const target = useRef<ReturnType<typeof findTarget>>(null);

  useEffect(() => {
    const at = (seconds: number, run: () => void) => setTimeout(run, seconds * 1000);
    if (reduced) {
      const timers = [
        at(timing.still, () => {
          onLand();
          setPhase('fade');
        }),
        at(timing.still + timing.fade, onDone),
      ];
      return () => timers.forEach(clearTimeout);
    }
    const timers = [
      at(timing.pop, () => setPhase('pop')),
      at(timing.fly, () => {
        const screen = layer.current!.parentElement as HTMLElement;
        const found = findTarget(screen, shoe);
        target.current = found;
        if (found) {
          const k = screen.getBoundingClientRect().width / screen.offsetWidth;
          const a = number.current!.getBoundingClientRect();
          const b = found.element.getBoundingClientRect();
          const x = found.pulse ? b.left + b.width / 2 : b.left + Math.min(b.width / 2, 24 * k);
          setTo({ x: (x - a.left - a.width / 2) / k, y: (b.top + b.height / 2 - a.top - a.height / 2) / k });
        }
        setPhase('fly');
      }),
      at(timing.land, () => {
        onLand();
        if (target.current?.pulse)
          target.current.element.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { duration: 360, easing: 'ease-out' });
      }),
      at(timing.done, onDone),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  const flying = phase === 'fly';
  const gone = flying || phase === 'fade';

  return (
    <motion.button
      ref={layer}
      type="button"
      className="shoe-finish"
      aria-label={`${plus(bonus)} bonus steps. Tap to skip`}
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'fade' ? 0 : 1 }}
      transition={{ duration: timing.fade }}
      onClick={() => {
        onLand();
        onDone();
      }}
    >
      <motion.span className="finish-dim" animate={{ opacity: flying ? 0 : 1 }} transition={{ duration: timing.fade }} />
      <motion.span
        className="finish-shoe"
        initial={{ scale: reduced ? 1 : 0.6 }}
        animate={{ scale: 1, opacity: gone && !reduced ? 0 : 1 }}
        transition={{ scale: { type: 'spring', stiffness: 260, damping: 18 }, opacity: { duration: timing.fade } }}
      >
        <ShoeIcon size={220} flame={phase === 'count' || reduced ? 'live' : 'off'} />
      </motion.span>
      {!reduced &&
        Array.from({ length: 22 }, (_, i) => {
          const angle = scatter(i, 0.618) * Math.PI * 2;
          const reach = 190 + scatter(i, 0.414) * 220;
          return (
            <motion.i
              key={i}
              className="finish-print"
              style={{ background: `var(--fire-${prints[i % prints.length]})`, rotate: (angle * 180) / Math.PI + 90 }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
              animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, opacity: [0, 1, 1, 0], scale: 1.1 }}
              transition={{ duration: 0.9, delay: 0.2 + scatter(i, 0.271) * 0.6, ease: 'easeOut' }}
            />
          );
        })}
      <span className="finish-copy">
        <motion.span
          className="finish-mover"
          animate={flying ? { x: to.x, y: to.y, scale: 0.22, opacity: [1, 1, 0] } : { x: 0, y: 0, scale: 1, opacity: 1 }}
          transition={{ duration: timing.land - timing.fly, ease: 'easeInOut' }}
        >
          <motion.div
            ref={number}
            className={`finish-number${flying ? ' is-flying' : ''}`}
            animate={{ scale: phase === 'pop' ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.3 }}
          >
            <CountUp value={bonus} fromZero format={plus} delay={0.15} duration={timing.pop - 0.25} />
          </motion.div>
        </motion.span>
        <motion.span className="finish-label" animate={{ opacity: flying ? 0 : 1 }} transition={{ duration: 0.15 }}>
          bonus steps
        </motion.span>
      </span>
    </motion.button>
  );
}
