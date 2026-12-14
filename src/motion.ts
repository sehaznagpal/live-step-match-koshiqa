// Every duration and easing in the prototype. Tune here.
// Times are in seconds, distances in px, angles in degrees.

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

/**
 * ShoeIcon flame: breathes from its base. No vertical movement.
 * The keyframes are uneven on purpose so the loop never looks mechanical.
 */
export const flame = {
  scaleY: [1, 1.08, 0.91, 1.1, 0.96, 1],
  scaleX: [1, 0.98, 1.03, 0.97, 1.01, 1],
  rotate: [0, 1.5, -2, 2, -1, 0],
  times: [0, 0.17, 0.38, 0.6, 0.83, 1],
  duration: 1.4,
  ease: 'easeInOut' as const,
  /** The small lick above the main flame runs out of step. */
  spark: { duration: 1.25, delay: 0.4 },
};

/** An unused Shoe's effects, and the flame as the sheet's hold brings it up. */
export const flameReady = {
  /** Start to start: a burst of about a second, then 1.5 to 2 seconds off. */
  sparks: { min: 2.6, max: 3 },
  /** Between the sparks and the flame, so a full round is 6 to 8 seconds. */
  alternate: { min: 3, max: 4 },
  breathe: { scale: [1, 1.1, 1], duration: 2.6 },
  /** Where the flame starts when holding the ignite button. x and y are in the 145px artboard. */
  dim: { scale: 0.5, opacity: 0.6, x: 4, y: 6 },
  ignite: 1,
  flare: { scale: [1, 1.4, 1.1], duration: 0.45 },
};

/** Fire behind the Shoe button while a Shoe is live. */
export const liveFire = {
  fadeIn: { duration: 0.4, ease: ease.out },
  outer: {
    scaleY: [1, 1.1, 0.95, 1.07, 1],
    scaleX: [1, 0.96, 1.03, 0.98, 1],
    rotate: [0, -2.5, 1.5, -1, 0],
    y: [0, -3, -1, -4, 0],
    times: [0, 0.22, 0.47, 0.74, 1],
    duration: 1.6,
  },
  inner: {
    scaleY: [1, 0.93, 1.09, 0.97, 1],
    scaleX: [1, 1.03, 0.96, 1.01, 1],
    rotate: [0, 2, -2, 1, 0],
    y: [0, -1, -4, -2, 0],
    times: [0, 0.28, 0.52, 0.79, 1],
    duration: 1.3,
  },
  ease: 'easeInOut' as const,
};

/** Numbers count up when they first appear, and to new values when they change. */
export const countUp = {
  duration: 0.9,
  ease: ease.out,
  /** Steps and Spread chips start this long after the Match Points, then one by one. */
  chipDelay: 0.15,
  chipStagger: 0.06,
};

/** Chips and sync tags fade up on load, one after another. */
export const fadeUp = { distance: 6, duration: 0.3, stagger: 0.04, ease: ease.out };

/** Points bars and the lead bar fill when they come into view. */
export const barFill = { duration: 0.9, delay: 0.1, ease: ease.out };

/** ShoeSheet open and close. */
export const sheet = {
  spring: { type: 'spring' as const, stiffness: 380, damping: 38 },
  /** Drag down further or faster than this to close. */
  closeOffset: 100,
  closeVelocity: 500,
  /** Header, tabs and rows fade up one after another as it opens. */
  items: { distance: 8, duration: 0.3, delay: 0.08, stagger: 0.06, ease: ease.out },
};

/** VS badge: always breathing, with a shine every few seconds. */
export const vsBadge = {
  pulse: { scale: [1, 1.05, 1], duration: 2.4, ease: 'easeInOut' as const },
  shine: { duration: 0.8, pause: 3.2, ease: ease.inOut },
};

/** Crown drops in with a bounce, then wobbles. */
export const crown = {
  drop: { from: -18, spring: { type: 'spring' as const, stiffness: 420, damping: 11, delay: 0.3 } },
  wobble: { angle: 3, duration: 2, delay: 1, ease: 'easeInOut' as const },
  /** After a lead change: the old colour fades as the crown first touches down. */
  recolour: { delay: 0.4, duration: 0.15 },
};

/** Halo around the live dot. */
export const halo = { scale: 2.6, opacity: 0.5, duration: 1.6, ease: 'easeOut' as const };

/** Torty bobs and blinks. */
export const torty = {
  bob: { distance: 2.5, duration: 3, ease: 'easeInOut' as const },
  blink: { duration: 0.18, pause: 4.3 },
};

/** Closing the Torty tip: it fades and slides out while its space closes up. */
export const tipDismiss = { duration: 0.25, slide: 24, ease: ease.inOut };

