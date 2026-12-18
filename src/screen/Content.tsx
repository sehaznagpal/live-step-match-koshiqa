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

export type ShoeSteps = 'both' | 'icon' | 'total';

export type SummaryStyle = 'table' | 'centred' | 'rows';

type Kind = 'steps' | 'spread';
const names: Record<Kind, string> = { steps: 'Steps', spread: 'Spread score' };
const fmt = (n: number) => n.toLocaleString('en-US');
const max: Record<Kind, number> = { steps: stepCap, spread: spreadMax };

type Props = { data: Snapshot; onOpen: Open; variant: SummaryStyle; shoeSteps: ShoeSteps; shoes: { you?: ShoeInfo; opp?: ShoeInfo } };

type Pop = (side: 'you' | 'opp', anchor: HTMLElement) => void;

const total = (props: Props, side: 'you' | 'opp', kind: Kind) => props.data[side][kind];

function Value({ kind, side, props, onPop }: { kind: Kind; side: 'you' | 'opp'; props: Props; onPop: Pop }) {
  const shoe = kind === 'steps' ? props.shoes[side] : undefined;
  const value = total(props, side, kind);
  return (
    <span className={`side-${side} stat-side`}>
      <Press
        className="value hit"
        aria-label={`${side === 'you' ? 'Your' : "Saksham's"} ${names[kind]}: ${fmt(value)} of ${fmt(max[kind])}`}
        onClick={(event) => (shoe ? onPop(side, event.currentTarget) : props.onOpen(side === 'you' ? kind : kind === 'steps' ? 'oppSteps' : 'oppSpread'))}
      >
        <span className="value-number">
          <CountUp value={value} />
          {shoe && props.shoeSteps !== 'total' && (
            <span className="value-shoe" aria-hidden>
              <ShoeIcon owner={side === 'you' ? 'You' : 'Opponent'} size={props.variant === 'centred' ? 24 : 28} flame="off" />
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
      <span>{text}</span>
    </Press>
  );
}

const sides = ['you', 'opp'] as const;
const kinds: Kind[] = ['steps', 'spread'];

const who = { you: 'You', opp: 'Saksham' };

/* "● Live" and "↻ 2h ago" */
function SyncText({ side }: { side: 'you' | 'opp' }) {
  const guide = useContext(GuideContext);
  return (
    <button type="button" className="guide-sync-link" onClick={() => guide('live')}>
      {side === 'you' ? <span className="sync-dot sync-live" aria-hidden /> : <img src="/assets/icons/refresh-sm.svg" width={11} height={11} alt="" />}
      <span aria-hidden>{side === 'you' ? 'Live' : '2h ago'}</span>
      <span className="sr-only">{side === 'you' ? 'You, live' : 'Saksham, synced 2h ago'}. How syncing works</span>
    </button>
  );
}

const Heading = () => <h3 className="summary-heading">Scoreboard</h3>;

const labelText = (props: Props, kind: Kind) => (kind === 'steps' && props.shoeSteps !== 'icon' ? 'Total steps' : undefined);

function Table({ props, onPop }: { props: Props; onPop: Pop }) {
  return (
    <div className="sb-body">
      <div className="sb-row sb-head">
        <span className="sb-title">
          <Heading />
          <small>Totals so far</small>
        </span>
        {sides.map((side) => (
          <span key={side} className={`sb-player side-${side}`}>
            <b>{who[side]}</b>
            <small>
              <SyncText side={side} />
            </small>
          </span>
        ))}
      </div>
      {kinds.map((kind) => (
        <div key={kind} className="sb-row">
          <Label kind={kind} onOpen={props.onOpen} text={labelText(props, kind)} />
          {sides.map((side) => (
            <Value key={side} kind={kind} side={side} props={props} onPop={onPop} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Centred({ props, onPop }: { props: Props; onPop: Pop }) {
  return (
    <div className="sb-body">
      {kinds.map((kind) => (
        <div key={kind} className="sb-row">
          <Value kind={kind} side="you" props={props} onPop={onPop} />
          <Label kind={kind} onOpen={props.onOpen} text={labelText(props, kind)} />
          <Value kind={kind} side="opp" props={props} onPop={onPop} />
        </div>
      ))}
      <div className="sb-row sb-foot">
        {sides.map((side) => (
          <span key={side} className={`sb-pill${side === 'you' ? ' is-live' : ''}`}>
            <SyncText side={side} />
          </span>
        ))}
      </div>
    </div>
  );
}

function Rows({ props, onPop }: { props: Props; onPop: Pop }) {
  return (
    <div className="sb-body">
      <div className="sb-row sb-head">
        <Heading />
        {kinds.map((kind) => (
          <Label key={kind} kind={kind} onOpen={props.onOpen} text={labelText(props, kind)} />
        ))}
      </div>
      {sides.map((side) => (
        <div key={side} className="sb-row">
          <span className={`sb-who side-${side}`}>
            <img src={`/assets/avatar-${side}.jpg`} alt="" />
            <span>
              <b>{who[side]}</b>
              <small>
                <SyncText side={side} />
              </small>
            </span>
          </span>
          {kinds.map((kind) => (
            <Value key={kind} kind={kind} side={side} props={props} onPop={onPop} />
          ))}
        </div>
      ))}
    </div>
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
      <div className={`summary sb sb-${props.variant}`} role="group" aria-label="Scoreboard">
        {/* Table and Players as rows carry the heading in their header row */}
        {props.variant === 'centred' && <Heading />}
        <Layout key={props.variant} props={props} onPop={toggle} />
      </div>
      <AnimatePresence>{pop && info && <ShoePop key={pop.side} side={pop.side} anchor={pop.anchor} shoe={info} onClose={() => setPop(undefined)} />}</AnimatePresence>
    </Enter>
  );
}
