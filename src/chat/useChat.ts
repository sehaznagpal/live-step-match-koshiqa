import { useEffect, useRef, useState } from 'react';
import type { Side } from '../components/atoms';
import { chat as timing } from '../motion';
import { emojis, isEmoji, replyTo, type MatchMood } from './data';

export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seenAt?: number };
export type TextStyle = 'sweep' | 'drift' | 'edge';
export type EmojiStyle = 'flip' | 'drift';
type Line = { id: number; from: Who; text: string };
export type Arrival = Line & { side: Side; emoji: boolean; kind: TextStyle | 'flip' };
export type Big = { n: number; emoji: string; side: Side };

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

/* seconds on screen, and seconds it takes to leave */
const lasts = {
  sweep: [timing.slide.duration + timing.hold, timing.out.duration],
  edge: [timing.edge.bar + timing.slide.duration + timing.hold, timing.out.duration],
  drift: [timing.drift.in.duration + timing.drift.hold, timing.drift.out],
  flip: [timing.flip.turn + timing.flip.loop, timing.flip.turn],
};

/* one arrival at a time, the rest wait their turn */
function useArrivals(styles: { text: TextStyle; emoji: EmojiStyle }, collapsed: boolean, muted: boolean, held: boolean) {
  const [queue, setQueue] = useState<Line[]>([]);
  const [current, setCurrent] = useState<Arrival>();
  const [dots, setDots] = useState<Partial<Record<Side, Line>>>({});
  const leaving = useRef(0);
  const kindOf = (text: string) => (isEmoji(text) ? styles.emoji : styles.text);
  /* only the edge cue has somewhere to go once the hero has scrolled away */
  const hidden = (text: string) => muted || (collapsed && kindOf(text) !== 'edge');

  useEffect(() => {
    setQueue((all) => all.filter((l) => !hidden(l.text)));
    setCurrent((now) => (now && hidden(now.text) ? undefined : now));
    if (muted) setDots({});
  }, [muted, collapsed]);

  useEffect(() => {
    if (current || held || !queue.length) return;
    const timer = setTimeout(
      () => {
        const next = queue[0];
        setQueue((all) => all.slice(1));
        setCurrent({ ...next, side: sideOf[next.from], emoji: isEmoji(next.text), kind: kindOf(next.text) });
      },
      (leaving.current + timing.gap) * 1000,
    );
    return () => clearTimeout(timer);
  }, [current, held, queue]);

  useEffect(() => {
    if (!current) return;
    const [stay, out] = lasts[current.kind];
    leaving.current = out;
    const timer = setTimeout(() => {
      setCurrent(undefined);
      if (current.kind === 'drift') setDots((all) => ({ ...all, [current.side]: current }));
    }, stay * 1000);
    return () => clearTimeout(timer);
  }, [current]);

  const undot = (side: Side) => setDots((all) => ({ ...all, [side]: undefined }));
  return {
    arrival: held ? undefined : current,
    dots,
    undot,
    say: (line: Line) => !hidden(line.text) && setQueue((all) => [...all, line].slice(-6)),
    replay: (side: Side) => {
      const line = dots[side];
      if (!line) return;
      undot(side);
      setQueue((all) => [line, ...all]);
    },
  };
}

export function useChat({ mood, open, collapsed, held, demo, synced, styles }: { mood: MatchMood; open: boolean; collapsed: boolean; held: boolean; demo: boolean; synced: number; styles: { text: TextStyle; emoji: EmojiStyle } }) {
  const [messages, setMessages] = useState(opening);
  const [muted, setMuted] = useState(false);
  /* the last message I've had on screen */
  const [read, setRead] = useState(2);
  const [big, setBig] = useState<Big>();
  const taps = useRef(0);
  const [cooling, setCooling] = useState(0);
  const [said, setSaid] = useState('');
  const [used, setUsed] = useState<Record<string, number>>({});
  const ids = useRef(10);
  const minutes = useRef(870);
  const stage = useArrivals(styles, collapsed, muted, held);
  const replies = useRef(0);
  /* timers call these later, so they read the latest of everything */
  const now = useRef({ mood, muted, say: stage.say });
  now.current = { mood, muted, say: stage.say };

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
  const opens = () => {
    const at = stamp();
    setMessages((all) => all.map((m) => (m.from === 'me' && !m.seenAt ? { ...m, seenAt: at } : m)));
  };

  const receive = (text: string) => {
    opens();
    const id = add('opp', text);
    now.current.say({ id, from: 'opp', text });
    setSaid(isEmoji(text) ? `Saksham sent ${text} ${emojis[text]}` : `Saksham: ${text}`);
    if (!now.current.muted) buzz();
  };

  /* one reply on its way at a time */
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pending.current), []);
  const answer = () => {
    if (pending.current) return;
    const { min, max } = timing.reply;
    pending.current = setTimeout(
      () => {
        pending.current = undefined;
        /* words and a single emoji in turn, so both arrivals get seen */
        receive(replyTo(now.current.mood, (replies.current += 1) % 2 === 0));
      },
      (min + Math.random() * (max - min)) * 1000,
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
    const timers = ['Not over yet', '🎉'].map((text, i) => setTimeout(() => later.current(text), (timing.demo + i * 0.2) * 1000));
    return () => timers.forEach(clearTimeout);
  }, []);

  const unseen = messages.filter((m) => m.from === 'opp' && m.id > read);

  return {
    messages,
    unread: open ? 0 : unseen.length,
    firstUnread: unseen[0]?.id,
    arrival: stage.arrival,
    dots: stage.dots,
    undot: stage.undot,
    replay: stage.replay,
    big,
    play: (emoji: string, from: Who) => setBig({ n: (taps.current += 1), emoji, side: sideOf[from] }),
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