/** Refresh: the icon spins, numbers shimmer, then the new data arrives. */
export const refresh = {
  spin: { duration: 0.5, ease: ease.inOut },
  shimmer: { duration: 0.6, ease: 'linear' as const },
};

/** Cross-fade when the colour pair or the arena tone changes. */
export const themeSwitch = { duration: 0.3, ease: ease.inOut };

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

/** v3's takeover, in seconds: gather until `release`, then settle and fade. */
export const takeoverV3 = {
  release: 0.8,
  shake: 0.2,
  /** The line is fully in by 1.3s and stays until the fade starts at 2.9s. */
  line: { delay: 1, duration: 0.3 },
  fade: 0.5,
  total: 3.4,
};

/** Hourly breakdown Show / Hide. */
export const disclose = { duration: 0.35, ease: ease.out };

/** Active pill sliding in the toggles and tabs. */
export const toggle = { duration: 0.25, ease: ease.out };

// ---------- v3 ----------

/** v3 screen enter and live updates. Delays are measured from the screen appearing. */
export const v3 = {
  heroFade: { duration: 0.3, ease: ease.out },
  /** Bars grow up out of the curve; the leader goes first. */
  bar: { spring: { type: 'spring' as const, stiffness: 170, damping: 22 }, leader: 0.15, other: 0.25 },
  /** Name and sync line fade up just before the avatar lands. Offset from the bar. */
  meta: { after: 0.3, distance: 6, duration: 0.25, ease: ease.out },
  /** Avatar drops onto the top face as its bar finishes, with a slight squash. */
  avatar: {
    after: 0.4,
    from: -24,
    duration: 0.45,
    y: [-24, 0, 0, 0],
    scaleY: [1, 0.9, 1.04, 1],
    scaleX: [1, 1.07, 0.98, 1],
    times: [0, 0.55, 0.8, 1],
    ease: 'easeOut' as const,
  },
  vs: { delay: 1.15, from: { scale: 0.6, rotate: -14 }, spring: { type: 'spring' as const, stiffness: 420, damping: 18 } },
  /** Prize line, then Match summary. */
  content: { delay: 0.5, stagger: 0.06, distance: 8, duration: 0.35, ease: ease.out },
  press: { scale: 0.97 },
  /** Torty tip: appears once per visit, then fades. */
  tip: { delay: 1.2, hold: 5, duration: 0.3, rise: 8, ease: ease.out },
  /** Label under a live Shoe alternates. */
  shoeLabel: { every: 2.5, duration: 0.3, slide: 4, ease: ease.inOut },
};

/** The middle circle's options. Each loop repeats no faster than every 5 s. */
export const leadCircle = {
  pop: { scale: [1, 1.14, 1], duration: 0.35 },
  /** The gift badge on the circle's corner. */
  badge: { scale: [1, 1.35, 0.95, 1], duration: 0.6, delay: 2.5, repeatDelay: 7.4 },
  /** Out from behind the shape: up, a second in the air with a tiny float, back down. */
  jump: {
    y: [0, -66, -70, -64, -66, 0],
    opacity: [0, 1, 1, 0],
    /** 350ms up, 1s in the air, 300ms down. */
    times: [0, 0.212, 0.414, 0.616, 0.818, 1],
    ease: ['easeOut', 'easeInOut', 'easeInOut', 'easeInOut', 'easeIn'] as ('easeOut' | 'easeIn' | 'easeInOut')[],
    duration: 1.65,
    delay: 2.5,
    repeatDelay: 6.35,
  },
  /** The coin's one spin. */
  spin: 0.7,
};

/** v3 info sheets. Each step stays between 0.2 and 0.4 seconds. */
export const info = {
  spring: { type: 'spring' as const, stiffness: 320, damping: 34 },
  scrim: { duration: 0.25, ease: ease.out },
  scrimOpacity: 0.45,
  closeOffset: 100,
  closeVelocity: 500,
  press: 0.95,
  pressTiming: { duration: 0.12, ease: ease.out },
  /** Blocks arrive top to bottom. */
  content: { delay: 0.08, stagger: 0.05, distance: 8, duration: 0.28, ease: ease.out },
  /** The steps sum lands left to right. */
  sum: { delay: 0.12, stagger: 0.09, distance: 8, duration: 0.25, ease: ease.out },
  count: { delay: 0.12, duration: 0.4 },
  /** Bars start just after the numbers. */
  bar: { delay: 0.22, duration: 0.4, ease: ease.out },
  /** Calculation: the height change, then each formula in turn. */
  expand: { duration: 0.3, ease: ease.inOut },
  formula: { delay: 0.18, stagger: 0.14, duration: 0.25, ease: ease.out },
  pop: { from: 0.85, spring: { type: 'spring' as const, stiffness: 420, damping: 20 } },
};
