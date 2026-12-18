import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { SyncLabel } from '../../components/atoms';
import { Flap } from '../../chat/Delivery';
import { Emoji } from '../../chat/Emoji';
import { Speech } from '../../chat/Speech';
import type { Arrival, Chat } from '../../chat/useChat';
import { Face, fmt, Icon, KeyPoint, LiveLook, Pop, Ripple, Scene, useBeats, useCount } from '../kit';

export function Sync() {
  const at = useBeats([1200, 1000, 1200]);
  const lit = at >= 1;
  const jumped = at >= 2;
  /* one number for each player, shown on the phone and on the scoreboard */
  const mine = fmt(12840);
  const theirs = fmt(useCount(jumped ? 15650 : 10650));
  return (
    <Scene beats={['Offline 2h', 'Opens app', 'Score jumps']} at={at}>
      <div className="g-phones">
        {(['you', 'opp'] as const).map((side) => (
          <div key={side} className={`g-phone side-${side}`}>
            <header>
              <i />
              Step Match
            </header>
            <strong>{side === 'you' ? mine : theirs}</strong>
            <small>steps</small>
            {side === 'opp' && <motion.i className="g-dim" initial={false} animate={{ opacity: lit ? 0 : 0.8 }} transition={timing.enter} />}
            <b>{side === 'you' ? 'Your phone' : lit ? 'Saksham’s phone' : 'Last opened 2h ago'}</b>
          </div>
        ))}
      </div>
      {at === 1 && <motion.span className="g-pulse" initial={{ x: 80, y: -56, opacity: 1 }} animate={{ x: 0, y: 24, opacity: [1, 1, 0] }} transition={{ duration: 0.8, delay: 0.2 }} />}
      <div className="g-mini">
        {(['you', 'opp'] as const).map((side) => (
          <p key={side} className={`side-${side}`}>
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
            <SyncLabel status={side === 'you' || jumped ? 'Live' : 'Stale'} label={side === 'you' ? 'Live' : jumped ? 'Just now' : 'Synced 2h ago'} />
            <strong>{side === 'you' ? mine : theirs}</strong>
          </p>
        ))}
      </div>
      <KeyPoint line="A quiet opponent isn’t always a slow one." show={at === 3} delay={0.3} />
    </Scene>
  );
}

/* 6 AM to 5 PM; the last hours haven't synced on their side */
const hours = ['you', 'you', 'opp', 'opp', 'opp', 'you', 'opp', 'you', 'opp', 'you', 'none', 'none'] as const;
const ONE_PM = 7;

export function Pace() {
  const at = useBeats([1500, 1200]);
  return (
    <Scene beats={['Hours fill in', 'Tap one']} at={at}>
      <div className="g-card is-pace">
        <div className="g-tiles">
          {hours.map((who, i) => (
            <span key={i}>
              <Pop className={`g-hour is-${who}${at >= 1 && i === ONE_PM ? ' is-picked' : ''}`} delay={i * timing.stagger} from={{ opacity: 0, scale: 0.6 }}>
                {who === 'none' ? '–' : ''}
              </Pop>
              {at === 1 && i === ONE_PM && <Ripple x="50%" y="50%" />}
              {i % 3 === 1 && <small>{['', '7a', '', '', '10a', '', '', '1p', '', '', '4p'][i]}</small>}
            </span>
          ))}
        </div>
        <p className={`g-picked${at >= 2 ? '' : ' is-waiting'}`}>
          1 PM · <b>you +300 steps</b>
        </p>
        <ul className="g-keys">
          <li className="is-you">You won</li>
          <li className="is-opp">They won</li>
          <li className="is-none">Not synced</li>
        </ul>
      </div>
    </Scene>
  );
}

const still = { play: () => {} };
const REACTIONS = ['👏', '😂', '💪'];

/* the chosen message style, played by the live screen's own chat on a copy of its landmarks */
export function ChatScene() {
  const { chatStyle } = useContext(LiveLook);
  const reduced = !!useReducedMotion();
  const at = useBeats([1800, 2200, 800]);
  const screen = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => setReady(true), []);
  const [travelled, setTravelled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTravelled(true), 900);
    return () => clearTimeout(timer);
  }, []);
  const phase = chatStyle === 'envelope' && !travelled && !reduced ? 'travel' : 'speak';
  const over = chatStyle === 'speak' ? 'Opponent' : 'You';
  const arrival = { id: 1, from: 'opp', side: 'Opponent', over, text: 'Not over yet', emoji: false, phase, style: chatStyle } as Arrival;
  return (
    <Scene beats={['They message', 'You react', 'It waits for them']} at={at}>
      <div className="g-chat" ref={screen}>
        <div className="scroller" />
        <div className="top-bar" />
        <div className="hero">
          {(['you', 'opp'] as const).map((side) => (
            <div key={side} className={`player side-${side}`}>
              <span className="hero-avatar">
                <Face side={side} size={96} />
                {side === 'opp' && at >= 2 && (
                  <Pop className="g-envelope" from={{ opacity: 0, scale: 0.6 }}>
                    <span className="chat-docked side-you">
                      <Flap open={false} />
                    </span>
                  </Pop>
                )}
              </span>
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
              {side === 'you' &&
                at === 1 &&
                REACTIONS.map((char, i) => (
                  <motion.span key={char} className="g-reaction" initial={{ opacity: 0, x: (i - 1) * 28, y: 0 }} animate={{ opacity: [0, 1, 1, 0], y: -96 }} transition={{ duration: 1.4, delay: i * 0.24, ease: 'easeOut' }}>
                    <Emoji char={char} size={20} play={1} />
                  </motion.span>
                ))}
            </div>
          ))}
        </div>
        <span className="chat-button" />
        {ready && <Speech chat={{ ...still, arrival } as unknown as Chat} screen={screen} collapsed={false} docked={false} onOpen={() => {}} />}
      </div>
    </Scene>
  );
}

export function Results() {
  const reduced = !!useReducedMotion();
  const at = useBeats([900, 1100, 900]);
  const won = at >= 2;
  return (
    <Scene beats={['Verifying', 'Both synced', 'Result']} at={at}>
      <div className="g-versus">
        {(['you', 'opp'] as const).map((side, i) => (
          <span key={side} className={`g-racer side-${side}`} style={{ order: i * 2 }}>
            <Face side={side} size={80} />
            {at >= 1 && (
              <Pop className="g-synced" delay={i * 0.4} from={{ opacity: 0, scale: 0.6 }}>
                <Icon d="check" size={16} />
              </Pop>
            )}
          </span>
        ))}
        <p className={`g-verifying${won ? ' is-waiting' : ''}`}>
          <i />
          Verifying step count
        </p>
      </div>
      <motion.div className="g-result" initial={false} animate={won ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }} transition={timing.spring}>
        <b>You won</b>
        <span>794 – 647</span>
        {won && !reduced && (
          <span className="g-confetti" aria-hidden>
            {Array.from({ length: 24 }, (_, i) => {
              const a = (i / 24) * Math.PI * 2;
              return <motion.i key={i} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(a) * (96 + (i % 3) * 24), y: Math.sin(a) * (80 + (i % 3) * 24) + 32, opacity: 0, rotate: 180 }} transition={{ duration: 1.2, ease: 'easeOut' }} />;
            })}
          </span>
        )}
      </motion.div>
    </Scene>
  );
}
