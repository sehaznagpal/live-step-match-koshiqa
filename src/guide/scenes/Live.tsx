import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ScrollRootContext, SyncLabel } from '../../components/atoms';
import { PointsOverview } from '../../components/analytics';
import { Flap } from '../../chat/Delivery';
import { Emoji } from '../../chat/Emoji';
import { Face, fmt, Noto, Pop, Tick, useScene } from '../kit';

export function Sync() {
  const at = useScene([1000, 1700]);
  return (
    <div className="g-mid is-lifted">
      <div className="g-phones">
        <div className="g-phone side-you">
          <b>Your phone</b>
          <strong>
            <Tick from={12600} to={12840} duration={2} />
          </strong>
          <small>steps</small>
        </div>
        <div className={`g-phone side-opp${at ? '' : ' is-dark'}`}>
          <b>Saksham’s phone</b>
          {!at && <Noto char="😴" size={32} />}
          <strong>{at ? <Tick from={10650} to={15650} /> : <Tick from={14800} to={15650} duration={1} />}</strong>
          <small>steps</small>
        </div>
      </div>
      {!!at && <Pop className="g-pulse" from={{ opacity: 1, scale: 1, x: 72, y: -48 }} />}
      <div className="g-mini">
        {(['you', 'opp'] as const).map((side) => {
          const fresh = side === 'you' || at >= 2;
          return (
            <p key={side} className={`side-${side}`}>
              <b>{side === 'you' ? 'You' : 'Saksham'}</b>
              <SyncLabel status={fresh ? 'Live' : 'Stale'} label={side === 'you' ? 'Live' : at >= 2 ? 'Just now' : 'Synced 2h ago'} />
              <strong>{side === 'you' ? fmt(12840) : fmt(at >= 2 ? 15650 : 10650)}</strong>
            </p>
          );
        })}
      </div>
    </div>
  );
}

/* the real chart; then one hour is tapped and its row opens */
export function Pace() {
  const box = useRef<HTMLDivElement>(null);
  const nowhere = useRef<HTMLDivElement>(null);
  const [row, setRow] = useState(5);
  const at = useScene([1400, 2000]);
  useEffect(() => {
    if (at === 2) box.current?.querySelector('.hour-hit[aria-label*="1 PM"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }, [at]);
  const pick = (target: EventTarget) => {
    const found = (target as Element).getAttribute('aria-label')?.match(/Show (\d+) (AM|PM)/);
    /* the table runs newest first, from 5 PM */
    if (found) setRow(18 - ((Number(found[1]) % 12) + (found[2] === 'PM' ? 12 : 0)));
  };
  return (
    <ScrollRootContext.Provider value={nowhere}>
      <div className="g-pace" ref={box} data-noswipe onClickCapture={(e) => pick(e.target)}>
        <style>{`.g-pace .hourly-columns + div > :not(:nth-child(${row})) { display: none; }`}</style>
        <PointsOverview emptyHours="dot" />
        {at === 1 && (
          <Pop className="g-hand is-chart" from={{ opacity: 0, y: 32 }}>
            <Noto char="👆" size={48} />
          </Pop>
        )}
      </div>
    </ScrollRootContext.Provider>
  );
}

export function ChatScene() {
  const reduced = useReducedMotion();
  const at = useScene([500, 1100, 2000]);
  return (
    <div className="g-mid is-lifted">
      <div className="g-chat">
        {(['you', 'opp'] as const).map((side) => (
          <div key={side} className={`g-talker side-${side}`}>
            {side === 'you' && at >= 1 && (
              <Pop className="g-bubble">
                <span className="chat-pill">Not over yet</span>
              </Pop>
            )}
            <motion.span className="g-turn" animate={{ rotateY: side === 'you' && at >= 3 && !reduced ? [180, 0] : 0 }}>
              {side === 'you' && at >= 3 ? (
                <span className="g-reply">
                  <Emoji char="👏" size={56} play={1} />
                </span>
              ) : (
                <Face side={side} size={96} />
              )}
            </motion.span>
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </div>
        ))}
        {at >= 2 && (
          <motion.span className="chat-docked side-you g-letter" initial={reduced ? false : { x: -184, y: 0 }} animate={{ x: 0, y: [0, -64, 0] }} transition={{ duration: 0.7 }}>
            <Flap open={false} />
          </motion.span>
        )}
      </div>
      <Pop className="g-phrase" from={{ opacity: 0, y: 16 }}>
        <motion.span className="chat-pill" animate={at === 1 ? { scale: [1, 0.92, 1] } : undefined}>
          Not over yet
        </motion.span>
      </Pop>
    </div>
  );
}

export function Results() {
  const reduced = useReducedMotion();
  const at = useScene([700, 1100, 1700]);
  return (
    <div className="g-mid">
      <div className="g-versus">
        {(['you', 'opp'] as const).map((side, i) => (
          <span key={side} className={`side-${side}`}>
            <Face side={side} size={88} />
            {at > i && <Pop className="g-synced">✓</Pop>}
          </span>
        ))}
        <span className="g-wait">{at >= 3 ? <Noto key="won" char="🎉" size={56} still={0.4} /> : <Noto key="wait" char="⏳" size={56} />}</span>
      </div>
      <p className="g-won">{at >= 3 ? 'You won' : 'Verifying step count'}</p>
      {at >= 3 && !reduced && (
        <span className="g-confetti" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <motion.i key={i} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(a) * (96 + (i % 3) * 32), y: Math.sin(a) * (96 + (i % 3) * 32) + 48, opacity: 0, rotate: 180 }} transition={{ duration: 1.2, ease: 'easeOut' }} />;
          })}
        </span>
      )}
      <Pop delay={1.9} className="g-outcomes" from={{ opacity: 0, y: 16 }}>
        <span>Win</span>
        <span>Loss</span>
        <span>Draw</span>
      </Pop>
    </div>
  );
}
