import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing, instant } from '../motion';
import { CountUp } from '../components/animated';
import { Pressable, ScrollRootContext, ShoeIcon, SyncLabel, type Side } from '../components/atoms';
import { LimitBar, SlotOption, slots, type Slot } from '../components/shoe';
import { PointsOverview } from '../components/analytics';
import { MatchSummary } from '../screen/Content';
import { Player } from '../screen/Hero';
import { LeadCircle } from '../screen/LeadCircle';
import { snapshot, split } from '../screen/data';
import type { Chat } from '../chat/useChat';

const fmt = (n: number) => n.toLocaleString('en-US');

/* runs one step after another, once; with reduced motion it starts on the last */
function useSequence(times: number[]) {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(reduced ? times.length : 0);
  useEffect(() => {
    if (reduced) return;
    const timers = times.map((t, i) => setTimeout(() => setAt(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);
  return at;
}

function In({ delay = 0, from = { opacity: 0, y: 12 }, className, children, style }: { delay?: number; from?: Record<string, number>; className?: string; children?: ReactNode; style?: CSSProperties }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className} style={style} initial={reduced ? false : from} animate={{ opacity: 1, x: 0, y: 0, rotateY: 0, scale: 1 }} transition={{ ...timing.spring, delay }}>
      {children}
    </motion.div>
  );
}

function Grow({ share, delay = 0, className }: { share: number; delay?: number; className: string }) {
  const reduced = useReducedMotion();
  return <motion.span className={className} initial={reduced ? false : { width: '0%' }} animate={{ width: `${share * 100}%` }} transition={reduced ? instant : { ...timing.spring, delay }} />;
}

/* the live screen's own avatar, podium and lead pill */
const quiet = { arrival: undefined, delivery: undefined, play: () => {} } as unknown as Chat;

function Podiums({ you = 794, opp = 647, oppLive, chat = quiet, pill, children }: { you?: number; opp?: number; oppLive?: boolean; chat?: Chat; pill?: boolean; children?: ReactNode }) {
  const height = (points: number) => 40 + points * 0.16;
  const leader: Side = you >= opp ? 'You' : 'Opponent';
  const player = (side: Side, points: number) => (
    <Player side={side} points={points} height={height(points)} leader={leader === side} chat={chat} badge="corner" hot={side === 'Opponent' && oppLive ? 'jitter' : undefined} onOpen={() => {}} />
  );
  return (
    <div className="guide-stage">
      <div className="stage">
        {player('You', you)}
        {player('Opponent', opp)}
      </div>
      {pill && (
        <In delay={1} className="guide-pill" from={{ opacity: 0, scale: 0.6 }}>
          <LeadCircle leader={leader} gap={Math.abs(you - opp)} onPrize={() => {}} />
        </In>
      )}
      {children}
    </div>
  );
}

function Opponents() {
  return (
    <div className="guide-mid">
      <div className="guide-faces">
        {(['you', 'opp'] as const).map((side) => (
          <In key={side} className={`guide-face side-${side}`} from={{ opacity: 0, x: side === 'you' ? -96 : 96 }}>
            <img src={`/assets/avatar-${side}.jpg`} alt="" />
            <b>{side === 'you' ? 'You' : 'Saksham'}</b>
          </In>
        ))}
      </div>
      <div className="guide-track">
        <Grow share={1} delay={0.4} className="guide-fill" />
      </div>
      <div className="guide-ends">
        <span>12:00 AM</span>
        <span>11:59 PM</span>
      </div>
    </div>
  );
}

const ways = [
  { name: 'Community', often: 'Once a week', how: 'Register before the deadline. Koshiqa matches you with someone at your level at 8 PM or 12 AM.', prize: 'A Booster Card, which doubles your steps on your best stepping day.' },
  { name: 'Friendly', often: 'Once a day', how: 'Invite friends or family. The first to accept plays you.', prize: 'Bragging rights.' },
];

function Ways() {
  return (
    <div className="guide-mid">
      {ways.map((way, i) => (
        <In key={way.name} delay={0.1 + i * 0.3} className="guide-card" from={{ opacity: 0, rotateY: -90 }}>
          <p className="guide-card-head">
            <b>{way.name}</b>
            <span>{way.often}</span>
          </p>
          <p>{way.how}</p>
          <p>
            <b>Prize:</b> {way.prize}
          </p>
        </In>
      ))}
    </div>
  );
}

function TwoParts() {
  return (
    <div className="guide-mid">
      <p className="guide-total">
        <CountUp value={1000} fromZero duration={0.8} />
      </p>
      <div className="guide-track is-tall">
        <Grow share={0.7} className="guide-fill" />
        <Grow share={0.3} delay={0.4} className="guide-fill is-light" />
      </div>
      <In delay={0.2} className="guide-legend">
        <i />
        <span>Step Points</span>
        <b>700</b>
      </In>
      <In delay={0.6} className="guide-legend is-light">
        <i />
        <span>Spread Points</span>
        <b>300</b>
      </In>
    </div>
  );
}

function Slider() {
  const [steps, setSteps] = useState(8000);
  const points = Math.round((Math.min(steps, 15000) / 15000) * 700);
  return (
    <div className="guide-mid">
      <p className="guide-total">
        {points}
        <small>Step Points</small>
      </p>
      <div className="guide-slider">
        <span className="guide-track">
          <span className="guide-fill" style={{ width: `${Math.min(steps, 15000) / 200}%` }} />
        </span>
        <span className={`guide-cap${steps >= 15000 ? ' is-hit' : ''}`}>cap</span>
        <input type="range" min={0} max={20000} step={500} value={steps} aria-label="Steps walked" aria-valuetext={`${fmt(steps)} steps, ${points} Step Points`} onChange={(e) => setSteps(Number(e.target.value))} />
      </div>
      <p className="guide-read">
        <b>{fmt(steps)}</b> steps
      </p>
    </div>
  );
}

const HOURS = ['7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM'];

function HourTaps() {
  const [steps, setSteps] = useState([1000, 400, 0, 600, 200, 800, 0, 0]);
  const score = steps.reduce((sum, s) => sum + Math.min(5, Math.floor(s / 200)), 0);
  return (
    <div className="guide-mid">
      <p className="guide-total">
        {score}
        <small>Spread Score</small>
      </p>
      <div className="guide-hours">
        {steps.map((s, i) => (
          <Pressable key={HOURS[i]} aria-label={`${HOURS[i]}: ${fmt(s)} steps, Spread Score ${Math.min(5, s / 200)} of 5. Add 200 steps`} onClick={() => setSteps((all) => all.map((v, j) => (j === i ? (v >= 1000 ? 0 : v + 200) : v)))}>
            <span className="guide-bar">
              {[4, 3, 2, 1, 0].map((n) => (
                <i key={n} className={n < s / 200 ? 'is-on' : ''} />
              ))}
            </span>
            <small>{HOURS[i]}</small>
          </Pressable>
        ))}
      </div>
      <p className="guide-read">Tap an hour to add 200 steps</p>
    </div>
  );
}

function Scoreboard() {
  return (
    <div className="guide-mid guide-board">
      <MatchSummary data={snapshot} onOpen={() => {}} variant="rows" shoeSteps="both" shoes={{}} />
    </div>
  );
}

function Shoe() {
  const at = useSequence([900]);
  return (
    <div className="guide-mid is-centred">
      <ShoeIcon size={160} flame="ready" />
      <p className="guide-total">
        <CountUp value={at ? 2000 : 1000} duration={0.8} />
        <small>steps counted</small>
      </p>
      <p className="guide-read">1,000 walked with a 2× Shoe on</p>
    </div>
  );
}

function SlotDemo() {
  const at = useSequence([1400]);
  const [picked, setPicked] = useState<Slot>();
  const slot = picked ?? (at ? 'Next' : 'Now');
  return (
    <div className="guide-mid" role="radiogroup" aria-label="Slot">
      {(Object.keys(slots) as Slot[]).map((name) => (
        <SlotOption key={name} selected={slot === name} title={`${name} · ${slots[name].time}`} body={slots[name].body} onClick={() => setPicked(name)} />
      ))}
    </div>
  );
}

function CapDemo() {
  const rows = [
    { label: 'Shoe used at 9,000', walked: 9000, doubled: 2000, counts: 'All 2,000 doubled steps count' },
    { label: 'Shoe used at 14,000', walked: 14000, doubled: 2000, counts: '1,000 count, 1,000 are over the cap' },
  ];
  return (
    <div className="guide-mid">
      <LimitBar style="both" walked={12840} used={0} live={false} capped={false} side="You" />
      {rows.map((row, i) => {
        const inside = Math.min(row.doubled, 15000 - row.walked);
        return (
          <In key={row.label} delay={0.2 + i * 0.3} className="guide-cap-row">
            <p>{row.label}</p>
            <div className="guide-track is-scaled">
              <Grow share={row.walked / 17000} className="guide-fill is-you" />
              <Grow share={inside / 17000} delay={0.4 + i * 0.3} className="guide-fill is-doubled" />
              <Grow share={(row.doubled - inside) / 17000} delay={0.6 + i * 0.3} className="guide-fill is-over" />
              <i style={{ left: `${(15000 / 17000) * 100}%` }} />
            </div>
            <p className="guide-read">{row.counts}</p>
          </In>
        );
      })}
    </div>
  );
}

function Sync() {
  const at = useSequence([1800]);
  return (
    <>
      <Podiums opp={at ? split({ ...snapshot.opp, steps: snapshot.opp.steps + 5000 }, 0).points : 647} />
      <div className="guide-sync">
        <span className="side-you">
          <SyncLabel status="Live" label="Live" />
        </span>
        <span className="side-opp">
          <SyncLabel status={at ? 'Live' : 'Stale'} label={at ? 'Just synced +5,000 steps' : 'Synced 2h ago'} />
        </span>
      </div>
    </>
  );
}

/* the real chart; only the tapped hour's row opens under it, so both stay in view */
function Pace() {
  const box = useRef<HTMLDivElement>(null);
  const nowhere = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [row, setRow] = useState(5);
  useEffect(() => {
    const timer = setTimeout(() => box.current?.querySelector('.hour-hit[aria-label*="1 PM"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true })), reduced ? 0 : 900);
    return () => clearTimeout(timer);
  }, []);
  const pick = (target: EventTarget) => {
    const found = (target as Element).getAttribute('aria-label')?.match(/Show (\d+) (AM|PM)/);
    /* the table runs newest first, from 5 PM */
    if (found) setRow(18 - ((Number(found[1]) % 12) + (found[2] === 'PM' ? 12 : 0)));
  };
  return (
    <ScrollRootContext.Provider value={nowhere}>
      <div className="guide-pace" ref={box} data-noswipe onClickCapture={(e) => pick(e.target)} onKeyDownCapture={(e) => (e.key === 'Enter' || e.key === ' ') && pick(e.target)}>
        <style>{`.guide-pace .hourly-columns + div > :not(:nth-child(${row})) { display: none; }`}</style>
        <PointsOverview emptyHours="dot" />
      </div>
    </ScrollRootContext.Provider>
  );
}

function ChatDemo() {
  const at = useSequence([500, 2200, 5200]);
  const emoji = { id: 2, side: 'Opponent', over: 'Opponent', from: 'opp', text: '🎉', emoji: true, style: 'speak', phase: 'flip' };
  const chat = { ...quiet, arrival: at === 2 ? emoji : undefined, delivery: at >= 3 ? 'waiting' : undefined } as unknown as Chat;
  return (
    <Podiums chat={chat}>
      <AnimatePresence>
        {at === 1 && (
          <motion.span className="guide-speech side-opp" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={timing.spring}>
            Not over yet
          </motion.span>
        )}
      </AnimatePresence>
    </Podiums>
  );
}

function Results() {
  const at = useSequence([1200]);
  return (
    <div className="guide-mid is-centred">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={at} className="guide-result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {at ? (
            <>
              <img src="/assets/avatar-you.jpg" alt="" />
              <p className="guide-total side-you">You won</p>
              <p className="guide-read">794 vs 647 Match Points</p>
            </>
          ) : (
            <>
              <span className="guide-dots">
                <i />
                <i />
                <i />
              </span>
              <p className="guide-read">Verifying step count</p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export const visuals = {
  opponents: Opponents,
  winner: () => <Podiums pill />,
  ways: Ways,
  parts: TwoParts,
  slider: Slider,
  hourTaps: HourTaps,
  scoreboard: Scoreboard,
  shoe: Shoe,
  slots: SlotDemo,
  cap: CapDemo,
  theirs: () => <Podiums oppLive />,
  sync: Sync,
  pace: Pace,
  chat: ChatDemo,
  results: Results,
};

export type Visual = keyof typeof visuals;
