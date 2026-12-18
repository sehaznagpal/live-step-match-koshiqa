import { useState, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ShoePop, type ShoeInfo } from './ShoePop';
import { motion, useReducedMotion } from 'framer-motion';
import { countUp, live } from '../motion';
import { CountUp } from '../components/animated';
import { useFillInView } from '../components/atoms';
import { ShoeIcon } from '../components/atoms';
import { spreadMax, stepCap, type Snapshot } from './data';
import { Press, type InfoSheetKind } from './InfoSheets';

function Enter({ order, children, className }: { order: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const { delay, stagger, distance, duration, ease } = live.content;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, ease, delay: reduced ? 0 : delay + order * stagger }}
    >
      {children}
    </motion.div>
  );
}

type Open = (kind: InfoSheetKind) => void;

export type ShoeSteps = 'both' | 'icon' | 'total';

export type SummaryStyle = 'scorecard' | 'rings' | 'stat-rings' | 'single-ring';

type Kind = 'steps' | 'spread';
const names: Record<Kind, string> = { steps: 'Steps', spread: 'Spread score' };
const fmt = (n: number) => n.toLocaleString('en-US');
const max: Record<Kind, number> = { steps: stepCap, spread: spreadMax };

type Props = { data: Snapshot; onOpen: Open; variant: SummaryStyle; shoeSteps: ShoeSteps; shoes: { you?: ShoeInfo; opp?: ShoeInfo } };

type Pop = (side: 'you' | 'opp', anchor: HTMLElement) => void;

function Value({ kind, side, props, onPop }: { kind: Kind; side: 'you' | 'opp'; props: Props; onPop?: Pop }) {
  const shoe = onPop && props.shoes[side];
  const value = total(props, side, kind);
  return (
    <span className={`side-${side} stat-side`}>
      <Press
        className="value hit"
        aria-label={`${side === 'you' ? 'Your' : "Saksham's"} ${names[kind]}: ${fmt(value)} of ${fmt(max[kind])}`}
        onClick={(event) => (shoe ? onPop!(side, event.currentTarget) : props.onOpen(side === 'you' ? kind : kind === 'steps' ? 'oppSteps' : 'oppSpread'))}
      >
        <span className="value-number">
          <CountUp value={value} />
          {shoe && props.shoeSteps !== 'total' && (
            <span className="value-shoe" aria-hidden>
              <ShoeIcon owner={side === 'you' ? 'You' : 'Opponent'} size={28} flame="off" />
            </span>
          )}
        </span>
      </Press>
    </span>
  );
}

function Label({ kind, onOpen, text = names[kind] }: { kind: Kind; onOpen: Open; text?: string }) {
  return (
    <Press className="stat-label hit" aria-label={`How ${names[kind]} points are worked out`} onClick={() => onOpen(kind)}>
      <img src={`/assets/${kind}.svg`} width={18} height={18} alt="" />
      <span>{text}</span>
    </Press>
  );
}

const sides = ['you', 'opp'] as const;
const kinds: Kind[] = ['steps', 'spread'];
const synced = { you: 'You, live', opp: 'Saksham, 2h ago' };

function SyncPills() {
  return (
    <div className="sync-pills">
      <span className="classic-sync is-live">
        <span className="sync-dot sync-live" />
        You · live
      </span>
      <span className="classic-sync">
        <img src="/assets/icons/refresh-sm.svg" width={12} height={12} alt="" />
        Saksham · 2h ago
      </span>
    </div>
  );
}

function ScoreSync() {
  return (
    <div className="score-sync">
      <span className="classic-sync is-live">
        <span className="sync-dot sync-live" aria-hidden />
        <span aria-hidden>Live</span>
        <span className="sr-only">You, live</span>
      </span>
      <span className="classic-sync">
        <img src="/assets/icons/refresh-sm.svg" width={12} height={12} alt="" />
        <span aria-hidden>2h ago</span>
        <span className="sr-only">Saksham, synced 2h ago</span>
      </span>
    </div>
  );
}

