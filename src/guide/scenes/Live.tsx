import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ScrollRootContext, SyncLabel } from '../../components/atoms';
import { PointsOverview } from '../../components/analytics';
import { Speech } from '../../chat/Speech';
import type { Arrival, Chat } from '../../chat/useChat';
import { Caption, Face, fmt, Icon, KeyPoint, LiveLook, Pop, Ripple, Tick, useBeats } from '../kit';

export function Sync() {
  const at = useBeats([1200, 1000, 1200]);
  const lit = at >= 1;
  const jumped = at >= 2;
  return (
    <div className="g-mid is-lifted">
      <Caption at={at} beats={['Last opened 2h ago', 'They open the app', 'Their score jumps']} />
      <div className="g-phones">
        <div className="g-phone side-you">
          <b>Your phone</b>
          <strong>
            <Tick from={12600} to={12840} />
          </strong>
          <small>steps</small>
        </div>
        <div className="g-phone side-opp">
          <b>Saksham’s phone</b>
          <strong>{fmt(lit ? 15650 : 10650)}</strong>
          <small>{lit ? 'App open' : 'Last opened 2h ago'}</small>
          <motion.i className="g-dim" initial={false} animate={{ opacity: lit ? 0 : 0.72 }} transition={timing.enter} />
        </div>
      </div>
      {at === 1 && <motion.span className="g-pulse" initial={{ x: 80, y: -56, opacity: 1 }} animate={{ x: 0, y: 24, opacity: [1, 1, 0] }} transition={{ duration: 0.8, delay: 0.2 }} />}
      <div className="g-mini">
        {(['you', 'opp'] as const).map((side) => {
          const fresh = side === 'you' || jumped;
          return (
            <p key={side} className={`side-${side}`}>
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
              <SyncLabel status={fresh ? 'Live' : 'Stale'} label={side === 'you' ? 'Live' : jumped ? 'Just now' : 'Synced 2h ago'} />
              <strong>{side === 'you' ? fmt(12840) : jumped ? <Tick from={10650} to={15650} /> : fmt(10650)}</strong>
            </p>
          );
        })}
      </div>
      {at === 3 && <KeyPoint line="A quiet opponent isn’t always a slow one." delay={0.3} />}
    </div>
  );
}

/* the real chart; then one hour is tapped and its row opens */
export function Pace() {
  const box = useRef<HTMLDivElement>(null);
  const nowhere = useRef<HTMLDivElement>(null);
  const [row, setRow] = useState(5);
  const [spot, setSpot] = useState<{ x: number; y: number }>();
  const at = useBeats([1600, 700]);
  const hit = () => box.current?.querySelector('.hour-hit[aria-label*="1 PM"]');
  useEffect(() => {
    const el = box.current;
    const target = hit();
    if (at === 1 && el && target) {
      const frame = el.getBoundingClientRect();
      const k = frame.width / el.clientWidth;
      const r = target.getBoundingClientRect();
      setSpot({ x: (r.left + r.width / 2 - frame.left) / k, y: (r.top + r.height / 2 - frame.top) / k });
    }
    if (at === 2) target?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }, [at]);
  const pick = (target: EventTarget) => {
    const found = (target as Element).getAttribute('aria-label')?.match(/Show (\d+) (AM|PM)/);
    /* the table runs newest first, from 5 PM */
    if (found) setRow(18 - ((Number(found[1]) % 12) + (found[2] === 'PM' ? 12 : 0)));
  };
  return (
    <ScrollRootContext.Provider value={nowhere}>
      <Caption at={at} beats={['Both paces', 'Tap an hour']} />
      <div className="g-pace" ref={box} data-noswipe onClickCapture={(e) => pick(e.target)}>
        <style>{`.g-pace .hourly-columns + div > :not(:nth-child(${row})) { display: none; }`}</style>
        <PointsOverview emptyHours="dot" />
        {at === 1 && spot && <Ripple {...spot} />}
      </div>
    </ScrollRootContext.Provider>
  );
}

const still = { play: () => {} };
const lines = [
  { from: 'me' as const, side: 'You' as const, text: 'Not over yet' },
  { from: 'opp' as const, side: 'Opponent' as const, text: 'Nice pace!' },
];

/* the chosen message style, played by the live screen's own chat on a copy of its landmarks */
export function ChatScene() {
  const { chatStyle } = useContext(LiveLook);
  const reduced = !!useReducedMotion();
  const at = useBeats([2600, 2200]);
  const screen = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => setReady(true), []);
  const n = Math.min(at, 1);
  const line = lines[n];
  const [travelled, setTravelled] = useState(false);
  useEffect(() => {
    setTravelled(false);
    const timer = setTimeout(() => setTravelled(true), 900);
    return () => clearTimeout(timer);
  }, [n]);
  const phase = chatStyle === 'envelope' && !travelled && !reduced ? 'travel' : 'speak';
  const over = chatStyle === 'speak' ? line.side : line.side === 'You' ? 'Opponent' : 'You';
  const arrival = { id: n + 1, from: line.from, side: line.side, over, text: line.text, emoji: false, phase, style: chatStyle } as Arrival;
  return (
    <div className="g-fill">
      <Caption at={at} beats={['You send one', 'They reply']} />
      <div className="g-chat" ref={screen}>
        <div className="scroller" />
        <div className="top-bar" />
        <div className="hero">
          {(['you', 'opp'] as const).map((side) => (
            <div key={side} className={`player side-${side}`}>
              <span className="hero-avatar">
                <Face side={side} size={96} />
              </span>
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
            </div>
          ))}
        </div>
        <span className="chat-button" />
        {ready && <Speech chat={{ ...still, arrival } as unknown as Chat} screen={screen} collapsed={false} docked={false} onOpen={() => {}} />}
      </div>
    </div>
  );
}

export function Results() {
  const reduced = !!useReducedMotion();
  const at = useBeats([900, 1100, 900]);
  const won = at >= 2;
  return (
    <div className="g-mid">
      <Caption at={at} beats={['Verifying', 'Both synced', 'Result']} />
      <div className="g-versus">
        {(['you', 'opp'] as const).map((side, i) => (
          <span key={side} className={`side-${side}`}>
            <Face side={side} size={104} />
            {at >= 1 && (
              <Pop className="g-synced" delay={i * 0.4} from={{ opacity: 0, scale: 0.6 }}>
                <Icon d="check" size={16} />
              </Pop>
            )}
          </span>
        ))}
      </div>
      <div className="g-verdict">
        {won ? (
          <Pop className="g-won">You won</Pop>
        ) : (
          <p className="g-verifying">
            <i />
            Verifying step count
          </p>
        )}
      </div>
      {won && !reduced && (
        <span className="g-confetti" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <motion.i key={i} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(a) * (96 + (i % 3) * 32), y: Math.sin(a) * (96 + (i % 3) * 32) + 48, opacity: 0, rotate: 180 }} transition={{ duration: 1.2, ease: 'easeOut' }} />;
          })}
        </span>
      )}
      <div className={`g-outcomes${at >= 3 ? '' : ' is-waiting'}`}>
        <span>Win</span>
        <span>Loss</span>
        <span>Draw</span>
      </div>
    </div>
  );
}
