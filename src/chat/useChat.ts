import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Side } from '../components/atoms';
import { chat as timing } from '../motion';
import { emojis, isEmoji, plain, replyTo, type MatchMood } from './data';

export type Who = 'me' | 'opp';
export type Message = { id: number; from: Who; text: string; at: number; seenAt?: number };
export type Style = 'speak' | 'envelope' | 'dropin';
export type Phase = 'typing' | 'travel' | 'speak' | 'flip' | 'fold' | 'leave';
export type Point = { x: number; y: number };
/* `typing` is seconds of dots first; `read` is Saksham opening what I sent; `origin` is where mine sets off */
type Line = { from: Who; text: string; id: number; typing?: number; read?: boolean; origin?: Point; away?: boolean };
/* `side` sent it, `over` is whose avatar it plays on */
export type Arrival = Line & { side: Side; over: Side; emoji: boolean; phase: Phase; style: Style };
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

const other = (side: Side): Side => (side === 'You' ? 'Opponent' : 'You');

/* where a line starts once any dots are done */
const opening_ = (style: Style, line: Line): Phase => {
  const emoji = isEmoji(line.text);
  if (style === 'envelope') return 'travel';
  if (style === 'dropin') return emoji && !(line.from === 'me' && line.away) ? 'travel' : 'speak';
  return emoji ? 'flip' : 'speak';
};

function place(line: Line, style: Style, phase: Phase): Arrival {
  const side = sideOf[line.from];
  const over = style !== 'speak' && phase !== 'typing' ? other(side) : side;
  return { ...line, side, over, emoji: isEmoji(line.text), phase, style };
}

/* what follows each phase; nothing means it is over */
function next(now: Arrival): Phase | undefined {
  const { phase, style, emoji, from, read, away } = now;
  if (phase === 'typing') return opening_(style, now);
  if (phase === 'travel') return style === 'envelope' && from === 'me' && !read && away ? 'leave' : emoji ? 'flip' : 'speak';
  if (phase === 'speak') return style === 'envelope' ? 'fold' : 'leave';
  if (phase === 'leave') return undefined;
  return 'leave';
}

function seconds({ phase, style, emoji, from, typing, away }: Arrival, reduced: boolean) {
  const { envelope, drop, speak, flip } = timing;
  const landing = reduced ? 0 : drop.appear + drop.widen + drop.glide + drop.squash;
  if (phase === 'typing') return typing!;
  if (phase === 'travel') return reduced ? 0 : style === 'envelope' ? envelope.fly + envelope.settle : landing;
  if (phase === 'flip') return flip.turn + flip.loop;
  if (phase === 'fold') return reduced ? 0 : envelope.close;
  if (phase === 'leave') return style === 'envelope' ? envelope.arc : style === 'dropin' ? drop.chat : emoji ? flip.turn : speak.leave;
  if (style === 'envelope') return (reduced ? 0 : envelope.grow + envelope.flap + envelope.card) + envelope.hold;
  if (style === 'dropin') return landing + (from === 'me' && away ? drop.offline : drop.hold);
  return speak.hold;
}

/* one arrival at a time, the rest wait their turn */
function useArrivals(style: Style, muted: boolean, held: boolean, arrive: (line: Line) => number, opened: () => void) {
  const [queue, setQueue] = useState<Line[]>([]);
  const [current, setCurrent] = useState<Arrival>();
  const reduced = !!useReducedMotion();
  const land = useRef(arrive);
  land.current = arrive;
  const open = useRef(opened);
  open.current = opened;

  /* what can't be shown still has to happen */
  const settle = (line: Line) => {
    if (line.read) open.current();
    else if (line.from === 'opp') land.current(line);
  };

  useEffect(() => {
    if (!muted) return;
    /* whatever had not arrived yet goes straight to the thread */
    if (current?.phase === 'typing') land.current(current);
    queue.forEach(settle);
    setQueue([]);
    setCurrent(undefined);
  }, [muted]);

  useEffect(() => {
    if (current || held || !queue.length) return;
    const timer = setTimeout(() => {
      const line = queue[0];
      setQueue((all) => all.slice(1));
      /* only an envelope has something to open; the others just turn the badge into the tick */
      if (line.read && style !== 'envelope') {
        open.current();
        if (style === 'dropin') return;
      }
      /* with no dots first, it lands as it starts */
      const id = line.from === 'opp' && !line.typing ? land.current(line) : line.id;
      const phase = line.typing ? 'typing' : line.read ? (isEmoji(line.text) ? 'flip' : 'speak') : opening_(style, line);
      setCurrent(place({ ...line, id }, style, phase));
    }, timing.gap * 1000);
    return () => clearTimeout(timer);
  }, [current, held, queue]);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => {
      const phase = next(current);
      if (!phase) return setCurrent(undefined);
      const id = current.phase === 'typing' ? land.current(current) : current.id;
      /* he has seen it once it has played: the badge turns into the tick */
      if (phase === 'leave' && current.from === 'me' && !current.away && current.style !== 'speak') open.current();
      setCurrent(place({ ...current, id }, current.style, phase));
    }, seconds(current, reduced) * 1000);
    return () => clearTimeout(timer);
  }, [current]);

  return {
    arrival: held ? undefined : current,
    /* a delivery of mine is using the badge's place on his ring */
    docking: !held && !!current && current.style !== 'speak' && current.phase !== 'typing' && current.over === 'Opponent' && !(current.style === 'envelope' && current.phase === 'leave') && !(current.from === 'me' && current.phase === 'leave' && !current.away),
    /* something of mine is still in the air */
    flying: [...queue, ...(current?.phase === 'travel' ? [current] : [])].some((l) => l.from === 'me' && !l.read),
    say: (line: Line) => {
      if (!muted) setQueue((all) => [...all, line].slice(-6));
      else settle(line);
    },
  };
}

