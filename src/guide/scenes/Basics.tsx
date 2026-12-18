import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Player } from '../../screen/Hero';
import type { Chat } from '../../chat/useChat';
import { Face, Icon, Ring, Scene, Callout, useBeats } from '../kit';

const marks = ['12 AM', '6 AM', '12 PM', '6 PM'];

export function Opponents() {
  const reduced = !!useReducedMotion();
  const at = useBeats([600, 3300, 400]);
  /* one value turns the hand and fills both halves behind it */
  const day = useMotionValue(reduced ? 1 : 0);
  const run = at >= 1;
  useEffect(() => {
    if (reduced || !run) return;
    const play = animate(day, 1, { duration: 2.4, delay: 0.8, ease: 'easeInOut' });
    return () => play.stop();
  }, [run]);
  const hand = useTransform(day, (p) => p * 360);
  const first = useTransform(day, (p) => Math.min(1, p * 2));
  const second = useTransform(day, (p) => Math.max(0, p * 2 - 1));
  return (
    <Scene>
      <div className="g-clock">
        <span className="g-rim" />
        <Ring size={184} thick={8} color="var(--you)" sweep={180} progress={first} />
        <Ring size={184} thick={8} color="var(--opp)" start={180} sweep={180} progress={second} />
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className={`g-tick${i % 6 ? '' : ' is-long'}`} style={{ rotate: `${i * 15}deg` }} />
        ))}
        {marks.map((mark, i) => (
          <b key={mark} className={`g-mark-${i}`}>
            {mark}
          </b>
        ))}
        <motion.span className="g-hand" style={{ rotate: hand }} />
        <span className="g-pin" />
        <Callout n={1} at={at} x={181} y={51} dir="right" len={8}>
          Starts
          <br />
          12 AM
        </Callout>
        <Callout n={3} at={at} x={51} y={51} dir="left" len={8}>
          Ends
          <br />
          11:59 PM
        </Callout>
      </div>
      <div className="g-duo">
        {(['you', 'opp'] as const).map((side, i) => (
          <div key={side} className={`g-player side-${side}${run ? '' : ' is-waiting'}`} style={{ transitionDelay: `${i * timing.stagger}s` }}>
            <Face side={side} size={56} />
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </div>
        ))}
        <Callout n={2} at={at} x={200} y={28} dir="right" len={8}>
          Both
          <br />
          walk
        </Callout>
      </div>
    </Scene>
  );
}

/* the live screen's own podium */
const quiet = { arrival: undefined, delivery: undefined, play: () => {} } as unknown as Chat;

export function Winner() {
  const at = useBeats([900, 1400, 500]);
  return (
    <Scene>
      <div className="g-podiums">
        <div className="stage">
          <Player side="You" points={794} height={at >= 1 ? 184 : 80} leader chat={quiet} badge="corner" onOpen={() => {}} />
          <Player side="Opponent" points={647} height={at >= 1 ? 120 : 80} leader={false} chat={quiet} badge="corner" onOpen={() => {}} />
        </div>
        <Callout n={1} at={at} x={62} y={-14} dir="up" len={8}>
          Steps earn points
        </Callout>
        <Callout n={2} at={at} x={218} y={46} dir="up" len={30}>
          Taller is ahead
        </Callout>
      </div>
      <div className={`g-apart${at >= 2 ? '' : ' is-waiting'}`}>
        <i />
        <span>147 points apart</span>
        <i />
      </div>
    </Scene>
  );
}

const ways = [
  { name: 'Community', icon: 'people' as const, facts: [['Matched', 'At your level'], ['How often', 'Once a week']], prize: 'Booster Card' },
  { name: 'Friendly', icon: 'link' as const, facts: [['Matched', 'Invite a friend'], ['How often', 'Once a day']], prize: 'Bragging rights' },
];

export function Ways() {
  const at = useBeats([900, 900, 900]);
  return (
    <Scene>
      <div className="g-ways">
        {ways.map((way, i) => (
          <div key={way.name} className={`g-way${at >= i ? '' : ' is-waiting'}`}>
            <span className="g-circle">
              <Icon d={way.icon} />
            </span>
            <b>{way.name}</b>
            <dl>
              {way.facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {ways.map((way, i) => (
          <div key={way.prize} className={`g-prize${at >= 2 ? ' is-in' : ''}`}>
            <Callout n={3} at={at} x="50%" y={0} dir="up" len={8}>
              Prize
            </Callout>
            {i ? (
              <span className="g-brag">
                <Icon d="trophy" size={16} />
                {way.prize}
              </span>
            ) : (
              <img src="/assets/booster-card.png" alt={way.prize} />
            )}
          </div>
        ))}
      </div>
    </Scene>
  );
}
