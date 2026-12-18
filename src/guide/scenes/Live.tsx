import { motion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { SyncLabel } from '../../components/atoms';
import { Emoji } from '../../chat/Emoji';
import { Face, fmt, Icon, KeyPoint, Pop, Scene, useBeats, useCount } from '../kit';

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
          <div key={side} className={`side-${side}`}>
            <b>{side === 'you' ? 'Your phone' : 'Saksham’s phone'}</b>
            <div className="g-phone">
              <strong>{side === 'you' ? mine : theirs}</strong>
              <small>{side === 'opp' && !lit ? 'Last opened 2h ago' : 'steps'}</small>
              {side === 'opp' && <motion.i className="g-dim" initial={false} animate={{ opacity: lit ? 0 : 0.6 }} transition={timing.enter} />}
            </div>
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

export function Pace() {
  const at = useBeats([1500, 800]);
  return (
    <Scene beats={['Hours fill in', 'Who won what']} at={at}>
      <div className="g-card is-pace">
        <div className="g-tiles">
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
        </ul>
      </div>
    </Scene>
  );
}

/* a plain conversation: Saksham on the left, you on the right, a reaction rising by each */
export function ChatScene() {
  const at = useBeats([1200, 1200, 1400]);
  return (
    <Scene beats={['They message', 'You reply', 'Reactions']} at={at}>
      <div className="g-talk">
        {(['opp', 'you'] as const).map((side, i) => (
          <div key={side} className={`side-${side}${at >= i ? '' : ' is-waiting'}`}>
            <Face side={side} size={40} />
            <p className="chat-pill">{side === 'opp' ? 'Not over yet' : 'Catch me if you can'}</p>
          </div>
        ))}
        <div className="g-reactions">
          {[
            ['😂', 'opp'],
            ['👏', 'you'],
          ].map(([char, side], i) => (
            <motion.span key={char} className={`is-${side}`} initial={false} animate={at >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }} transition={{ ...timing.enter, delay: at >= 2 ? (1 - i) * 0.5 : 0 }}>
              {at >= 2 && <Emoji char={char} size={20} play={1} />}
            </motion.span>
          ))}
        </div>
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
  const at = useBeats([900, 1100, 900]);
  return (
    <Scene beats={['Verifying', 'Both synced', 'Outcomes']} at={at}>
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
      </div>
      <p className="g-verifying">
        <i />
        Verifying step count
      </p>
      <div className="g-outcomes">
        {outcomes.map(([name, icon], i) => (
          <motion.div key={name} initial={false} animate={at >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ ...timing.enter, delay: at >= 2 ? i * 0.12 : 0 }}>
            <Icon d={icon} />
            {name}
          </motion.div>
        ))}
      </div>
    </Scene>
  );
}
