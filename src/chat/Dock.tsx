import { Words } from './Words';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { chat as timing } from '../motion';
import { Pressable } from '../components/atoms';
import { emojis, fullSet, isEmoji, suggested, type MatchMood } from './data';
import { clock, type Chat, type Who } from './useChat';
import { Emoji } from './Emoji';
import { origin, spot } from './spot';

export type Target = { id: number; n: number };

/* how tall the dock stands, collapsed and full */
const SHORT = 336;
const FULL = 640;

/* Tab stays inside, Escape closes */
export function useTrap(ref: RefObject<HTMLElement | null>, onClose: () => void) {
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

/* rests until it scrolls into view, plays once; a tap plays it again, large too */
function ThreadEmoji({ char, from, chat }: { char: string; from: Who; chat: Chat }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlay(1);
        seen.disconnect();
      },
      { threshold: 0.8 },
    );
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      className="chat-emoji-line"
      aria-label={`Play ${emojis[char]}`}
      onClick={(e) => chat.play(char, from, ...spot(e))}
    >
      <Emoji char={char} size={56} play={play} />
    </button>
  );
}

function Thread({ chat, target, tall, lift, onExpand }: { chat: Chat; target?: Target; tall: boolean; lift: RefObject<DOMRect | undefined>; onExpand: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const [newFrom] = useState(chat.firstUnread);
  const [scrolled, setScrolled] = useState(false);
  const [hit, setHit] = useState<number>();
  /* only what arrives from now on settles in */
  const [start] = useState(chat.messages[chat.messages.length - 1].id);

  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const thread = box.current!;
    thread.scrollTo({ top: thread.scrollHeight });
    const from = lift.current;
    lift.current = undefined;
    if (!from || reduced) return;
    fly(thread, from);
  }, [chat.messages]);

  useEffect(() => {
    if (!target) return;
    const row = box.current?.querySelector<HTMLElement>(`[data-id="${target.id}"]`);
    if (!row || !box.current) return;
    box.current.scrollTo({ top: row.offsetTop - box.current.clientHeight / 2 });
    setHit(target.id);
    const timer = setTimeout(() => setHit(undefined), timing.highlight * 1000);
    return () => clearTimeout(timer);
  }, [target]);

  const items = chat.messages;
  const mine = [...chat.messages].reverse().find((m) => m.from === 'me');
  const under = mine?.seenAt ? mine.id : undefined;
  return (
    <div
      className={`chat-thread${scrolled ? ' is-scrolled' : ''}`}
      ref={box}
      tabIndex={0}
      aria-label="Messages"
      onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
      /* pushing on past the top opens the full chat */
      onWheel={(e) => !tall && e.deltaY < 0 && e.currentTarget.scrollTop <= 0 && onExpand()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
      onTouchMove={(e) => !tall && e.currentTarget.scrollTop <= 0 && e.touches[0].clientY - touch.current > 24 && onExpand()}
    >
      {items.map((m, i) => {
        const before = items[i - 1];
        const stamped = !before || m.at - before.at >= 30;
        const first = m.from === 'opp' && (stamped || before.from !== 'opp');
        return (
          <Fragment key={m.id}>
            {stamped && <p className="chat-time">{clock(m.at)}</p>}
            {m.id === newFrom && <p className="chat-new side-opp">New</p>}
            <div data-id={m.id} className={`chat-row ${m.from === 'me' ? 'side-you' : 'side-opp'}${hit === m.id ? ' is-hit' : ''}${m.id > start ? ' is-new' : ''}`}>
              {m.from === 'opp' && <span className="chat-face">{first && <img src="/assets/avatar-opp.jpg" width={24} height={24} alt="Saksham" />}</span>}
              {isEmoji(m.text) ? <ThreadEmoji char={m.text} from={m.from} chat={chat} /> : <p className="chat-pill"><Words text={m.text} /></p>}
            </div>
            {m.id === under && <p className="chat-status">Seen {clock(mine!.seenAt!)}</p>}
          </Fragment>
        );
      })}
    </div>
  );
}

