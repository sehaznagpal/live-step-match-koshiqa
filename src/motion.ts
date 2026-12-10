// Every duration and easing in the prototype. Tune here.
// Times are in seconds, distances in px.

type Bezier = [number, number, number, number];

export const ease: Record<'out' | 'inOut', Bezier> = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
};

/** Taps press down. */
export const tap = {
  whileTap: { scale: 0.96 },
  transition: { duration: 0.12, ease: ease.out },
};

/** Always-on flicker on the ShoeIcon flame: scale, tilt and height. */
export const flame = {
  animate: {
    scaleX: [1, 1.04, 0.97, 1],
    scaleY: [1, 1.09, 0.95, 1],
    rotate: [0, 3, -2.5, 0],
  },
  transition: { duration: 0.6, ease: 'easeInOut' as const, repeat: Infinity },
};

/** Points bars and the lead bar fill when they come into view. */
export const barFill = { duration: 0.9, delay: 0.1, ease: ease.out };

/** ShoeSheet open and close. */
export const sheet = {
  spring: { type: 'spring' as const, stiffness: 380, damping: 38 },
  /** Drag down further or faster than this to close. */
  closeOffset: 100,
  closeVelocity: 500,
};

/** Arena → ArenaCollapsed, tied to scroll position. */
export const collapse = {
  /** Scroll distance over which the bar fades in, ending where the arena leaves. */
  range: 120,
  /** How far the bar slides down while it fades in. */
  slide: 8,
};

/** 2× takeover. enter + hold + exit ≈ 1.2s. */
export const takeover = {
  enter: 0.4,
  hold: 0.5,
  exit: 0.3,
  ease: ease.inOut,
};

/** Hourly breakdown Show / Hide. */
export const disclose = { duration: 0.35, ease: ease.out };

/** Active pill sliding in the toggles and tabs. */
export const toggle = { duration: 0.25, ease: ease.out };
