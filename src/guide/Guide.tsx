import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { guide as timing, instant } from '../motion';
import { Pressable, StatusBar } from '../components/atoms';
import { useTrap } from '../chat/Dock';
import { tabs } from './content';
import { LiveLook } from './kit';
import type { Style } from '../chat/useChat';
import type { SummaryStyle } from '../screen/Content';
import { scenes } from './scenes';
import { Rules } from './scenes/Rules';
import type { GuideAt } from './context';

/* every step in order, the rules page last */
const pages = tabs.flatMap((tab) => (tab.steps.length ? tab.steps.map((_, step) => ({ tab: tab.id, step })) : [{ tab: tab.id, step: 0 }]));

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/* opens upward over the body, so nothing on the page moves */
function More({ label, lines }: { label: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className="guide-more">
      <AnimatePresence>
        {open && (
          <motion.div className="guide-more-body" initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: timing.step }}>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{label}</span>
        <img src={`/assets/icons/chevron-${open ? 'down' : 'up'}.svg`} width={16} height={16} alt="" />
      </button>
    </div>
  );
}

export function Guide({ from, summary, chatStyle, onClose }: { from: GuideAt; summary: SummaryStyle; chatStyle: Style; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [{ index, dir }, setAt] = useState(() => ({ index: Math.max(0, pages.findIndex((p) => p.tab === from.tab && p.step === from.step)), dir: 1 }));
  const start = useRef<{ x: number; y: number; top: number }>(undefined);
  useTrap(ref, onClose);

  const page = pages[index];
  const tab = tabs.find((t) => t.id === page.tab)!;
  const step = tab.steps[page.step];
  const Scene = step ? scenes[step.scene] : () => null;
  const count = Math.max(1, tab.steps.length);
  const last = index === pages.length - 1;
  const go = (to: number) => {
    if (to >= 0 && to < pages.length && to !== index) setAt({ index: to, dir: to > index ? 1 : -1 });
  };
  const goTab = (id: string) => go(pages.findIndex((p) => p.tab === id));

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
      start.current = skip ? undefined : { x: e.clientX, y: e.clientY, top: ref.current!.querySelector('.guide-rules-page')?.scrollTop ?? 0 };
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
  const slide = reduced ? 0 : 12;
  const words = {
    custom: dir,
    variants: { in: (d: number) => ({ opacity: 0, x: d * slide }), on: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: -d * slide }) },
    initial: 'in',
    animate: 'on',
    exit: 'out',
    transition: { duration: timing.step },
  };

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
      <p className="sr-only" aria-live="polite">
        {step ? `${tab.name}, step ${page.step + 1} of ${tab.steps.length}: ${step.title}` : 'Rules and tips'}
      </p>

      <div className="guide-panel" role="tabpanel" aria-labelledby={`guide-tab-${tab.id}`}>
        {step ? (
          <>
            <div className={`guide-stage is-${tab.id}`}>
              <LayoutGroup>
                <AnimatePresence initial={false}>
                  <motion.div key={index} className="guide-frame" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: timing.enter }} exit={{ opacity: 0, transition: timing.exit }}>
                    <LiveLook.Provider value={{ summary, chatStyle }}>
                      <Scene />
                    </LiveLook.Provider>
                  </motion.div>
                </AnimatePresence>
              </LayoutGroup>
            </div>
            <div className="guide-text">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div key={index} {...words}>
                  <p className="guide-eyebrow">
                    {tab.name} · {page.step + 1} of {count}
                  </p>
                  <h2>{step.title}</h2>
                  <p className="guide-body">{step.body}</p>
                  {step.more && <More {...step.more} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        ) : (
          <Rules />
        )}
      </div>

      <footer className="guide-foot">
        <button type="button" className="guide-back" aria-label="Back" disabled={!index} onClick={() => go(index - 1)}>
          <Arrow d="M19 12H5M11 6l-6 6 6 6" />
        </button>
        <div className="guide-dots" aria-hidden>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className={i === page.step ? 'is-on' : ''} />
          ))}
        </div>
        <Pressable className="guide-next" aria-label={last ? 'Done' : 'Next'} onClick={() => (last ? onClose() : go(index + 1))}>
          <svg className="guide-ring" viewBox="0 0 56 56" aria-hidden>
            <circle cx="28" cy="28" r="26" />
            <motion.circle cx="28" cy="28" r="26" initial={false} animate={{ pathLength: (page.step + 1) / count }} transition={reduced ? instant : timing.spring} />
          </svg>
          <span>
            <Arrow d={last ? 'M5 12l5 5 9-10' : 'M5 12h14M13 6l6 6-6 6'} />
          </span>
        </Pressable>
      </footer>
    </motion.div>
  );
}
