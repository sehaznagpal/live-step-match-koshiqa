import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ScrollRootContext, ShoeIcon } from '../components/atoms';

export type ShoeInfo = { live: boolean; count: number; bonus: number };

const MARGIN = 16;
const GAP = 9;

export function ShoePop({ side, anchor, shoe, onClose }: { side: 'you' | 'opp'; anchor: HTMLElement; shoe: ShoeInfo; onClose: () => void }) {
  const reduced = useReducedMotion();
  const scroller = useContext(ScrollRootContext);
  const ref = useRef<HTMLDivElement>(null);
  const screen = anchor.closest<HTMLElement>('.screen')!;
  const [at, setAt] = useState<{ left: number; top: number; tail: number; above: boolean }>();

  useLayoutEffect(() => {
    const box = screen.getBoundingClientRect();
    const k = box.width / screen.offsetWidth;
    const icon = anchor.querySelector('.value-shoe');
    const target = (icon ?? anchor.querySelector('.value-number')!).getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = ref.current!;
    const x = (target.left + target.width / 2 - box.left) / k;
    const left = Math.max(MARGIN, Math.min(x - width / 2, screen.offsetWidth - MARGIN - width));
    const header = screen.querySelector('.collapsed-layer')?.hasAttribute('inert') ? 60 : 118;
    const above = (target.top - box.top) / k - height - GAP >= header;
    const top = above ? (target.top - box.top) / k - height - GAP : (target.bottom - box.top) / k + GAP;
    setAt({ left, top, above, tail: Math.max(18, Math.min(x - left, width - 18)) });
    if (!reduced) icon?.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 320, easing: 'ease-out' });
  }, [anchor, shoe.bonus, shoe.live]);

  useEffect(() => {
    const outside = (event: Event) => {
      const node = event.target as Node;
      if (!anchor.contains(node) && !ref.current?.contains(node)) onClose();
    };
    const view = scroller?.current;
    document.addEventListener('pointerdown', outside, true);
    view?.addEventListener('scroll', onClose, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      view?.removeEventListener('scroll', onClose);
    };
  }, [anchor]);

  return createPortal(
    <motion.div
      ref={ref}
      role="status"
      className={`shoe-pop side-${side} ${at?.above === false ? 'is-below' : 'is-above'}`}
      style={{ left: at?.left ?? 0, top: at?.top ?? 0, visibility: at ? 'visible' : 'hidden', originX: at ? `${at.tail}px` : 0.5, originY: at?.above === false ? 0 : 1 }}
      initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduced ? 1 : 0.9, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 520, damping: 28, opacity: { duration: 0.15 } }}
    >
      <div className="shoe-pop-body">
        <ShoeIcon owner={side === 'you' ? 'You' : 'Opponent'} size={40} flame="off" />
        <span>
          <b>{shoe.live ? '2× is on' : `+${shoe.bonus.toLocaleString('en-US')}`}</b>
          <small>{shoe.live ? 'steps are doubling now' : `steps from 2× Shoe${shoe.count > 1 ? 's' : ''}`}</small>
        </span>
      </div>
      <span className="shoe-pop-tail" style={{ left: at?.tail }} />
    </motion.div>,
    screen,
  );
}