function Sync({ coloured }: { coloured: boolean }) {
  return (
    <div className={`sync-foot${coloured ? ' is-coloured' : ''}`}>
      {sides.map((side) => (
        <span key={side} className={`sync-line side-${side}`}>
          <span className={`sync-dot sync-${side === 'you' ? 'live' : 'stale'}`} />
          {synced[side]}
        </span>
      ))}
    </div>
  );
}

const total = (props: Props, side: 'you' | 'opp', kind: Kind) => props.data[side][kind];
const share = (props: Props, side: 'you' | 'opp', kind: Kind) => Math.min(1, total(props, side, kind) / max[kind]);
const short = (n: number) => `${(n / 1000).toFixed(1)}k`;

function Arc({ r, width, value, color, shown }: { r: number; width: number; value: number; color: string; shown: boolean }) {
  const reduced = useReducedMotion();
  const circle = { cx: 60, cy: 60, r, fill: 'none', strokeWidth: width };
  return (
    <>
      <circle {...circle} stroke="var(--bg-sunken)" />
      <motion.circle
        {...circle}
        stroke={color}
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={shown || reduced ? { pathLength: value, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: reduced ? 0 : countUp.duration, ease: countUp.ease }}
      />
    </>
  );
}

const who = { you: 'Your', opp: "Saksham's" };

function PlayerRing({ side, props }: { side: 'you' | 'opp'; props: Props }) {
  const [ref, shown] = useFillInView<HTMLDivElement>();
  return (
    <div className={`player-ring side-${side}`} ref={ref}>
      <div className="ring-face">
        <svg viewBox="0 0 120 120" aria-hidden>
          <Arc r={56} width={6} value={share(props, side, 'steps')} color={`var(--${side})`} shown={shown} />
          <Arc r={45} width={6} value={share(props, side, 'spread')} color="var(--ring-light)" shown={shown} />
        </svg>
        {kinds.map((kind) => {
          const value = total(props, side, kind);
          return (
            <Press
              key={kind}
              className={`ring-${kind}`}
              aria-label={`${who[side]} ${names[kind]}: ${fmt(value)} of ${fmt(max[kind])}`}
              onClick={() => props.onOpen(side === 'you' ? kind : kind === 'steps' ? 'oppSteps' : 'oppSpread')}
            >
              {kind === 'steps' ? short(value) : value}
            </Press>
          );
        })}
      </div>
    </div>
  );
}

function PlayerRings({ props }: { props: Props }) {
  return (
    <div className="player-rings">
      <PlayerRing side="you" props={props} />
      <div className="ring-legend">
        {kinds.map((kind) => (
          <Press key={kind} className="legend-row hit" aria-label={`How ${names[kind]} points are worked out`} onClick={() => props.onOpen(kind)}>
            <b>
              <i className={`swatch-${kind} side-you`} />
              {names[kind]}
              <i className={`swatch-${kind} side-opp`} />
            </b>
            <small>/{fmt(max[kind])}</small>
          </Press>
        ))}
      </div>
      <PlayerRing side="opp" props={props} />
    </div>
  );
}

function StatRing({ kind, props }: { kind: Kind; props: Props }) {
  const [ref, shown] = useFillInView<HTMLDivElement>();
  return (
    <div className="stat-ring" ref={ref}>
      <Press className="ring-dial" aria-label={`How ${names[kind]} points are worked out`} onClick={() => props.onOpen(kind)}>
        <svg viewBox="0 0 120 120" aria-hidden>
          <Arc r={56} width={5} value={share(props, 'you', kind)} color="var(--you)" shown={shown} />
          <Arc r={46} width={5} value={share(props, 'opp', kind)} color="var(--opp)" shown={shown} />
        </svg>
        <span className="ring-centre">
          <img src={`/assets/${kind}.svg`} width={20} height={20} alt="" />
          <small>/{fmt(max[kind])}</small>
        </span>
      </Press>
      <span className="ring-title">{names[kind]}</span>
      <div className="ring-pills">
        {sides.map((side) => (
          <Press
            key={side}
            className={`ring-pill hit side-${side}`}
            aria-label={`${who[side]} ${names[kind]}: ${fmt(total(props, side, kind))} of ${fmt(max[kind])}`}
            onClick={() => props.onOpen(side === 'you' ? kind : kind === 'steps' ? 'oppSteps' : 'oppSpread')}
          >
            {fmt(total(props, side, kind))}
          </Press>
        ))}
      </div>
    </div>
  );
}

