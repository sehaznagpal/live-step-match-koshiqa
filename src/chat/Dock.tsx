import { Fragment, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { Pressable } from '../components/atoms';
import { emojis, fullSet, isEmoji, suggested, type MatchMood } from './data';
import { clock, type Chat, type Message } from './useChat';

/* Tab stays inside, Escape closes */
function useTrap(ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key === 'Escape') return close.current();
      if (e.key !== 'Tab' || !box) return;
      const all = [...box.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')];
      const first = all[0];
      const last = all[all.length - 1];
      const at = document.activeElement;
      if (!box.contains(at) || at === box || (e.shiftKey ? at === first : at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
}

/* emoji in a row from one person share a line */
type Item = { id: number; from: Message['from']; at: number; text: string; emoji: boolean };
const grouped = (messages: Message[]) =>
  messages.reduce<Item[]>((all, m) => {
    const last = all[all.length - 1];
    if (last?.emoji && isEmoji(m.text) && last.from === m.from && m.at - last.at < 30) last.text += m.text;
    else all.push({ id: m.id, from: m.from, at: m.at, text: m.text, emoji: isEmoji(m.text) });
    return all;
  }, []);

function Thread({ chat }: { chat: Chat }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [chat.messages]);
  const items = grouped(chat.messages);
  const mine = [...chat.messages].reverse().find((m) => m.from === 'me');
  const under = [...items].reverse().find((i) => i.from === 'me')?.id;
  const status = mine?.seenAt ? `Seen ${clock(mine.seenAt)}` : 'Saksham will see this when they open the app';
  return (
    <div className="chat-thread" ref={box} tabIndex={0} aria-label="Messages">
      {items.map((m, i) => {
        const before = items[i - 1];
        const stamped = !before || m.at - before.at >= 30;
        const first = m.from === 'opp' && (stamped || before.from !== 'opp');
        return (
          <Fragment key={m.id}>
            {stamped && <p className="chat-time">{clock(m.at)}</p>}
            <div className={`chat-row ${m.from === 'me' ? 'side-you' : 'side-opp'}`}>
              {m.from === 'opp' && <span className="chat-face">{first && <img src="/assets/avatar-opp.jpg" width={24} height={24} alt="Saksham" />}</span>}
              <p className={m.emoji ? 'chat-emoji-line' : 'chat-pill'}>{m.text}</p>
            </div>
            {m.id === under && <p className="chat-status">{status}</p>}
          </Fragment>
        );
      })}
    </div>
  );
}

function Chips({ chat, mood }: { chat: Chat; mood: MatchMood }) {
  const [more, setMore] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const sent = (text: string) => chat.used[text] ?? 0;
  /* what I just sent goes to the end */
  const list = [...(more ? fullSet(mood, !chat.appOpen) : suggested(mood, !chat.appOpen))].sort((a, b) => sent(a) - sent(b));
  useEffect(() => {
    row.current?.scrollTo({ left: 0 });
  }, [chat.used, more, mood]);
  return (
    <div
      className="chat-chips"
      ref={row}
      role="group"
      aria-label="Phrases"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const all = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')];
        all[all.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowRight' ? 1 : -1)]?.focus();
        e.preventDefault();
      }}
    >
      {more && (
        <Pressable className="chat-chip is-quiet" onClick={() => setMore(false)}>
          <span>Back</span>
        </Pressable>
      )}
      {list.map((text) => (
        <Pressable key={text} className="chat-chip" disabled={chat.cooling} onClick={() => chat.send(text)}>
          <span>{text}</span>
        </Pressable>
      ))}
      {!more && (
        <Pressable className="chat-chip is-quiet" onClick={() => setMore(true)}>
          <span>More</span>
        </Pressable>
      )}
    </div>
  );
}

/* the nav pill, grown into the composer and, dragged up, the thread */
export function Dock({ chat, mood, onMute, onClose }: { chat: Chat; mood: MatchMood; onMute: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [tall, setTall] = useState(false);
  const from = useRef(0);
  useTrap(ref, onClose);
  const drag = {
    onPointerDown: (e: PointerEvent) => (from.current = e.clientY),
    onPointerUp: (e: PointerEvent) => {
      const moved = e.clientY - from.current;
      if (moved < -24) setTall(true);
      if (moved > 24) setTall(false);
    },
  };
  const height = tall ? 512 : 168;
  return (
    <motion.div
      ref={ref}
      className="chat-dock"
      role="dialog"
      aria-label="Chat with Saksham"
      tabIndex={-1}
      initial={reduced ? { opacity: 0, height } : { height: 70, opacity: 1 }}
      animate={{ height, opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 70, opacity: 0, transition: { height: timing.dock, opacity: { duration: 0.12, delay: 0.2 } } }}
      transition={reduced ? { height: { duration: 0 }, opacity: { duration: 0.2 } } : timing.dock}
    >
      <div className="chat-grab" {...drag}>
        <span className="chat-handle" aria-hidden />
      </div>
      {tall && (
        <>
          <div className="chat-bar" {...drag}>
            <h2>Recent</h2>
            <Pressable className="chat-mute" role="switch" aria-checked={chat.muted} onClick={onMute}>
              <span>Mute taunts</span>
              <span className="chat-switch" aria-hidden />
            </Pressable>
          </div>
          <Thread chat={chat} />
        </>
      )}
      <div className="chat-composer">
        <div className="chat-head" {...drag}>
          <p>Say something to Saksham</p>
          <Pressable className="chat-text" aria-expanded={tall} onClick={() => setTall((v) => !v)}>
            {tall ? 'Hide' : `Recent · ${chat.messages.length}`}
          </Pressable>
          <Pressable className="chat-close" aria-label="Close chat" onClick={onClose}>
            <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
          </Pressable>
        </div>
        <Chips chat={chat} mood={mood} />
        <div className="chat-emojis" role="group" aria-label="Emoji">
          {Object.entries(emojis).map(([emoji, name]) => (
            <Pressable key={emoji} className="chat-emoji" aria-label={name} onClick={() => chat.send(emoji)}>
              {emoji}
            </Pressable>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
