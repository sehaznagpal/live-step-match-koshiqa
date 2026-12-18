import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing, instant } from '../motion';
import { Pressable, StatusBar } from '../components/atoms';
import { useTrap } from '../chat/Dock';
import { rules, tabs, tips, type Step } from './content';
import { visuals } from './visuals';
import type { GuideAt } from './context';

/* every step in order, the rules page last */
const pages = tabs.flatMap((tab) => (tab.steps.length ? tab.steps.map((_, step) => ({ tab: tab.id, step })) : [{ tab: tab.id, step: 0 }]));

function Expand({ label, lines, className = 'guide-more' }: { label: string; lines: string[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className={className}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{label}</span>
        <img src={`/assets/icons/chevron-${open ? 'up' : 'down'}.svg`} width={16} height={16} alt="" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="guide-more-body"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0.2 } : timing.spring}
          >
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Words({ name, at, count, step }: { name: string; at: number; count: number; step: Step }) {
  return (
    <>
      <p className="guide-eyebrow">
        {name} · {at + 1} of {count}
      </p>
      <h2>{step.title}</h2>
      <p className="guide-body">{step.body}</p>
      {step.more && <Expand {...step.more} />}
      {step.tip && (
        <div className="guide-tip">
          <img src="/assets/torty-face.png" width={48} height={48} alt="Torty" />
          <p>{step.tip}</p>
        </div>
      )}
    </>
  );
}

function RulesPage() {
  return (
    <>
      <h2>Tips</h2>
      <ul className="guide-tips">
        {tips.map((tip) => (
          <li key={tip.line}>
            <span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={tip.icon} />
              </svg>
            </span>
            {tip.line}
          </li>
        ))}
      </ul>
      <h2>Rules</h2>
      {rules.map((rule) => (
        <Expand key={rule.line} label={rule.line} lines={[rule.more]} className="guide-more is-rule" />
      ))}
    </>
  );
}

export function Guide({ from, onClose }: { from: GuideAt; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [{ index, dir }, setAt] = useState(() => ({ index: Math.max(0, pages.findIndex((p) => p.tab === from.tab && p.step === from.step)), dir: 1 }));
  const start = useRef<{ x: number; y: number; top: number }>(undefined);
  useTrap(ref, onClose);

  const page = pages[index];
  const tab = tabs.find((t) => t.id === page.tab)!;
  const step = tab.steps[page.step];
  const Visual = step && visuals[step.visual];
  const last = index === pages.length - 1;
  const go = (to: number) => {
    if (to >= 0 && to < pages.length && to !== index) setAt({ index: to, dir: to > index ? 1 : -1 });
  };
  const goTab = (id: string) => go(pages.findIndex((p) => p.tab === id));

  useEffect(() => {
    ref.current?.querySelector('[role="tab"][aria-selected="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [tab.id]);

  const arrows = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const at = tabs.findIndex((t) => t.id === tab.id) + (e.key === 'ArrowRight' ? 1 : -1);
    const next = tabs[(at + tabs.length) % tabs.length];
    goTab(next.id);
    ref.current?.querySelector<HTMLElement>(`#guide-tab-${next.id}`)?.focus();
  };

  /* sideways moves a step, down from the top closes */
  const swipe = {
    onPointerDown: (e: PointerEvent) => {
      const skip = (e.target as Element).closest('input, [role="tablist"], [data-noswipe]');
      start.current = skip ? undefined : { x: e.clientX, y: e.clientY, top: ref.current!.querySelector('.guide-scroll')?.scrollTop ?? 0 };
    },
    onPointerUp: (e: PointerEvent) => {
      const from = start.current;
      start.current = undefined;
      if (!from) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      else if (dy > 96 && dy > Math.abs(dx) && from.top <= 0) onClose();
    },
  };
  const slide = reduced ? 0 : 40;

  return (
    <motion.div
      ref={ref}
      className="guide"
      role="dialog"
      aria-modal
      aria-label="Step Match guide"
      tabIndex={-1}
      initial={reduced ? { opacity: 0 } : { y: '100%' }}
      animate={reduced ? { opacity: 1 } : { y: 0 }}
      exit={reduced ? { opacity: 0 } : { y: '100%' }}
      transition={reduced ? { duration: 0.2 } : timing.sheet}
      {...swipe}
    >
      <StatusBar />
      <header className="guide-head">
        <Pressable className="guide-close" aria-label="Close guide" onClick={onClose}>
          <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
        </Pressable>
        <h1>How Step Match works</h1>
      </header>
      <div className="guide-tabs" role="tablist" aria-label="Guide sections" onKeyDown={arrows}>
        {tabs.map((t) => (
          <button key={t.id} id={`guide-tab-${t.id}`} type="button" role="tab" aria-selected={t.id === tab.id} tabIndex={t.id === tab.id ? 0 : -1} onClick={() => goTab(t.id)}>
            {t.id === tab.id && <motion.span layoutId="guide-pill" className="guide-tab-pill" transition={reduced ? instant : timing.spring} />}
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      <div className="guide-progress" aria-hidden>
        <motion.span initial={false} animate={{ width: `${((index + 1) / pages.length) * 100}%` }} transition={reduced ? instant : timing.spring} />
      </div>
      <p className="sr-only" aria-live="polite">
        {step ? `${tab.name}, step ${page.step + 1} of ${tab.steps.length}` : tab.name}
      </p>

      <div className="guide-panel" role="tabpanel" aria-labelledby={`guide-tab-${tab.id}`}>
        {Visual && (
          <div className="guide-visual">
            <AnimatePresence initial={false}>
              <motion.div key={index} className="guide-frame" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: timing.step }}>
                <Visual />
              </motion.div>
            </AnimatePresence>
          </div>
        )}
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={index}
            className="guide-scroll"
            custom={dir}
            variants={{ in: (d: number) => ({ opacity: 0, x: d * slide }), on: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: -d * slide }) }}
            initial="in"
            animate="on"
            exit="out"
            transition={{ duration: timing.step / 2 }}
          >
            {step ? <Words name={tab.name} at={page.step} count={tab.steps.length} step={step} /> : <RulesPage />}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="guide-foot">
        <button type="button" className="guide-back" disabled={!index} onClick={() => go(index - 1)}>
          Back
        </button>
        <Pressable className="guide-next" onClick={() => (last ? onClose() : go(index + 1))}>
          {last ? 'Got it' : 'Next'}
        </Pressable>
      </footer>
    </motion.div>
  );
}