/* a copy of the tapped chip rises into the thread and becomes my bubble */
function fly(thread: HTMLElement, from: DOMRect) {
  const row = [...thread.querySelectorAll<HTMLElement>('.chat-row.side-you')].pop();
  const bubble = row?.querySelector<HTMLElement>('.chat-pill');
  const dock = thread.parentElement!;
  if (!row || !bubble) return;
  row.style.animation = 'none';
  const home = dock.getBoundingClientRect();
  const to = bubble.getBoundingClientRect();
  const k = home.width / dock.offsetWidth;
  const copy = bubble.cloneNode(true) as HTMLElement;
  copy.classList.add('chat-flying', 'side-you');
  copy.style.left = `${(to.left - home.left) / k}px`;
  copy.style.top = `${(to.top - home.top) / k}px`;
  dock.append(copy);
  bubble.style.visibility = 'hidden';
  const dx = (from.left + from.width / 2 - to.left - to.width / 2) / k;
  const dy = (from.top + from.height / 2 - to.top - to.height / 2) / k;
  const done = () => {
    bubble.style.visibility = '';
    copy.remove();
  };
  copy.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: timing.send * 1000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).finished.then(done, done);
}

function Chips({ chat, mood, lift }: { chat: Chat; mood: MatchMood; lift: { current: DOMRect | undefined } }) {
  const [more, setMore] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const sent = (text: string) => chat.used[text] ?? 0;
  /* what I just sent goes to the end */
  const list = [...(more ? fullSet(mood, chat.away) : suggested(mood, chat.away))].sort((a, b) => sent(a) - sent(b));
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
        <Pressable key={text} className="chat-chip" disabled={chat.cooling} onClick={(e) => {
          lift.current = e.currentTarget.firstElementChild!.getBoundingClientRect();
          chat.send(text, origin(e.currentTarget));
        }}>
          <span><Words text={text} /></span>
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

function Bell({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

/* the nav pill, grown into the thread and composer */
export function Dock({ chat, mood, target, onClose }: { chat: Chat; mood: MatchMood; target?: Target; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [tall, setTall] = useState(false);
  const from = useRef(0);
  const lift = useRef<DOMRect>(undefined);
  useTrap(ref, onClose);
  const drag = {
    onPointerDown: (e: PointerEvent) => (from.current = e.clientY),
    onPointerUp: (e: PointerEvent) => {
      const moved = e.clientY - from.current;
      if (moved < -24) setTall(true);
      if (moved > 24) setTall(false);
    },
  };
  const height = tall ? FULL : SHORT;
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
      <div className="chat-head" {...drag}>
        <span className="chat-handle" aria-hidden />
        <h2>Chat with Saksham</h2>
        <Pressable className="chat-icon" aria-label="Mute" aria-pressed={chat.muted} onClick={chat.mute}>
          <span>
            <Bell off={chat.muted} />
          </span>
        </Pressable>
        <Pressable className="chat-icon" aria-label={tall ? 'Collapse chat' : 'Show full chat'} aria-expanded={tall} onClick={() => setTall((v) => !v)}>
          <span className="is-round">
            <img src={`/assets/icons/chevron-${tall ? 'down' : 'up'}.svg`} width={16} height={16} alt="" />
          </span>
        </Pressable>
        <Pressable className="chat-icon" aria-label="Close chat" onClick={onClose}>
          <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
        </Pressable>
      </div>
      <Thread chat={chat} target={target} tall={tall} lift={lift} onExpand={() => setTall(true)} />
      <div className="chat-composer">
        <Chips chat={chat} mood={mood} lift={lift} />
        <div className="chat-emojis" role="group" aria-label="Emoji">
          {Object.entries(emojis).map(([emoji, name]) => (
            <Pressable key={emoji} className="chat-emoji" aria-label={name} onClick={(e) => chat.send(emoji, origin(e.currentTarget))}>
              <Emoji char={emoji} size={28} />
            </Pressable>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
