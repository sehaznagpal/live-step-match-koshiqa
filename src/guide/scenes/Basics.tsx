import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Player } from '../../screen/Hero';
import type { Chat } from '../../chat/useChat';
import { Face, Icon, Pop, Scene, useBeats } from '../kit';

const ticks = Array.from({ length: 12 }, (_, i) => i);

export function Opponents() {
  const reduced = !!useReducedMotion();
  const at = useBeats([900, 2600, 900]);
  /* one value drives the hands and both halves of the arc */
  const day = useMotionValue(reduced ? 1 : 0);
  const run = at >= 1;
  useEffect(() => {
    if (reduced || !run) return;
    const play = animate(day, 1, { duration: 2, delay: 0.4, ease: 'easeInOut' });
    return () => play.stop();
  }, [run]);
  const hour = useTransform(day, (p) => p * 720);
  const minute = useTransform(day, (p) => p * 1440);
  const first = useTransform(day, (p) => Math.min(1, p * 2));
  const second = useTransform(day, (p) => Math.max(0, p * 2 - 1));
  const shown = useTransform(second, (p) => (p > 0 ? 1 : 0));
  const begun = useTransform(first, (p) => (p > 0 ? 1 : 0));
  return (
    <Scene beats={['Day starts', 'Both walk', 'Day ends']} at={at}>
      <svg className="g-clock" viewBox="0 0 200 200" width="192" height="192" fill="none" strokeLinecap="round" aria-hidden>
        <circle cx="100" cy="100" r="96" fill="var(--bg-card)" stroke="var(--border-subtle)" />
        <motion.path d="M100 8a92 92 0 0 1 0 184" stroke="var(--you)" strokeWidth="8" style={{ pathLength: first, opacity: begun }} />
        <motion.path d="M100 192a92 92 0 0 1 0-184" stroke="var(--opp)" strokeWidth="8" style={{ pathLength: second, opacity: shown }} />
        {ticks.map((i) => (
          <line key={i} x1="100" y1="20" x2="100" y2={i % 3 ? 26 : 34} stroke="var(--text-primary)" strokeWidth={i % 3 ? 1.5 : 3} transform={`rotate(${i * 30} 100 100)`} />
        ))}
        <motion.g style={{ rotate: hour, originX: '100px', originY: '100px' }}>
          <line x1="100" y1="100" x2="100" y2="58" stroke="var(--text-primary)" strokeWidth="5" />
          <circle cx="100" cy="100" r="96" />
        </motion.g>
        <motion.g style={{ rotate: minute, originX: '100px', originY: '100px' }}>
          <line x1="100" y1="100" x2="100" y2="40" stroke="var(--text-primary)" strokeWidth="2.5" />
          <circle cx="100" cy="100" r="96" />
        </motion.g>
        <circle cx="100" cy="100" r="5" fill="var(--text-primary)" />
      </svg>
      <div className="g-duo">
        {(['you', 'opp'] as const).map((side, i) => (
          <div key={side} className={`g-player side-${side}${run ? '' : ' is-waiting'}`} style={{ transitionDelay: `${i * timing.stagger}s` }}>
            <Face side={side} size={56} />
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </div>
        ))}
      </div>
      <div className="g-ends">
        <span>Starts 12:00 AM</span>
        <span className={at >= 2 ? '' : 'is-waiting'}>Ends 11:59 PM</span>
      </div>
    </Scene>
  );
}

/* the live screen's own podium */
const quiet = { arrival: undefined, delivery: undefined, play: () => {} } as unknown as Chat;

export function Winner() {
  const at = useBeats([900, 900, 800]);
  return (
    <Scene beats={['Steps become points', 'Podiums grow', 'Gap shows']} at={at}>
      <div className="g-podiums">
        <div className="stage">
          <Player side="You" points={794} height={at >= 1 ? 168 : 72} leader chat={quiet} badge="corner" onOpen={() => {}} />
          <Player side="Opponent" points={647} height={at >= 1 ? 136 : 72} leader={false} chat={quiet} badge="corner" onOpen={() => {}} />
        </div>
      </div>
      <div className={`g-gap${at >= 2 ? '' : ' is-waiting'}`}>
        <i />
        <span>+147 ahead</span>
      </div>
    </Scene>
  );
}

const ways = [
  { name: 'Community', icon: 'people' as const, matched: 'At your level', often: 'Once a week' },
  { name: 'Friendly', icon: 'link' as const, matched: 'Invite a friend', often: 'Once a day' },
];

export function Ways() {
  const at = useBeats([900, 900, 1000]);
  return (
    <Scene beats={['Community', 'Friendly', 'Prizes']} at={at}>
      <div className="g-ways">
        {ways.map((way, i) => (
          <div key={way.name} className={`g-way${at >= i ? '' : ' is-waiting'}`}>
            <span className="g-circle">
              <Icon d={way.icon} />
            </span>
            <b>{way.name}</b>
            <p>
              <Icon d="target" size={16} />
              <span>
                <small>Matched</small>
                {way.matched}
              </span>
            </p>
            <p>
              <Icon d="calendar" size={16} />
              <span>
                <small>How often</small>
                {way.often}
              </span>
            </p>
            <p>
              <Icon d="gift" size={16} />
              <span>
                <small>Prize</small>
              </span>
            </p>
            {/* the two prizes arrive together, mirrored */}
            <div className="g-slot">
              {at >= 2 && (
                <Pop className={i ? 'g-badge' : 'g-booster'} from={{ opacity: 0, x: i ? 80 : -80 }}>
                  {i ? 'Bragging rights' : <img src="/assets/booster-card.png" alt="Booster Card" />}
                </Pop>
              )}
            </div>
          </div>
        ))}
      </div>
    </Scene>
  );
}
