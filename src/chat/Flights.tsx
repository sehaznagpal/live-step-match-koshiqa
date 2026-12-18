import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing, ease, instant } from '../motion';
import { isEmoji } from './data';
import { places, type Places, type Point } from './places';
import { react } from './react';
import { Bubble, Sticker, tone } from './Bubble';
import type { Chat, Moment, Style } from './useChat';

type Stage = 'travel' | 'hold' | 'leave';

const arc = (a: Point, b: Point) => ({ x: [a.x, (a.x + b.x) / 2, b.x], y: [a.y, Math.max(64, Math.min(a.y, b.y) - 64), b.y] });

/* one message's life: out of a real place, its moment, then into the stack tab */
function Flight({ moment, style, at, spot, screen, collapsed, onStart, onDone }: { moment: Moment; style: Style; at: number; spot: Places; screen: Element; collapsed: boolean; onStart?: () => void; onDone: () => void }) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage>('travel');
  const from = moment.from;
  const to = from === 'me' ? 'opp' : 'me';
  const mine = from === 'me';
  const sticker = style === 'sticker' && !collapsed;
  const emoji = isEmoji(moment.text) && !sticker && !collapsed;
  const bubble = !sticker && !emoji;

  const start = sticker || emoji ? (mine ? (moment.origin ?? spot.me.avatar) : spot.opp.avatar) : mine ? (moment.origin ?? spot.me.avatar) : spot.opp.avatar;
  const rest = emoji ? (style === 'flick' ? spot[to].podium : spot[to].avatar) : sticker ? spot[to].podium : spot[from].bubble;

  useEffect(() => onStart?.(), []);

  useEffect(() => {
    const wait = stage === 'travel' ? (emoji ? timing.emoji : timing.travel) : stage === 'hold' ? (emoji ? timing.after : collapsed ? timing.mini : timing.hold) : timing.leave + (sticker ? timing.peel : 0);
    const timer = setTimeout(() => {
      if (stage === 'travel') setStage('hold');
      else if (stage === 'hold' && !emoji) setStage('leave');
      else onDone();
    }, wait * 1000);
    return () => clearTimeout(timer);
  }, [stage]);

  /* the arena answers back */
  useEffect(() => {
    if (stage !== 'hold' || reduced || collapsed || chatMuted(screen)) return;
    const arena = react(screen);
    if (sticker) return arena.bounce(to);
    if (emoji) return style === 'flick' ? arena.shake(to) : arena.squash(to);
    if (mine) arena.hop('me');
    else {
      arena.jump('opp');
      arena.bounce('opp');
    }
    arena.flinch(to);
  }, [stage]);

  let animate, transition, initial;
  if (reduced || collapsed) {
    initial = { x: rest.x, y: rest.y, opacity: 0 };
    animate = { x: rest.x, y: rest.y, opacity: stage === 'leave' ? 0 : 1 };
    transition = { x: instant, y: instant, opacity: { duration: timing.leave } };
  } else {
    initial = { x: start.x, y: start.y, scale: 1, opacity: 1, rotate: 0 };
    if (stage === 'travel') {
      const flung = emoji && style === 'flick';
      animate = bubble && !mine ? { x: start.x, y: start.y, scale: 0.4 } : { ...arc(start, rest), scale: sticker ? 1.3 : 1, rotate: flung ? 360 : 0 };
      transition = { duration: emoji ? timing.emoji : timing.travel, ease: ease.inOut };
    } else if (stage === 'hold') {
      animate = bubble ? { x: rest.x, y: rest.y, scale: [0.4, 1.08, 1] } : { x: rest.x, y: rest.y, scale: 1, rotate: sticker ? (mine ? 3 : -3) : 0 };
      transition = bubble ? { duration: timing.inflate, ease: ease.out } : timing.spring;
      if (emoji) animate = { x: rest.x, y: rest.y, opacity: 0 };
    } else {
      animate = { x: spot[from].stack.x, y: spot[from].stack.y, scale: 0.2, opacity: 0, rotate: 0 };
      transition = { duration: timing.leave, ease: ease.inOut, delay: sticker ? timing.peel : 0 };
    }
  }

  /* a card on its way to my avatar, before the bubble inflates */
  const card = bubble && mine && stage === 'travel' && !reduced && !collapsed;
  const hidden = bubble && !mine && stage === 'travel' && !reduced && !collapsed;
  const flying = emoji && style === 'flick' && stage === 'travel' && !reduced;

  return (
    <>
      <motion.div className="chat-actor" initial={initial} animate={animate} transition={transition}>
        <div className={`chat-hang${bubble && !card ? ' is-above' : ''}`} style={hidden ? { visibility: 'hidden' } : undefined} aria-hidden>
          {emoji ? (
            <span className={`chat-emote${flying ? ' is-flung' : ''}`}>{moment.text}</span>
          ) : sticker ? (
            <div className={`chat-slap${stage === 'hold' && !reduced ? ' is-slapped' : ''}${stage === 'leave' && !reduced ? ' is-peeling' : ''}`}>
              <Sticker from={from} text={moment.text} at={at} />
            </div>
          ) : card ? (
            <span className="chat-ghost">{moment.text}</span>
          ) : (
            <Bubble key={stage === 'travel' ? 'waiting' : 'in'} from={from} text={moment.text} tail={collapsed ? 'up' : 'down'} drop={!reduced && stage !== 'travel'} />
          )}
        </div>
      </motion.div>
      {stage !== 'travel' && !reduced && !collapsed && (
        <>
          {sticker && stage === 'hold' && <span className="chat-impact" style={{ left: rest.x, top: rest.y }} aria-hidden />}
          {emoji && style === 'pop' && (
            <div className="chat-burst" style={{ left: rest.x, top: rest.y }} aria-hidden>
              {[-24, 0, 24].map((x) => (
                <span key={x} className="chat-copy" style={{ '--dx': `${x}px` } as React.CSSProperties}>
                  {moment.text}
                </span>
              ))}
            </div>
          )}
          {((emoji && style === 'flick') || (bubble && stage === 'hold')) && (
            <div className={`chat-burst ${tone(from)}`} style={{ left: spot[emoji ? to : from][emoji ? 'podium' : 'avatar'].x, top: spot[emoji ? to : from][emoji ? 'podium' : 'avatar'].y }} aria-hidden>
              {Array.from({ length: emoji ? 8 : 6 }, (_, i) => (
                <i key={i} style={{ rotate: `${(i * 360) / (emoji ? 8 : 6)}deg` }} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

const chatMuted = (screen: Element) => screen.hasAttribute('data-muted');

export function Flights({ chat, style, screen: ref, collapsed, blocked }: { chat: Chat; style: Style; screen: RefObject<HTMLDivElement | null>; collapsed: boolean; blocked: boolean }) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  /* a passive effect: the parent's ref is not attached yet during a layout effect */
  useEffect(() => setScreen(ref.current), []);
  const measured = useRef(new Map<number, Places>());

  /* measured once per message, so a resting bubble doesn't drift */
  const spotFor = (m: Moment) => {
    const key = m.id * 2 + (collapsed ? 1 : 0);
    let spot = measured.current.get(key);
    if (!spot) measured.current.set(key, (spot = places(screen!, collapsed)));
    return spot;
  };
  const at = (m: Moment) => chat.messages.find((x) => x.id === m.id)?.at ?? 0;

  const flight = (m: Moment, onDone: () => void, onStart?: () => void) => (
    <Flight key={`${m.id}-${collapsed}`} moment={m} style={style} at={at(m)} spot={spotFor(m)} screen={screen!} collapsed={collapsed} onStart={onStart} onDone={onDone} />
  );

  const next = chat.queue[0];
  return (
    <div className="chat-flights">
      {screen && !blocked && next && flight(next, () => chat.arrived(next), () => chat.announce(next))}
      {screen && !blocked && chat.outgoing.map((m) => flight(m, () => chat.sent(m)))}
      <p className="chat-said" aria-live="polite">
        {chat.said}
      </p>
    </div>
  );
}
