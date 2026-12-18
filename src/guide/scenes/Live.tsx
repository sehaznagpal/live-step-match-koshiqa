import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { SyncLabel } from '../../components/atoms';
import { Emoji } from '../../chat/Emoji';
import { Callout, Face, fmt, Icon, Pop, Scene, useBeats, useCount } from '../kit';

export function Sync() {
  const at = useBeats([1200, 1000, 1200]);
  const lit = at >= 1;
  const jumped = at >= 2;
  /* one number for each player, shown on the phone and on the scoreboard */
  const mine = fmt(12840);
  const theirs = fmt(useCount(jumped ? 15650 : 10650));
  return (
    <Scene tip={{ line: 'A quiet opponent isn’t always a slow one.', show: at === 3, delay: 0.3 }}>
      <div className="g-phones">
        {(['you', 'opp'] as const).map((side) => (
          <div key={side} className={`side-${side}`}>
            <b>{side === 'you' ? 'Your phone' : 'Saksham’s phone'}</b>
            <div className="g-phone">
              <strong>{side === 'you' ? mine : theirs}</strong>
              <small>{side === 'opp' && !lit ? 'Last opened 2h ago' : 'steps'}</small>
              {side === 'opp' && <motion.i className="g-dim" initial={false} animate={{ opacity: lit ? 0 : 0.6 }} transition={timing.enter} />}
            </div>
            {side === 'opp' && (
              <>
                <Callout n={1} at={at} x="50%" y={-4} dir="up" len={8}>
                  Offline 2h
                </Callout>
                <Callout n={2} at={at} x="50%" y="100%" dir="down" len={12}>
                  Opens app
                </Callout>
              </>
            )}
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
        <Callout n={3} at={at} x="80%" y="100%" dir="down" len={12}>
          Score jumps
        </Callout>
      </div>
    </Scene>
  );
}

/* 6 AM to 5 PM; the last hours haven't synced on their side */
const hours = ['you', 'you', 'opp', 'opp', 'opp', 'you', 'opp', 'you', 'opp', 'you', 'none', 'none'] as const;

export function Pace() {
  const at = useBeats([1500, 800]);
  return (
    <Scene>
      <div className="g-card is-pace">
        <div className="g-tiles">
          <Callout n={1} at={at} x="25%" y={0} dir="up" len={12}>
            Hours fill in
          </Callout>
          {hours.map((who, i) => (
            <span key={i}>
              <Pop className={`g-hour is-${who}`} delay={i * timing.stagger} from={{ opacity: 0, scale: 0.6 }}>
                {who === 'none' ? '–' : ''}
              </Pop>
              {i % 3 === 1 && <small>{['', '7a', '', '', '10a', '', '', '1p', '', '', '4p'][i]}</small>}
            </span>
          ))}
        </div>
        <ul className="g-keys">
          <li className="is-you">You won</li>
          <li className="is-opp">They won</li>
          <li className="is-none">Not synced</li>
          <Callout n={2} at={at} x="50%" y="calc(100% + 4px)" dir="down" len={12}>
            Who won what
          </Callout>
        </ul>
      </div>
    </Scene>
  );
}

/* emoji floating up out of each avatar in turn */
const floats = [
  ['😂', 'opp'],
  ['👏', 'you'],
  ['👏', 'opp'],
  ['😂', 'you'],
  ['😂', 'opp'],
  ['👏', 'you'],
] as const;

export function ChatScene() {
  const reduced = !!useReducedMotion();
  /* the emoji, then each message after its typing dots */
  const at = useBeats([1800, 800, 700, 800]);
  const messages = [
    { side: 'opp', text: 'Not over yet', from: 1 },
    { side: 'you', text: 'Catch me if you can', from: 3 },
  ];
  return (
    <Scene>
      <div className="g-pair">
        {(['opp', 'you'] as const).map((side) => (
          <div key={side} className={`g-player side-${side}`}>
            <Face side={side} size={56} />
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </div>
        ))}
        {!reduced &&
          floats.map(([char, side], i) => (
            <motion.span key={i} className={`g-float is-${side}`} initial={{ opacity: 0, y: 0, x: ((i >> 1) - 1) * 16 }} animate={{ opacity: [0, 1, 1, 0], y: -56 }} transition={{ duration: 1.2, delay: i * 0.25, ease: 'easeOut' }}>
              <Emoji char={char} size={20} play={1} />
            </motion.span>
          ))}
        <Callout n={1} at={at} x={172} y={28} dir="right" len={8}>
          Reactions
        </Callout>
        <Callout n={2} at={at} x={0} y={28} dir="left" len={8}>
          Quick
          <br />
          chat
        </Callout>
      </div>
      <div className="g-talk">
        {messages.map((m) => (
          <div key={m.side} className={`side-${m.side}`}>
            {at >= m.from && (
              <Pop key={at > m.from ? 'text' : 'dots'} from={{ opacity: 0, y: 8 }}>
                {at > m.from ? (
                  <p className="chat-pill">{m.text}</p>
                ) : (
                  <p className="chat-pill g-dots" aria-label="Typing">
                    <i />
                    <i />
                    <i />
                  </p>
                )}
              </Pop>
            )}
          </div>
        ))}
      </div>
    </Scene>
  );
}

const outcomes = [
  ['Win', 'trophy'],
  ['Loss', 'cross'],
  ['Draw', 'equal'],
] as const;

export function Results() {
  const at = useBeats([900, 1100, 900, 900]);
  return (
    <Scene>
      <div className="g-versus">
        {(['you', 'opp'] as const).map((side, i) => (
          <span key={side} className={`g-racer side-${side}`}>
            <Face side={side} size={72} />
            {at >= 1 && (
              <Pop className="g-synced" delay={i * 0.4} from={{ opacity: 0, scale: 0.6 }}>
                <Icon d="check" size={16} />
              </Pop>
            )}
          </span>
        ))}
        <Callout n={2} at={at} x={0} y={36} dir="left" len={8}>
          Both
          <br />
          sync
        </Callout>
      </div>
      <p className="g-verifying">
        <i />
        Verifying step count
        <Callout n={3} at={at} x="100%" y="50%" dir="right" len={8}>
          Steps
          <br />
          verified
        </Callout>
      </p>
      <div className="g-outcomes">
        {outcomes.map(([name, icon], i) => (
          <motion.div key={name} initial={false} animate={at >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ ...timing.enter, delay: at >= 2 ? i * 0.12 : 0 }}>
            <Icon d={icon} />
            {name}
          </motion.div>
        ))}
        <Callout n={4} at={at} x="50%" y="100%" dir="down" len={12}>
          Win, loss or draw
        </Callout>
      </div>
    </Scene>
  );
}
