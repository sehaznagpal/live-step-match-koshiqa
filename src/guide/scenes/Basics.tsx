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
  return (
    <Scene>
      <div className="g-clock">
        <span className="g-rim" />
        <Ring size={184} thick={8} color="color-mix(in srgb, var(--text-primary) 60%, var(--bg-card))" sweep={360} progress={day} />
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
        <Callout n={1} at={at} from={[[119, 24]]} to={[146, -18]}>
          <Icon d="clock" size={16} />
          Starts 12 AM
        </Callout>
        <Callout n={3} at={at} from={[[113, 24]]} to={[86, -18]} place="left">
          <Icon d="clock" size={16} />
          Ends 11:59 PM
        </Callout>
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
        {/* from the top of each avatar and its name */}
        <Callout n={1} at={at} from={[[62, -28], [218, 36]]} to={[140, -46]} place="up">
          Steps earn points
        </Callout>
        <Callout n={2} at={at} from={[[112, 128]]} to={[156, 34]} place="up" tone="you">
          Taller is ahead
        </Callout>
        <Callout n={3} at={at} from={[[62, 299], [218, 299]]} to={[140, 317]} place="down">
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
