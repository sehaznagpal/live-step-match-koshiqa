import { motion, useReducedMotion } from 'framer-motion';
import { sheet } from '../motion';
import { CountUp } from '../components/animated';
import { Button } from '../components/molecules';
import { stepCap } from './data';

const scatter = (i: number, seed: number) => ((i + 1) * seed) % 1;

export function CapReached({ onClose }: { onClose: () => void }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className="cap-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose}>
      <motion.div
        className="cap-card"
        role="dialog"
        aria-label="You maxed out your steps!"
        initial={{ scale: reduced ? 1 : 0.9 }}
        animate={{ scale: 1 }}
        transition={sheet.spring}
        onClick={(event) => event.stopPropagation()}
      >
        <span className="cap-art">
          {!reduced &&
            Array.from({ length: 12 }, (_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              const reach = 70 + scatter(i, 0.414) * 40;
              return (
                <motion.i
                  key={i}
                  style={{ rotate: (angle * 180) / Math.PI + 90 }}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
                  animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.75, opacity: [0, 1, 1, 0], scale: 1 }}
                  transition={{ duration: 1, delay: 0.15 + scatter(i, 0.271) * 0.15, ease: 'easeOut' }}
                />
              );
            })}
          <img src="/assets/torty-face.png" width={96} height={96} alt="" />
        </span>
        <strong className="cap-number">
          <CountUp value={stepCap} fromZero delay={0.15} duration={0.8} />
        </strong>
        <h2>You maxed out your steps!</h2>
        <p>That's the most that can count in one match. Keep moving through the day to grow your Spread score.</p>
        <Button label="Keep going" onClick={onClose} />
      </motion.div>
    </motion.div>
  );
}
