import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { LeadCircle } from '../../screen/LeadCircle';
import { Player } from '../../screen/Hero';
import type { Chat } from '../../chat/useChat';
import { Caption, Face, Icon, Pop, useBeats } from '../kit';

const R = 136;
/* clockwise from the foot of the ring: up the left side, down the right */
const half = (from: number, to: number) => `M160 ${from} A${R} ${R} 0 0 1 160 ${to}`;

export function Opponents() {
  const reduced = !!useReducedMotion();
  const at = useBeats([900, 2400]);
  const run = at >= 1;
  const sweep = { duration: reduced ? 0 : 1.6, ease: 'linear' as const };
  const draw = (i: number) => ({
    initial: { pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 },
    animate: run ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { duration: sweep.duration / 2, delay: reduced ? 0 : (i * sweep.duration) / 2, ease: 'linear' as const, opacity: { duration: 0.01, delay: reduced ? 0 : (i * sweep.duration) / 2 } },
  });
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Two walkers', '12 AM to 11:59 PM']} />
      <div className="g-dial">
        <svg viewBox="0 0 320 320" width="320" height="320" fill="none" strokeWidth="16" strokeLinecap="round" aria-hidden>
          <circle cx="160" cy="160" r={R} stroke="var(--bg-card)" />
          <motion.path d={half(160 + R, 160 - R)} stroke="var(--you)" {...draw(0)} />
          <motion.path d={half(160 - R, 160 + R)} stroke="var(--opp)" {...draw(1)} />
        </svg>
        <div className="g-duo">
          {(['you', 'opp'] as const).map((side, i) => (
            <Pop key={side} className={`g-player side-${side}`} delay={i * timing.stagger} from={{ opacity: 0, x: i ? 40 : -40 }}>
              <Face side={side} size={80} />
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
            </Pop>
          ))}
        </div>
        {/* the clock hand only crosses the ring, never the two inside it */}
        <motion.span className="g-hand-sweep" initial={{ rotate: reduced ? 540 : 180 }} animate={{ rotate: run ? 540 : 180 }} transition={sweep}>
          <i />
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
  const at = useBeats([1400, 900]);
  return (
    <div className="g-fill">
      <Caption at={at} beats={['Points count up', 'Taller is ahead', 'By this much']} />
      <div className="g-podiums">
        <div className="stage">
          <Player side="You" points={794} height={168} leader chat={quiet} badge="corner" onOpen={() => {}} />
          <Player side="Opponent" points={647} height={136} leader={false} chat={quiet} badge="corner" onOpen={() => {}} />
        </div>
      </div>
      {at >= 1 && (
        <Pop className="g-winning" from={{ opacity: 0, scale: 0.8 }}>
          Winning
        </Pop>
      )}
      {at >= 2 && (
        <Pop className="g-lead" from={{ opacity: 0, scale: 0.8 }}>
          <LeadCircle leader="You" gap={147} onPrize={() => {}} />
        </Pop>
      )}
    </div>
  );
}

const ways = [
  { name: 'Community', icon: 'people' as const, chips: ['At your level', 'Once a week', 'Booster Card'] },
  { name: 'Friendly', icon: 'link' as const, chips: ['Invite anyone', 'Once a day', 'Bragging rights'] },
];

export function Ways() {
  const at = useBeats([900, 900, 800]);
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Community', 'Friendly', 'The reward']} />
      <div className="g-ways">
        {ways.map((way, i) => (
          <div key={way.name}>
            {at >= i && (
              <Pop className={`g-way is-${i}`}>
                <span className="g-circle">
                  <Icon d={way.icon} size={28} />
                </span>
                <b>{way.name}</b>
                {way.chips.map((chip) => (
                  <span key={chip} className="g-fact">
                    {chip}
                  </span>
                ))}
              </Pop>
            )}
            {i === 0 && at >= 2 && (
              <Pop className="g-booster" from={{ opacity: 0, y: -48 }}>
                <img src="/assets/booster-card.png" alt="Booster Card" />
              </Pop>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
