import { useContext, useState, type ReactNode } from 'react';
import { GuideContext } from '../guide/context';
import { AnimatePresence } from 'framer-motion';
import { ShoePop, type ShoeInfo } from './ShoePop';
import { motion, useReducedMotion } from 'framer-motion';
import { live } from '../motion';
import { CountUp } from '../components/animated';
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

export type SummaryStyle = 'table' | 'centred' | 'rows';

type Kind = 'steps' | 'spread';
const names: Record<Kind, string> = { steps: 'Steps', spread: 'Spread score' };
const fmt = (n: number) => n.toLocaleString('en-US');
const max: Record<Kind, number> = { steps: stepCap, spread: spreadMax };

type Props = { data: Snapshot; onOpen: Open; variant: SummaryStyle; shoes: { you?: ShoeInfo; opp?: ShoeInfo } };

type Who = 'you' | 'opp';
type Pop = (side: Who, anchor: HTMLElement) => void;

const total = (props: Props, side: 'you' | 'opp', kind: Kind) => props.data[side][kind];

/* the value, with a small Shoe hung beside its steps once a Shoe has added to them */
function Value({ kind, side, props, onPop }: { kind: Kind; side: Who; props: Props; onPop: Pop }) {
  const shoe = kind === 'steps' ? props.shoes[side] : undefined;
  const value = total(props, side, kind);
  return (
    <span className={`side-${side} stat-side`}>
      <Press
        className="value hit"
        aria-label={`${side === 'you' ? 'Your' : "Saksham's"} ${names[kind]}: ${fmt(value)} of ${fmt(max[kind])}${shoe ? '. Includes 2× Shoe boost' : ''}`}
        onClick={(event) => (shoe ? onPop(side, event.currentTarget) : props.onOpen(side === 'you' ? kind : kind === 'steps' ? 'oppSteps' : 'oppSpread'))}
      >
        <span className="value-number">
          <CountUp value={value} />
          {shoe && (
            <span className="value-shoe" role="img" aria-label="Includes 2× Shoe boost">
              <ShoeIcon owner={side === 'you' ? 'You' : 'Opponent'} size={20} />
            </span>
          )}
        </span>
      </Press>
    </span>
  );
}

function Label({ kind, onOpen }: { kind: Kind; onOpen: Open }) {
  return (
    <Press className="stat-label hit" aria-label={`How ${names[kind]} points are worked out`} onClick={() => onOpen(kind)}>
      <span>{labels[kind]}</span>
    </Press>
  );
}

const sides = ['you', 'opp'] as const;
const kinds: Kind[] = ['steps', 'spread'];
const labels: Record<Kind, string> = { steps: 'Total steps', spread: 'Spread score' };
const who = { you: 'You', opp: 'Saksham' };

const Title = () => <h3 className="sb-title">Scoreboard</h3>;

/* "● Live" and "● 2h ago": a neutral pill, or bare text in the Table's own row */
function SyncPill({ side, plain }: { side: Who; plain?: boolean }) {
  const guide = useContext(GuideContext);
  return (
    <button type="button" className={`guide-sync-link sync-pill${side === 'you' ? ' is-live' : ''}${plain ? ' is-plain' : ''}`} onClick={() => guide('live')}>
      <i aria-hidden />
      <span aria-hidden>{side === 'you' ? 'Live' : '2h ago'}</span>
      <span className="sr-only">{side === 'you' ? 'You, live' : 'Saksham, synced 2h ago'}. How syncing works</span>
    </button>
  );
}

type Layout = { props: Props; onPop: Pop };

function Rows({ props, onPop }: Layout) {
  return (
    <>
      <div className="sb-row sb-head">
        <Title />
        {kinds.map((kind) => (
          <Label key={kind} kind={kind} onOpen={props.onOpen} />
        ))}
      </div>
      {sides.map((side) => (
        <div key={side} className="sb-row sb-line">
          <span className={`sb-who side-${side}`}>
            <b>{who[side]}</b>
            <SyncPill side={side} plain />
          </span>
          {kinds.map((kind) => (
            <Value key={kind} kind={kind} side={side} props={props} onPop={onPop} />
          ))}
        </div>
      ))}
    </>
  );
}

function Table({ props, onPop }: Layout) {
  return (
    <>
      <div className="sb-row sb-head">
        <Title />
        {sides.map((side) => (
          <b key={side} className={`side-${side}`}>
            {who[side]}
          </b>
        ))}
      </div>
      {kinds.map((kind) => (
        <div key={kind} className="sb-row sb-line">
          <Label kind={kind} onOpen={props.onOpen} />
          {sides.map((side) => (
            <Value key={side} kind={kind} side={side} props={props} onPop={onPop} />
          ))}
        </div>
      ))}
      <div className="sb-row sb-line">
        <span className="stat-label">Last synced</span>
        {sides.map((side) => (
          <SyncPill key={side} side={side} plain />
        ))}
      </div>
    </>
  );
}

function Centred({ props, onPop }: Layout) {
  return (
    <>
      <Title />
      {kinds.map((kind) => (
        <div key={kind} className="sb-row sb-line">
          <Value kind={kind} side="you" props={props} onPop={onPop} />
          <Label kind={kind} onOpen={props.onOpen} />
          <Value kind={kind} side="opp" props={props} onPop={onPop} />
        </div>
      ))}
      <div className="sb-row sb-foot">
        {sides.map((side) => (
          <SyncPill key={side} side={side} />
        ))}
      </div>
    </>
  );
}

const layouts = { table: Table, centred: Centred, rows: Rows };

export function MatchSummary(props: Props) {
  const [pop, setPop] = useState<{ side: 'you' | 'opp'; anchor: HTMLElement }>();
  const toggle: Pop = (side, anchor) => setPop((now) => (now?.side === side ? undefined : { side, anchor }));
  const info = pop && props.shoes[pop.side];
  const Layout = layouts[props.variant];
  return (
    <Enter order={2}>
      <div className={`sb-section summary sb sb-${props.variant}`} role="group" aria-label="Scoreboard">
        <Layout key={props.variant} props={props} onPop={toggle} />
      </div>
      <AnimatePresence>{pop && info && <ShoePop key={pop.side} side={pop.side} anchor={pop.anchor} shoe={info} onClose={() => setPop(undefined)} />}</AnimatePresence>
    </Enter>
  );
}
