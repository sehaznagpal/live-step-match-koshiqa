import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Glyph } from './atoms';

export function HourMark({ kind, x, top, size }: { kind: string; x: number; top: number; size: number }) {
  return <rect x={x} y={top} width={size} height={size} rx="2.5" fill={`var(--${kind === 'y' ? 'you' : 'opp'})`} />;
}

type HeadingProps = { side?: 'you' | 'opp'; tint?: 'you' | 'opp'; text: string; open: boolean; card: boolean; onToggle: () => void };

export function HoursHeading({ side, tint, text, open, card, onToggle }: HeadingProps) {
  const sides = side ? [side] : (['you', 'opp'] as const);
  const tone = tint ? `side-${tint}` : 'is-level';
  const pill = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = pill.current!;
    const measure = () => setWidth(node.offsetWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, [card]);
  return (
    <>
      {/* keyed on the width, so a new hour's text resizes the tint at once instead of animating */}
      {card && width > 0 && <span key={width} className={`hour-shell ${tone}`} style={{ '--pill': `${width}px` } as CSSProperties} aria-hidden />}
      <button type="button" className="heading-pills" aria-label={`${text}. Hourly breakdown`} aria-expanded={open} onClick={onToggle}>
        <span ref={pill} className={`heading-pill ${tone}`}>
          {sides.map((s) => (
            <img key={s} className={`side-${s}`} src={`/assets/avatar-${s}.jpg`} alt="" />
          ))}
          <span>{text}</span>
          <Glyph icon="Chevron down" />
        </span>
      </button>
    </>
  );
}
