import { chat as timing } from '../motion';
import { isEmoji, spoken } from './data';
import { clock, type Who } from './useChat';

export const tone = (from: Who) => (from === 'me' ? 'chat-me' : 'chat-opp');

const label = (text: string) => (isEmoji(text) ? { role: 'img', 'aria-label': spoken(text) } : {});

/* words drop in one by one */
function Words({ text, drop }: { text: string; drop?: boolean }) {
  if (!drop) return <span {...label(text)}>{text}</span>;
  return (
    <span {...label(text)}>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className="chat-word" style={{ animationDelay: `${i * timing.word}s` }}>
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Bubble({ from, text, drop, tail = 'down' }: { from: Who; text: string; drop?: boolean; tail?: 'down' | 'up' | 'left' | 'right' }) {
  return (
    <span className={`chat-bubble tail-${tail} ${tone(from)}${isEmoji(text) ? ' is-emoji' : ''}`}>
      <Words text={text} drop={drop} />
    </span>
  );
}

export function Sticker({ from, text, at, drop }: { from: Who; text: string; at: number; drop?: boolean }) {
  return (
    <span className={`chat-sticker ${tone(from)}${isEmoji(text) ? ' is-emoji' : ''}`}>
      <span className="chat-sticker-name">{from === 'me' ? 'You' : 'Saksham'}</span>
      <Words text={text} drop={drop} />
      <span className="chat-sticker-time">{clock(at)}</span>
      <i className="chat-sparkle is-a" aria-hidden />
      <i className="chat-sparkle is-b" aria-hidden />
    </span>
  );
}
