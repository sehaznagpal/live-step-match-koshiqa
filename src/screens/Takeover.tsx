import { useContext, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { takeover } from '../motion';
import { ShoeIcon } from '../components/atoms';
import { FireContext } from '../components/fire';
import { ShoeVariantContext, takeoverEffects } from '../components/variants';

// Positions from Figma "motion / 2× takeover" (Burst). The shoe starts and ends at the Shoe button.
const shoeAtCentre = { x: 0, y: 0, scale: 1 };
const shoeAtButton = { x: 0, y: 452, scale: 58 / 140 };

export function Takeover({ onCovered, onDone }: { onCovered: () => void; onDone: () => void }) {
  const [phase, setPhase] = useState<'burst' | 'settle'>('burst');
  const fire = useContext(FireContext);
  const variant = useContext(ShoeVariantContext)?.takeover;
  const Effect = variant && takeoverEffects[variant];
  const pop = variant === 'edges';
  const callbacks = useRef({ onCovered, onDone });
  callbacks.current = { onCovered, onDone };

  useEffect(() => {
    const ms = (s: number) => s * 1000;
    const timers = [
      // Switch the live screen to boosted while it is hidden.
      setTimeout(() => callbacks.current.onCovered(), ms(takeover.enter)),
      setTimeout(() => setPhase('settle'), ms(takeover.enter + takeover.hold)),
      setTimeout(() => callbacks.current.onDone(), ms(takeover.enter + takeover.hold + takeover.exit)),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const settling = phase === 'settle';
  const transition = { duration: settling ? takeover.exit : takeover.enter, ease: takeover.ease };
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: settling ? 0 : 1 },
    transition,
  };

  return (
    <div className="takeover" role="status">
      <motion.div className="takeover-backdrop" {...fade} />
      {Effect && <Effect />}
      {/* v3 has no flame behind the Shoe. */}
      {!fire && (
        <motion.svg className="takeover-flame" viewBox="0 0 150 200" width="150" height="200" {...fade} aria-hidden>
          <use href="/assets/takeover-flame.svg#glow" width="150" height="200" />
        </motion.svg>
      )}
      <motion.div
        className="takeover-shoe"
        initial={pop ? { ...shoeAtCentre, scale: 0.3, opacity: 0 } : shoeAtButton}
        animate={settling ? { ...shoeAtButton, opacity: 1 } : { ...shoeAtCentre, opacity: 1 }}
        transition={transition}
      >
        <ShoeIcon size={140} />
      </motion.div>
      <motion.div {...fade}>
        <p className="takeover-title">2× ACTIVE</p>
        <p className="takeover-sub">Every step counts double while your Shoe is live.</p>
      </motion.div>
    </div>
  );
}
