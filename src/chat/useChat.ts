import { useEffect, useRef, useState } from 'react';
import { chat as timing } from '../motion';
import { spoken } from './data';

export type Style = 'pop' | 'flick' | 'sticker';
export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seen?: boolean };
export type Moment = { id: number; from: Who; text: string; origin?: { x: number; y: number } };
export type ChatAction = { kind: 'receive' | 'burst' | 'emoji' | 'opens'; n: number } | null;

export const clock = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m % 1440 >= 720 ? 'PM' : 'AM'}`;
export const hour = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1} ${m % 1440 >= 720 ? 'PM' : 'AM'}`;

const opening: Message[] = [
  { id: 1, from: 'me', text: 'Let’s go!', at: 850, seen: true },
  { id: 2, from: 'opp', text: 'Watch this hour', at: 864 },
  { id: 3, from: 'me', text: 'Keep up!', at: 905 },
];

const replies = ['Just warming up', 'Not over yet', 'Don’t get comfy'];

export const buzz = () => {
  if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12);
};

export function useChat({ muted, open, appOpen, action, demo, synced, onOpened }: { muted: boolean; open: boolean; appOpen: boolean; action: ChatAction; demo: boolean; synced: number; onOpened: () => void }) {
  const [messages, setMessages] = useState(opening);
  const [receipt, setReceipt] = useState<{ first: number; at: number }>();
  const [unread, setUnread] = useState(1);
  const [queue, setQueue] = useState<Moment[]>([]);
  const [outgoing, setOutgoing] = useState<Moment[]>([]);
  const [viewed, setViewed] = useState(0);
  const [cooling, setCooling] = useState(0);
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState<Record<string, number>>({});
  const ids = useRef(10);
  const minutes = useRef(962);
  const now = useRef({ open, muted, appOpen, messages });
  now.current = { open, muted, appOpen, messages };

  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => setCooling(0), timing.cooldown * 1000);
    return () => clearTimeout(timer);
  }, [cooling]);

  const stamp = () => (minutes.current += 1);

  /* Saksham opened the app: everything waiting is now seen */
  const opens = () => {
    const waiting = now.current.messages.filter((m) => m.from === 'me' && !m.seen);
    if (!waiting.length) return;
    setReceipt({ first: waiting[0].id, at: stamp() });
    setMessages((all) => all.map((m) => (m.from === 'me' ? { ...m, seen: true } : m)));
  };

  const landed = () => !now.current.open && setUnread((n) => n + 1);

  const receive = (text = replies[ids.current % replies.length]) => {
    const id = (ids.current += 1);
    opens();
    setMessages((all) => [...all, { id, from: 'opp', text, at: stamp() }]);
    if (now.current.muted) {
      setSaid(`Saksham: ${spoken(text)}`);
      landed();
    } else setQueue((all) => [...all, { id, from: 'opp', text }]);
  };

  const send = (text: string, origin?: { x: number; y: number }) => {
    if (cooling) return false;
    const id = (ids.current += 1);
    setMessages((all) => [...all, { id, from: 'me', text, at: stamp(), seen: now.current.appOpen }]);
    setOutgoing((all) => [...all, { id, from: 'me', text, origin }]);
    setUsed((all) => ({ ...all, [text]: Date.now() }));
    setCooling(id);
    setSaid(`You sent: ${spoken(text)}`);
    if (!now.current.muted) buzz();
    return true;
  };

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
    if (action.kind === 'burst') ['Just warming up', 'Not over yet', 'Watch this hour'].forEach(receive);
    if (action.kind === 'emoji') receive('👀');
    if (action.kind === 'opens') {
      opens();
      onOpened();
    }
  }, [action]);

  const sender = useRef(send);
  sender.current = send;
  useEffect(() => {
    if (!demo) return;
    const timers = [setTimeout(() => receive('Just warming up'), timing.demo.receive * 1000), setTimeout(() => sender.current('Keep up!'), timing.demo.send * 1000)];
    return () => timers.forEach(clearTimeout);
  }, []);

  const pending = new Set([...queue, ...outgoing].map((m) => m.id));
  /* what sits in the tab beside each avatar */
  const stack = (who: Who) => {
    const all = messages.filter((m) => m.from === who && !pending.has(m.id));
    const last = all[all.length - 1];
    return last && { id: last.id, text: last.text, more: Math.max(0, all.filter((m) => m.id > viewed).length - 1) };
  };

  return {
    messages,
    receipt,
    unread,
    queue,
    outgoing,
    cooling,
    said,
    used,
    appOpen,
    muted,
    send,
    stack,
    view: () => setViewed(ids.current),
    announce: (m: Moment) => {
      setSaid(`Saksham: ${spoken(m.text)}`);
      buzz();
    },
    arrived: (m: Moment) => {
      setQueue((all) => all.filter((x) => x.id !== m.id));
      landed();
    },
    sent: (m: Moment) => setOutgoing((all) => all.filter((x) => x.id !== m.id)),
  };
}

export type Chat = ReturnType<typeof useChat>;
