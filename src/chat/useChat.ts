import { useEffect, useRef, useState } from 'react';
import type { Side } from '../components/atoms';
import { chat as timing } from '../motion';
import { emojis, isEmoji } from './data';

export type Style = 'line' | 'beside';
export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seenAt?: number };
export type Line = { id: number; text: string };
export type Float = { id: number; from: Who; emoji: string; dx: number; delay: number };
export type ChatAction = { kind: 'receive' | 'burst' | 'claps' | 'opens'; n: number } | null;

export const clock = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m % 1440 >= 720 ? 'PM' : 'AM'}`;

export const sideOf: Record<Who, Side> = { me: 'You', opp: 'Opponent' };

const opening: Message[] = [
  { id: 1, from: 'me', text: 'Good luck!', at: 850, seenAt: 862 },
  { id: 2, from: 'opp', text: 'Watch this hour', at: 864 },
  { id: 3, from: 'me', text: 'Keep it coming', at: 905 },
];

const replies = ['Not over yet', 'Just warming up', 'Coming for you'];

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

export function useChat({ muted, open, appOpen, collapsed, held, action, demo, synced, onOpened }: { muted: boolean; open: boolean; appOpen: boolean; collapsed: boolean; held: boolean; action: ChatAction; demo: boolean; synced: number; onOpened: () => void }) {
  const [messages, setMessages] = useState(opening);
  const [unread, setUnread] = useState(1);
  const [floats, setFloats] = useState<Float[]>([]);
  const [cooling, setCooling] = useState(0);
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState<Record<string, number>>({});
  const ids = useRef(10);
  const minutes = useRef(962);
  const hidden = collapsed || muted;
  const me = useSpeaker(hidden, held);
  const opp = useSpeaker(hidden, held);
  /* timers call these later, so they read the latest of everything */
  const now = useRef({ open, muted, appOpen, collapsed, me, opp });
  now.current = { open, muted, appOpen, collapsed, me, opp };

  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => setCooling(0), timing.cooldown * 1000);
    return () => clearTimeout(timer);
  }, [cooling]);

  const stamp = () => (minutes.current += 1);

  const add = (from: Who, text: string, seenAt?: number) => {
    const id = (ids.current += 1);
    setMessages((all) => [...all, { id, from, text, at: stamp(), seenAt }].slice(-20));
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

  const receive = (text = replies[ids.current % replies.length], delay = 0) => {
    opens();
    const id = add('opp', text);
    if (!now.current.open) setUnread((n) => n + 1);
    setSaid(isEmoji(text) ? `Saksham sent ${text} ${emojis[text]}` : `Saksham: ${text}`);
    if (now.current.muted) return;
    buzz();
    if (isEmoji(text)) float('opp', text, delay);
    else now.current.opp.say({ id, text });
  };

  const send = (text: string) => {
    const emoji = isEmoji(text);
    if (!emoji && cooling) return;
    const at = minutes.current + 1;
    const id = add('me', text, now.current.appOpen ? at : undefined);
    if (!now.current.muted) buzz();
    if (emoji) return float('me', text);
    now.current.me.say({ id, text });
    setUsed((all) => ({ ...all, [text]: Date.now() }));
    setCooling(id);
  };

  const claps = () => Array.from({ length: 5 }, (_, i) => receive('👏', i * 0.16));

  const handledSync = useRef(synced);
  useEffect(() => {
    if (synced === handledSync.current) return;
    handledSync.current = synced;
    opens();
  }, [synced]);

  const wasOpen = useRef(appOpen);
  useEffect(() => {
    if (appOpen && !wasOpen.current) opens();
    wasOpen.current = appOpen;
  }, [appOpen]);

  const handled = useRef(action?.n ?? 0);
  useEffect(() => {
    if (!action || action.n === handled.current) return;
    handled.current = action.n;
    if (action.kind === 'receive') receive();
    if (action.kind === 'burst') replies.forEach((text) => receive(text));
    if (action.kind === 'claps') claps();
    if (action.kind === 'opens') {
      opens();
      onOpened();
    }
  }, [action]);

  const later = useRef({ receive, send, claps });
  later.current = { receive, send, claps };
  useEffect(() => {
    if (!demo) return;
    const { receive, send, claps } = timing.demo;
    const timers = [
      setTimeout(() => later.current.receive('Not over yet'), receive * 1000),
      setTimeout(() => later.current.send('Keep it coming'), send * 1000),
      setTimeout(() => later.current.claps(), claps * 1000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return {
    messages,
    unread,
    floats,
    landed: (id: number) => setFloats((all) => all.filter((f) => f.id !== id)),
    lines: { You: me.line, Opponent: opp.line },
    cooling: !!cooling,
    used,
    said,
    appOpen,
    muted,
    send,
  };
}

export type Chat = ReturnType<typeof useChat>;