function ClassicRing({ side, props }: { side: 'you' | 'opp'; props: Props }) {
  const [ref, shown] = useFillInView<HTMLDivElement>();
  const percent = Math.round(share(props, side, 'steps') * 100);
  return (
    <div className={`classic-ring side-${side}`} ref={ref}>
      <Press
        className="classic-dial"
        aria-label={`${who[side]} steps: ${percent}% of 15,000`}
        onClick={() => props.onOpen(side === 'you' ? 'steps' : 'oppSteps')}
      >
        <svg viewBox="0 0 120 120" aria-hidden>
          <Arc r={54} width={10} value={share(props, side, 'steps')} color={`var(--${side})`} shown={shown} />
        </svg>
        <b>{percent}%</b>
      </Press>
      <small>of 15k steps</small>
    </div>
  );
}

function Classic({ props }: { props: Props }) {
  return (
    <>
      <h3 className="summary-heading">Scoreboard</h3>
      <div className="classic-middle">
        <ClassicRing side="you" props={props} />
        <div className="classic-stats">
          {kinds.map((kind) => (
            <div key={kind} className="classic-row">
              <Value kind={kind} side="you" props={props} />
              <Press className="classic-label hit" aria-label={`How ${names[kind]} points are worked out`} onClick={() => props.onOpen(kind)}>
                {kind === 'steps' ? 'Steps' : 'Spread'}
              </Press>
              <Value kind={kind} side="opp" props={props} />
            </div>
          ))}
        </div>
        <ClassicRing side="opp" props={props} />
      </div>
      <SyncPills />
    </>
  );
}

export function MatchSummary(props: Props) {
  const { onOpen, variant } = props;
  const [pop, setPop] = useState<{ side: 'you' | 'opp'; anchor: HTMLElement }>();
  const toggle: Pop = (side, anchor) => setPop((now) => (now?.side === side ? undefined : { side, anchor }));
  const info = pop && props.shoes[pop.side];
  return (
    <Enter order={2}>
      <div className={`summary summary-${variant}`} role="group" aria-label="Scoreboard">
        {variant === 'single-ring' ? (
          <Classic props={props} />
        ) : (
          <>
            <h3 className="summary-heading">Scoreboard</h3>
            {variant === 'rings' ? (
              <PlayerRings props={props} />
            ) : variant === 'stat-rings' ? (
              <div className="stat-rings">
                {kinds.map((kind) => (
                  <StatRing key={kind} kind={kind} props={props} />
                ))}
              </div>
            ) : (
              kinds.map((kind) => (
                <div key={kind} className="stat">
                  <Value kind={kind} side="you" props={props} onPop={kind === 'steps' ? toggle : undefined} />
                  <Label kind={kind} onOpen={onOpen} text={kind === 'steps' && props.shoeSteps !== 'icon' ? 'Total steps' : undefined} />
                  <Value kind={kind} side="opp" props={props} onPop={kind === 'steps' ? toggle : undefined} />
                </div>
              ))
            )}
            {variant === 'stat-rings' ? <Sync coloured /> : variant === 'scorecard' ? <ScoreSync /> : <SyncPills />}
          </>
        )}
      </div>
      <AnimatePresence>
        {pop && info && variant === 'scorecard' && (
          <ShoePop key={pop.side} side={pop.side} anchor={pop.anchor} shoe={info} onClose={() => setPop(undefined)} />
        )}
      </AnimatePresence>
    </Enter>
  );
}
