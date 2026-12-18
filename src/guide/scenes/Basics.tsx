import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { LeadCircle } from '../../screen/LeadCircle';
import { Player } from '../../screen/Hero';
import type { Chat } from '../../chat/useChat';
import { Face, Noto, Pop, useScene } from '../kit';

const R = 136;
/* clockwise from the foot of the ring: up the left side, down the right */
const half = (from: number, to: number) => `M160 ${from} A${R} ${R} 0 0 1 160 ${to}`;

export function Opponents() {
  const reduced = useReducedMotion();
  const done = useScene([2200]);
  const draw = (delay: number) => ({ initial: { pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: reduced ? 0 : 0.8, delay: reduced ? 0 : delay, ease: 'linear' as const, opacity: { duration: 0.01, delay: reduced ? 0 : delay } } });
  const run = { duration: reduced ? 0 : 1.6, delay: reduced ? 0 : 0.6, ease: 'linear' as const };
  return (
    <div className="g-mid">
      <div className="g-dial">
        <svg viewBox="0 0 320 320" width="320" height="320" fill="none" strokeWidth="16" strokeLinecap="round" aria-hidden>
          <circle cx="160" cy="160" r={R} stroke="var(--bg-card)" />
          <motion.path d={half(160 + R, 160 - R)} stroke="var(--you)" {...draw(0.6)} />
          <motion.path d={half(160 - R, 160 + R)} stroke="var(--opp)" {...draw(1.4)} />
        </svg>
        <div className="g-duo">
          {(['you', 'opp'] as const).map((side) => (
            <Pop key={side} className={`g-player side-${side}`} from={{ opacity: 0, x: side === 'you' ? -120 : 120 }}>
              <Face side={side} size={80} />
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
            </Pop>
          ))}
        </div>
        {/* the sun runs the ring and arrives as the moon */}
        <motion.span className="g-orbit" initial={{ rotate: reduced ? 540 : 180 }} animate={{ rotate: 540 }} transition={run}>
          <motion.span initial={{ rotate: reduced ? -540 : -180 }} animate={{ rotate: -540 }} transition={run}>
            <Noto key={done} char={done ? '🌛' : '🌞'} size={32} />
          </motion.span>
        </motion.span>
        <span className="g-chip is-start">12:00 AM</span>
        <span className="g-chip is-end">11:59 PM</span>
      </div>
    </div>
  );
}

/* the live screen's own podium */
const quiet = { arrival: undefined, delivery: undefined, play: () => {} } as unknown as Chat;

export function Winner() {
  return (
    <div className="g-fill">
      <div className="g-podiums">
        <div className="stage">
          <Player side="You" points={794} height={168} leader chat={quiet} badge="corner" onOpen={() => {}} />
          <Player side="Opponent" points={647} height={136} leader={false} chat={quiet} badge="corner" onOpen={() => {}} />
        </div>
      </div>
      <Pop delay={1.2} className="g-trophy" from={{ opacity: 0, y: -80 }}>
        <Noto char="🏆" size={56} />
      </Pop>
      <motion.div className="g-lead" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...timing.spring, delay: 1.6 }}>
        <LeadCircle leader="You" gap={147} onPrize={() => {}} />
      </motion.div>
    </div>
  );
}

const ways = [
  { name: 'Community', icon: '🌍', chips: ['At your level', 'Once a week', 'Booster Card'] },
  { name: 'Friendly', icon: '🫶', chips: ['Invite anyone', 'Once a day', 'Bragging rights'] },
];

export function Ways() {
  return (
    <div className="g-mid">
      <div className="g-ways">
        {ways.map((way, i) => (
          <div key={way.name}>
            <Pop delay={0.2 + i * 0.4} className={`g-way is-${i}`} from={{ opacity: 0, rotateY: -90 }}>
              <Noto char={way.icon} size={64} still={0.5} />
              <b>{way.name}</b>
              {way.chips.map((chip) => (
                <span key={chip}>{chip}</span>
              ))}
            </Pop>
            {i === 0 && (
              <Pop delay={1.4} className="g-booster" from={{ opacity: 0, y: -48 }}>
                <img src="/assets/booster-card.png" alt="Booster Card" />
              </Pop>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
