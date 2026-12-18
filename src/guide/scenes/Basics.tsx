import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { guide as timing } from '../../motion';
import { Player } from '../../screen/Hero';
import type { Chat } from '../../chat/useChat';
import { Callout, Marker } from '../callouts';
import { Face, Icon, Ring, Scene, useBeats } from '../kit';

const marks = ['6 AM', '12 PM', '6 PM'];

export function Opponents() {
  const reduced = !!useReducedMotion();
  const at = useBeats([600, 3600, 1100]);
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
          <b key={mark} className={`g-mark-${i + 1}`}>
            {mark}
          </b>
        ))}
        <motion.span className="g-hand" style={{ rotate: hand }} />
        <span className="g-pin" />
        <Marker n={1} at={at} x={176} y={10}>
          <Icon d="clock" size={16} />
          Starts 12 AM
        </Marker>
        <Marker n={3} at={at} x={51} y={10}>
          <Icon d="clock" size={16} />
          Ends 11:59 PM
        </Marker>
      </div>
      <div className="g-duo">
        {(['you', 'opp'] as const).map((side, i) => (
          <div key={side} className={`g-player side-${side}${run ? '' : ' is-waiting'}`} style={{ transitionDelay: `${i * timing.stagger}s` }}>
            <Face side={side} size={56} />
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </div>
        ))}
        <Callout n={2} at={at} delay={0.3} from={[[68, 28], [188, 28]]} to={[128, 28]} bend="h" />
        <Marker n={2} at={at} delay={0.66} x={128} y={28}>
          Both walk
        </Marker>
      </div>
    </Scene>
  );
}

/* the live screen's own podium */
const quiet = { arrival: undefined, delivery: undefined, play: () => {} } as unknown as Chat;

export function Winner() {
  const at = useBeats([1200, 1200, 1400]);
  return (
    <Scene>
      <div className="g-podiums">
        <div className="stage">
          <Player side="You" points={794} height={184} leader chat={quiet} badge="corner" onOpen={() => {}} />
          <Player side="Opponent" points={647} height={120} leader={false} chat={quiet} badge="corner" onOpen={() => {}} />
        </div>
        <Callout n={1} at={at} delay={0.9} from={[[12, 128]]} to={[36, -42]} tone="you">
          Steps earn points
        </Callout>
        <Callout n={2} at={at} from={[[112, 128]]} to={[140, 30]} tone="you">
          Taller is ahead
        </Callout>
        <Callout n={3} at={at} from={[[124, 142], [156, 204]]} to={[140, 320]} bend="curve" place="down">
          147 points apart
        </Callout>
      </div>
    </Scene>
  );
}

const ways = [
  { name: 'Community', icon: 'people' as const, facts: [['Matched', 'At your level'], ['How often', 'Once a week']], prize: 'Booster Card' },
  { name: 'Friendly', icon: 'link' as const, facts: [['Matched', 'Invite a friend'], ['How often', 'Once a day']], prize: 'Bragging rights' },
];

export function Ways() {
  const at = useBeats([800, 800, 900]);
  return (
    <Scene>
      <div className="g-ways">
        {ways.map((way, i) => (
          <div key={way.name} className="g-column">
            <div className={`g-way${at >= i ? '' : ' is-waiting'}`}>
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
            {/* the prize waits behind its card, then drops out from under it */}
            <motion.div className="g-prize" initial={false} animate={at >= 2 ? { y: 0, opacity: 1 } : { y: '-104%', opacity: 0 }} transition={{ y: timing.spring, opacity: { duration: 0.01 } }}>
              {i ? (
                <span className="g-brag">
                  <Icon d="trophy" size={32} />
                  {way.prize}
                </span>
              ) : (
                <img src="/assets/booster-card.png" alt={way.prize} />
              )}
            </motion.div>
          </div>
        ))}
        <Callout n={3} at={at} delay={0.5} from={[[67, 282], [213, 282]]} to={[140, 302]} place="down">
          Prizes
        </Callout>
      </div>
    </Scene>
  );
}
