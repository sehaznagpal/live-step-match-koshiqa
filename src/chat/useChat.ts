import { useEffect, useRef, useState } from 'react';
import type { Side } from '../components/atoms';
import { chat as timing } from '../motion';
import { emojis, isEmoji, replyTo, type MatchMood } from './data';

export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seenAt?: number };
export type Ends = 'fly' | 'shrink';
export type Phase = 'typing' | 'speak' | 'flip' | 'leave';
/* `typing` is how many seconds of dots come before it */
type Line = { from: Who; text: string; id: number; typing?: number };
export type Arrival = Line & { side: Side; emoji: boolean; phase: Phase };
export type Spot = { x: number; y: number; left: number; top: number; size: number };
export type Big = Spot & { n: number; emoji: string; side: Side; source: HTMLElement };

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

/* one arrival at a time, the rest wait their turn */
function useArrivals(muted: boolean, held: boolean, arrive: (line: Line) => number) {
  const [queue, setQueue] = useState<Line[]>([]);
  const [current, setCurrent] = useState<Arrival>();
  const land = useRef(arrive);
  land.current = arrive;

  useEffect(() => {
    if (!muted) return;
    /* whatever was still on its way goes straight to the thread */
    /* whatever had not arrived yet goes straight to the thread */
    if (current?.phase === 'typing') land.current(current);
    for (const line of queue) if (line.from === 'opp') land.current(line);
    setQueue([]);
    setCurrent(undefined);
  }, [muted]);

  useEffect(() => {
    if (current || held || !queue.length) return;
    const timer = setTimeout(() => {
      const next = queue[0];
      const emoji = isEmoji(next.text);
      setQueue((all) => all.slice(1));
      /* with no dots first, it lands as it starts */
      const id = next.from === 'opp' && !next.typing ? land.current(next) : next.id;
      setCurrent({ ...next, id, side: sideOf[next.from], emoji, phase: next.typing ? 'typing' : emoji ? 'flip' : 'speak' });
    }, timing.gap * 1000);
    return () => clearTimeout(timer);
  }, [current, held, queue]);

  useEffect(() => {
    if (!current) return;
    const { phase, from, emoji } = current;
    const seconds = {
      typing: current.typing!,
      speak: from === 'me' ? timing.speak.me : timing.speak.opp,
      flip: timing.flip.turn + timing.flip.loop,
      leave: emoji ? timing.flip.turn : timing.speak.leave,
    }[phase];
    const timer = setTimeout(() => {
      if (phase === 'leave') return setCurrent(undefined);
      if (phase !== 'typing') return setCurrent({ ...current, phase: 'leave' });
      const id = land.current(current);
      setCurrent({ ...current, id, phase: emoji ? 'flip' : 'speak' });
    }, seconds * 1000);
    return () => clearTimeout(timer);
  }, [current]);

  return {
    arrival: held ? undefined : current,
    say: (line: Line) => {
      if (!muted) setQueue((all) => [...all, line].slice(-6));
      else if (line.from === 'opp') land.current(line);
    },
  };
}

export function useChat({ mood, open, held, demo, synced }: { mood: MatchMood; open: boolean; held: boolean; demo: boolean; synced: number }) {
  const [messages, setMessages] = useState(opening);
  const [muted, setMuted] = useState(false);
  /* the last message I've had on screen */
  const [read, setRead] = useState(2);
  const [big, setBig] = useState<Big>();
  const taps = useRef(0);
  const [ticked, setTicked] = useState(0);
  const [cooling, setCooling] = useState(0);
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState<Record<string, number>>({});
  const ids = useRef(10);
  const minutes = useRef(870);
  const replies = useRef(0);
  /* timers call these later, so they read the latest of everything */
  const now = useRef({ mood, muted });
  now.current = { mood, muted };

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

  /* Saksham opened the app: everything waiting is now seen */
  const waiting = messages.some((m) => m.from === 'me' && !m.seenAt);
  const pendingSeen = useRef(waiting);
  pendingSeen.current = waiting;
  const opens = () => {
    if (pendingSeen.current) setTicked((n) => n + 1);
    pendingSeen.current = false;
    const at = stamp();
    setMessages((all) => all.map((m) => (m.from === 'me' && !m.seenAt ? { ...m, seenAt: at } : m)));
  };
  const [tick, setTick] = useState(false);
  useEffect(() => {
    if (!ticked) return;
    setTick(true);
    const timer = setTimeout(() => setTick(false), timing.tick * 1000);
    return () => clearTimeout(timer);
  }, [ticked]);

  /* his message reaches me */
  const arrive = ({ text }: { text: string }) => {
    opens();
    const id = add('opp', text);
    setSaid(isEmoji(text) ? `Saksham sent ${text} ${emojis[text]}` : `Saksham: ${text}`);
    if (!now.current.muted) buzz();
    return id;
  };
  const stage = useArrivals(muted, held, arrive);
  const say = useRef(stage.say);
  say.current = stage.say;
  const receive = (text: string, typing: number) => say.current({ from: 'opp', text, id: (ids.current += 1), typing });

  /* one reply on its way at a time */
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pending.current), []);
  const answer = () => {
    if (pending.current) return;
    const { min, max } = timing.reply;
    const dots = timing.typing.min + Math.random() * (timing.typing.max - timing.typing.min);
    pending.current = setTimeout(
      () => {
        pending.current = undefined;
        /* words and a single emoji in turn, so both arrivals get seen */
        receive(replyTo(now.current.mood, (replies.current += 1) % 2 === 0), dots);
      },
      (min + Math.random() * (max - min) - dots) * 1000,
    );
  };

  const send = (text: string) => {
    const emoji = isEmoji(text);
    if (!emoji && cooling) return;
    const id = add('me', text);
    if (!now.current.muted) buzz();
    answer();
    stage.say({ id, from: 'me', text });
    if (emoji) return;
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
    const timers = ['Not over yet', '🎉'].map((text, i) => setTimeout(() => later.current(text, i ? 0 : timing.typing.max), (timing.demo + i * 0.2) * 1000));
    return () => timers.forEach(clearTimeout);
  }, []);

  /* the badge counts a message once it has landed */
  const flying = stage.arrival?.from === 'opp' ? stage.arrival.id : undefined;
  const unseen = messages.filter((m) => m.from === 'opp' && m.id > read && m.id !== flying);

  return {
    messages,
    unread: open ? 0 : unseen.length,
    firstUnread: unseen[0]?.id,
    arrival: stage.arrival,
    /* what the envelope on his avatar says */
    delivery: waiting ? ('waiting' as const) : tick ? ('seen' as const) : undefined,
    big,
    play: (emoji: string, from: Who, source: HTMLElement, spot: Spot) => setBig({ n: (taps.current += 1), emoji, side: sideOf[from], source, ...spot }),
    endBig: () => setBig(undefined),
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
