import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { SyncLabel } from '../../components/atoms';
import { Emoji } from '../../chat/Emoji';
import { Callout, Chip, Marker } from '../callouts';
import { Face, fmt, Icon, Pop, Scene, useBeats, useCount } from '../kit';

export function Sync() {
  const at = useBeats([1200, 1400, 1300]);
  const lit = at >= 1;
  const jumped = at >= 2;
  /* one number for each player, shown on the phone and on the scoreboard */
  const mine = fmt(12840);
  const theirs = fmt(useCount(jumped ? 15650 : 10650));
  return (
    <Scene tip={{ line: 'A quiet opponent isn’t always a slow one.', show: at === 3, delay: 0.3 }}>
      <div className="g-sync">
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
                <Marker n={1} at={at} x="50%" y={142}>
                  <Icon d={jumped ? 'sync' : 'clock'} size={16} />
                  {jumped ? 'App open' : 'Offline'}
                </Marker>
                <Callout n={2} at={at} from={[[108, 156]]} to={[86, 180]} place="left" tone="opp">
                  Opens the app
                </Callout>
              </>
            )}
          </div>
        ))}
      </div>
      {/* from his phone, past the pill, down to his row */}
      {at === 1 && <motion.span className="g-pulse" initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: 0, y: 170, opacity: [0, 1, 1, 0] }} transition={{ duration: 0.6, delay: 0.7, ease: timing.enter.ease, opacity: { duration: 0.6, delay: 0.7, times: [0, 0.1, 0.85, 1] } }} />}
      <div className="g-mini">
        {(['you', 'opp'] as const).map((side) => (
          <p key={side} className={`side-${side}`}>
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
            <SyncLabel status={side === 'you' || jumped ? 'Live' : 'Stale'} label={side === 'you' ? 'Live' : jumped ? 'Just now' : 'Synced 2h ago'} />
            <strong>{side === 'you' ? mine : theirs}</strong>
          </p>
        ))}
        <Callout n={3} at={at} delay={0.7} from={[[252, 62]]} to={[230, 96]} place="left" tone="opp">
          Score jumps
        </Callout>
      </div>
      </div>
    </Scene>
  );
}

/* 6 AM to 5 PM; the last hours haven't synced on their side */
const hours = ['you', 'you', 'opp', 'opp', 'opp', 'you', 'opp', 'you', 'opp', 'you', 'none', 'none'] as const;

export function Pace() {
  const at = useBeats([2000, 1200]);
  return (
    <Scene>
      <div className="g-card is-pace">
        <div className="g-tiles">
          <Callout n={1} at={at} delay={1.1} from={[[62, 8]]} to={[62, -34]} place="up">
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
      </div>
      <div className="g-anchor is-key">
        <ul className={`g-keys${at >= 1 ? ' is-in' : ''}`}>
          <li className="is-you">You won</li>
          <li className="is-opp">They won</li>
          <li className="is-none">Not synced</li>
        </ul>
        <Callout n={2} at={at} from={[[23, -52]]} to={[76, 48]} />
      </div>
    </Scene>
  );
}

/* emoji floating up out of each avatar in turn; the last one on each side stays */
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
  /* the emoji, each message after its typing dots, and only then the tags */
  const at = useBeats([2400, 800, 900, 800, 900]);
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
        {floats.map(([char, side], i) => {
          const stays = i >= floats.length - 2;
          if (reduced && !stays) return null;
          return (
            <motion.span key={i} className={`g-float is-${side}`} initial={reduced ? false : { opacity: 0, y: 0, x: stays ? 0 : ((i >> 1) - 0.5) * 24 }} animate={reduced ? { y: -32 } : stays ? { opacity: 1, y: -32 } : { opacity: [0, 1, 1, 0], y: -56 }} transition={{ duration: 1.1, delay: i * 0.2, ease: timing.enter.ease }}>
              <Emoji char={char} size={20} play={1} />
            </motion.span>
          );
        })}
        <Chip n={6} at={at} delay={0.3} x={204} y={-22} tail="down">
          Reactions
        </Chip>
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
      <div className="g-anchor is-head">
        <Chip n={6} at={at} delay={0.3} x={72} y={8} tail="up">
          Quick chat
        </Chip>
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
  const at = useBeats([1000, 1400, 1600, 1100]);
  return (
    <Scene className="is-results">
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
        <Callout n={2} at={at} delay={0.8} from={[[36, -2], [224, -2]]} to={[130, -26]} place="up">
          Both sync
        </Callout>
      </div>
      <p className="g-verifying">
        <i />
        Verifying step count
      </p>
      <div className="g-anchor is-verified">
        <Callout n={3} at={at} delay={0.3} from={[[104, -24]]} to={[122, 12]}>
          Steps verified
        </Callout>
      </div>
      <div className="g-outcomes">
        {outcomes.map(([name, icon], i) => (
          <motion.div key={name} initial={false} animate={at >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ ...timing.enter, delay: at >= 2 ? 0.8 + i * 0.12 : 0 }}>
            <Icon d={icon} />
            {name}
          </motion.div>
        ))}
        <span className="g-foot-anchor">
          <Callout n={4} at={at} delay={0.3} from={[[44, 0]]} to={[68, 26]}>
            Win, loss or draw
          </Callout>
        </span>
      </div>
    </Scene>
  );
}
