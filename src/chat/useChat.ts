import { useEffect, useRef, useState } from 'react';
import type { Side } from '../components/atoms';
import { chat as timing } from '../motion';
import { emojis, isEmoji, replyTo, type MatchMood } from './data';

export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seenAt?: number };
export type Line = { id: number; text: string };
export type Float = { id: number; from: Who; emoji: string; dx: number; delay: number };

export const clock = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m % 1440 >= 720 ? 'PM' : 'AM'}`;

export const sideOf: Record<Who, Side> = { me: 'You', opp: 'Opponent' };

const opening: Message[] = [
  { id: 1, from: 'me', text: 'Good luck!', at: 862, seenAt: 866 },
  { id: 2, from: 'opp', text: 'May the best win', at: 866 },
  { id: 3, from: 'opp', text: 'Watch this hour', at: 868 },
];

const buzz = () => {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(10);
};

/* one message per player at a time; the rest wait their turn */
function useSpeaker(hidden: boolean, held: boolean) {
  const [queue, setQueue] = useState<Line[]>([]);
  const [line, setLine] = useState<Line>();

  useEffect(() => {
    if (!hidden) return;
    setQueue([]);
    setLine(undefined);
  }, [hidden]);

  useEffect(() => {
    if (line || held || !queue.length) return;
    const timer = setTimeout(() => {
      setLine(queue[0]);
      setQueue((all) => all.slice(1));
    }, timing.gap * 1000);
    return () => clearTimeout(timer);
  }, [line, held, queue]);

  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setLine(undefined), timing.hold * 1000);
    return () => clearTimeout(timer);
  }, [line]);

  return { line: held ? undefined : line, say: (next: Line) => !hidden && setQueue((all) => [...all, next]) };
}

export function useChat({ mood, open, collapsed, held, demo, synced }: { mood: MatchMood; open: boolean; collapsed: boolean; held: boolean; demo: boolean; synced: number }) {
  const [messages, setMessages] = useState(opening);
  const [muted, setMuted] = useState(false);
  /* the last message I've had on screen */
  const [read, setRead] = useState(2);
  const [floats, setFloats] = useState<Float[]>([]);
  const [cooling, setCooling] = useState(0);
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState<Record<string, number>>({});
  const ids = useRef(10);
  const minutes = useRef(870);
  const hidden = collapsed || muted;
  const me = useSpeaker(hidden, held);
  const opp = useSpeaker(hidden, held);
  /* timers call these later, so they read the latest of everything */
  const now = useRef({ mood, muted, collapsed, me, opp });
  now.current = { mood, muted, collapsed, me, opp };

  const newest = messages[messages.length - 1].id;
  useEffect(() => {
    if (open) setRead(newest);
  }, [open, newest]);

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => setCooling(0), timing.cooldown * 1000);
    return () => clearTimeout(timer);
  }, [cooling]);

  const stamp = () => (minutes.current += 1);

  const add = (from: Who, text: string) => {
    const id = (ids.current += 1);
    const at = stamp();
    setMessages((all) => [...all, { id, from, text, at }].slice(-20));
    return id;
  };

  const float = (from: Who, emoji: string, delay = 0) => {
    if (now.current.collapsed) return;
    const id = (ids.current += 1);
    const dx = Math.round(Math.random() * 6 - 3) * 4;
    setFloats((all) => (all.length < 6 ? [...all, { id, from, emoji, dx, delay }] : all));
  };

  /* Saksham opened the app: everything waiting is now seen */
  const opens = () => {
    const at = stamp();
    setMessages((all) => all.map((m) => (m.from === 'me' && !m.seenAt ? { ...m, seenAt: at } : m)));
  };

  const receive = (texts: string[]) => {
    opens();
    texts.forEach((text, i) => {
      const id = add('opp', text);
      if (now.current.muted) return;
      if (isEmoji(text)) float('opp', text, i * 0.16);
      else now.current.opp.say({ id, text });
    });
    const [text] = texts;
    setSaid(isEmoji(text) ? `Saksham sent ${text} ${emojis[text]}` : `Saksham: ${text}`);
    if (!now.current.muted) buzz();
  };

  /* one reply on its way at a time */
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pending.current), []);
  const answer = (mine: string) => {
    if (pending.current) return;
    const { min, max } = timing.reply;
    pending.current = setTimeout(
      () => {
        pending.current = undefined;
        receive(replyTo(now.current.mood, isEmoji(mine)));
      },
      (min + Math.random() * (max - min)) * 1000,
    );
  };

  const send = (text: string) => {
    const emoji = isEmoji(text);
    if (!emoji && cooling) return;
    const id = add('me', text);
    if (!now.current.muted) buzz();
    answer(text);
    if (emoji) return float('me', text);
    now.current.me.say({ id, text });
    setUsed((all) => ({ ...all, [text]: Date.now() }));
    setCooling(id);
  };

  const handledSync = useRef(synced);
  useEffect(() => {
    if (synced === handledSync.current) return;
    handledSync.current = synced;
    opens();
  }, [synced]);

  const later = useRef(receive);
  later.current = receive;
  useEffect(() => {
    if (!demo) return;
    const timer = setTimeout(() => later.current(['Not over yet']), timing.demo * 1000);
    return () => clearTimeout(timer);
  }, []);

  const unseen = messages.filter((m) => m.from === 'opp' && m.id > read);

  return {
    messages,
    unread: open ? 0 : unseen.length,
    firstUnread: unseen[0]?.id,
    floats,
    landed: (id: number) => setFloats((all) => all.filter((f) => f.id !== id)),
    lines: { You: me.line, Opponent: opp.line },
    cooling: !!cooling,
    used,
    said,
    /* Saksham's numbers are old until they sync */
    away: !synced,
    muted,
    mute: () => setMuted((v) => !v),
    send,
  };
}

export type Chat = ReturnType<typeof useChat>;