export function useChat({ mood, open, held, demo, synced, style }: { mood: MatchMood; open: boolean; held: boolean; demo: boolean; synced: number; style: Style }) {
  const [messages, setMessages] = useState(opening);
  const [muted, setMuted] = useState(false);
  /* the last message I've had on screen */
  const [seen, setSeen] = useState(2);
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
  const now = useRef({ mood, muted, style, waiting: false });
  Object.assign(now.current, { mood, muted, style });

  const newest = messages[messages.length - 1].id;
  useEffect(() => {
    if (open) setSeen(newest);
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
  now.current.waiting = waiting;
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
    /* with deliveries he opens mine as a step of its own, before this */
    if (now.current.style === 'speak' || now.current.muted) opens();
    const id = add('opp', text);
    setSaid(isEmoji(text) ? `Saksham sent ${text} ${emojis[text]}` : `Saksham: ${plain(text)}`);
    if (!now.current.muted) buzz();
    return id;
  };
  const stage = useArrivals(style, muted, held, arrive, opens);
  const say = useRef(stage.say);
  say.current = stage.say;
  const receive = (text: string, typing: number) => say.current({ from: 'opp', text, id: (ids.current += 1), typing });

  /* one reply on its way at a time */
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pending.current), []);
  const read = (id: number, text: string) => say.current({ from: 'me', text, id, read: true });
  const answer = (id: number, mine: string) => {
    if (pending.current) return;
    const { min, max } = timing.reply;
    const dots = timing.typing.min + Math.random() * (timing.typing.max - timing.typing.min);
    pending.current = setTimeout(
      () => {
        pending.current = undefined;
        if (now.current.style !== 'speak' && now.current.waiting) read(id, mine);
        /* words and a single emoji in turn, so both arrivals get seen */
        receive(replyTo(now.current.mood, (replies.current += 1) % 2 === 0), dots);
      },
      (min + Math.random() * (max - min) - dots) * 1000,
    );
  };

  const send = (text: string, origin?: Point, reply = true) => {
    const emoji = isEmoji(text);
    if (!emoji && cooling && reply) return;
    const id = add('me', text);
    if (!now.current.muted) buzz();
    if (reply) answer(id, text);
    say.current({ id, from: 'me', text, origin, away: !synced });
    if (emoji || !reply) return id;
    setUsed((all) => ({ ...all, [text]: Date.now() }));
    setCooling(id);
    return id;
  };

  const handledSync = useRef(synced);
  useEffect(() => {
    if (synced === handledSync.current) return;
    handledSync.current = synced;
    /* with envelopes he opens the one waiting on his ring */
    const last = [...messages].reverse().find((m) => m.from === 'me' && !m.seenAt);
    if (style === 'envelope' && !muted && last) read(last.id, last.text);
    else opens();
  }, [synced]);

  const later = useRef({ receive, send, read });
  later.current = { receive, send, read };
  /* dots, one from him, one from me, then his emoji */
  useEffect(() => {
    if (!demo) return;
    const at = (n: number, run: () => void) => setTimeout(run, (timing.demo + n * 0.2) * 1000);
    let mine = 0;
    const timers = [
      at(0, () => later.current.receive('Not over yet', timing.typing.max)),
      at(1, () => (mine = later.current.send('Coming for you', undefined, false)!)),
      at(2, () => now.current.style !== 'speak' && later.current.read(mine, 'Coming for you')),
      at(3, () => later.current.receive('🎉', 0)),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  /* the badge counts a message once it has landed */
  const flying = stage.arrival?.from === 'opp' ? stage.arrival.id : undefined;
  const unseen = messages.filter((m) => m.from === 'opp' && m.id > seen && m.id !== flying);

  return {
    messages,
    unread: open ? 0 : unseen.length,
    firstUnread: unseen[0]?.id,
    arrival: stage.arrival,
    /* what the envelope on his avatar says */
    delivery: stage.docking || (style !== 'speak' && stage.flying) ? undefined : waiting ? ('waiting' as const) : tick ? ('seen' as const) : undefined,
    style,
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
