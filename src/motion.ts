type Bezier = [number, number, number, number];

export const ease: Record<'out' | 'inOut', Bezier> = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
};

export const instant = { duration: 0 };

export const tap = {
  whileTap: { scale: 0.96 },
  transition: { duration: 0.12, ease: ease.out },
};

export const flame = {
  scaleY: [1, 1.08, 0.91, 1.1, 0.96, 1],
  scaleX: [1, 0.98, 1.03, 0.97, 1.01, 1],
  rotate: [0, 1.5, -2, 2, -1, 0],
  times: [0, 0.17, 0.38, 0.6, 0.83, 1],
  duration: 1.4,
  ease: 'easeInOut' as const,
  spark: { duration: 1.25, delay: 0.4 },
};

export const flameReady = {
  breathe: { scale: [1, 1.08, 1], y: [0, -4, 0], opacity: [0.35, 0.4, 0.35], duration: 1, ease: 'easeInOut' as const },
  dim: { scale: 0.5, opacity: 0.6, x: 4, y: 6 },
  ignite: 1,
  ease: 'linear' as const,
};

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

export const countUp = {
  duration: 0.9,
  ease: ease.out,
};

export const fadeUp = { ease: ease.out };

export const barFill = { duration: 0.9, delay: 0.1, ease: ease.out };

export const sheet = {
  spring: { type: 'spring' as const, stiffness: 380, damping: 38 },
  closeOffset: 100,
  closeVelocity: 500,
  items: { distance: 8, duration: 0.3, delay: 0.08, stagger: 0.06, ease: ease.out },
  stageLine: { duration: 0.25, ease: 'easeInOut' as const },
  tapGrow: { duration: 0.4, ease: 'easeOut' as const },
};

export const swipe = {
  strike: 0.45,
  catch: { duration: 0.45, ease: 'easeOut' as const },
  spark: { duration: 0.55, ease: 'easeOut' as const },
  lean: { stiffness: 320, damping: 13 },
  judder: { stiffness: 900, damping: 14 },
  release: { type: 'spring' as const, stiffness: 420, damping: 32 },
};

export const alert = { hold: 8, slide: { duration: 0.35, ease: ease.out } };

export const halo = { scale: 2.6, opacity: 0.5, duration: 1.6, ease: 'easeOut' as const };

export const themeSwitch = { duration: 0.3, ease: ease.inOut };

export const collapse = {
  range: 120,
  slide: 8,
};

export const takeover = {
  release: 0.8,
  shake: 0.2,
  line: { delay: 1, duration: 0.3, ease: 'easeOut' as const },
  fade: 0.5,
  total: 3.4,
  readyFor: 0.35,
  back: 2.65,
  land: 3.2,
  catching: 0.7,
  smooth: [0.4, 0, 0.2, 1] as Bezier,
  backdrop: { duration: 0.35, ease: 'easeOut' as const },
  fadeOut: { ease: 'easeInOut' as const },
  embers: { spread: 0.16, opacityTimes: [0, 0.25, 0.9, 1] },
  burst: { duration: 1.2, ease: 'easeOut' as const },
  sparks: { duration: 0.95, ease: 'easeOut' as const },
  shockwave: { duration: 1.1, ease: 'easeOut' as const, opacityTimes: [0, 0.08, 1] },
  chargeFade: { duration: 0.3 },
  slamRing: { duration: 1, ease: 'easeOut' as const, opacityTimes: [0, 0.08, 1] },
  match: { tail: 0.45, letGo: 0.15, ease: 'easeInOut' as const },
  shine: { duration: 0.7, after: 0.35, ease: 'easeInOut' as const },
  flash: { duration: 0.45, lead: 0.08, times: [0, 0.3, 1], ease: 'easeInOut' as const },
  arrive: {
    surge: { duration: 0.65, lead: 0.3, times: [0, 0.46, 0.72, 1], ease: 'easeInOut' as const, opacity: 0.2 },
    charge: { tail: 0.4, times: [0, 0.67, 0.84, 1], ease: 'easeInOut' as const, opacity: 0.3 },
    matchstick: { duration: 0.4, ease: 'easeOut' as const },
    slam: { duration: 0.9, lead: 0.61, times: [0, 0.68, 0.84, 1], ease: ['easeIn', 'easeOut', 'easeInOut'] as const },
  },
  travel: { slamLead: 0.18, settle: 0.22, ease: 'easeInOut' as const },
};

export const cameraMove = { duration: 0.6, ease: ease.out };

export const bigJump = {
  fly: { duration: 1.3, stagger: 0.14, rise: 120, ease: 'easeOut' as const, opacityTimes: [0, 0.15, 0.7, 1] },
  overlay: {
    hold: 2,
    fade: 0.2,
    confetti: { duration: 1.6, spread: 0.35, ease: 'easeOut' as const },
    pop: { type: 'spring' as const, stiffness: 380, damping: 18 },
  },
  settle: 2.2,
};

export const disclose = { duration: 0.35, ease: ease.out, scrollLag: 0.05 };

export const chart = { tagsHold: 4, rowFlash: 2.6 };

export const toggle = { duration: 0.25, ease: ease.out };

export const live = {
  heroFade: { duration: 0.3, ease: ease.out },
  bar: { spring: { type: 'spring' as const, stiffness: 170, damping: 22 }, leader: 0.15, other: 0.25 },
  meta: { after: 0.3, distance: 6, duration: 0.25, ease: ease.out },
  avatar: {
    after: 0.4,
    from: -24,
    duration: 0.45,
    y: [-24, 0, 0, 0],
    scaleY: [1, 0.9, 1.04, 1],
    scaleX: [1, 1.07, 0.98, 1],
    times: [0, 0.55, 0.8, 1],
    ease: 'easeOut' as const,
    opacity: 0.15,
  },
  vs: { delay: 1.15, from: { scale: 0.6, rotate: -14 }, spring: { type: 'spring' as const, stiffness: 420, damping: 18 } },
  content: { delay: 0.5, stagger: 0.06, distance: 8, duration: 0.35, ease: ease.out },
  press: { scale: 0.97 },
  tip: { delay: 1.2, hold: 5, duration: 0.3, rise: 8, ease: ease.out },
  shoeLabel: { every: 2.5, duration: 0.3, slide: 4, ease: ease.inOut },
};

export const info = {
  spring: { type: 'spring' as const, stiffness: 320, damping: 34 },
  scrim: { duration: 0.25, ease: ease.out },
  scrimOpacity: 0.45,
  closeOffset: 100,
  closeVelocity: 500,
  press: 0.95,
  pressTiming: { duration: 0.12, ease: ease.out },
  content: { delay: 0.08, stagger: 0.05, distance: 8, duration: 0.28, ease: ease.out },
  sum: { delay: 0.12, stagger: 0.09, distance: 8, duration: 0.25, ease: ease.out },
  count: { delay: 0.12, duration: 0.4 },
  bar: { delay: 0.22, duration: 0.4, ease: ease.out },
  expand: { duration: 0.3, ease: ease.inOut },
  formula: { delay: 0.18, stagger: 0.14, duration: 0.25, ease: ease.out },
  pop: { from: 0.85, spring: { type: 'spring' as const, stiffness: 420, damping: 20 } },
};

/* seconds from the start of the "Shoe finished" moment */
export const shoeFinish = { pop: 1.4, fly: 1.75, land: 2.35, done: 2.5, fade: 0.3, still: 1.2 };

export const guide = {
  sheet: { type: 'spring' as const, duration: 0.4, bounce: 0.1 },
  spring: { type: 'spring' as const, stiffness: 300, damping: 25 },
  step: 0.24,
  enter: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] as Bezier },
  exit: { duration: 0.2, ease: 'easeIn' as const },
  stagger: 0.08,
  count: 0.7,
};

export const chat = {
  dock: { type: 'spring' as const, stiffness: 380, damping: 36 },
  pulse: { duration: 0.32 },
  speak: { hold: 4, leave: 0.5, shrink: 0.3 },
  envelope: { fly: 0.65, settle: 0.16, grow: 0.24, flap: 0.2, card: 0.3, hold: 3.5, close: 0.5, arc: 0.4, cross: 0.2 },
  drop: { appear: 0.18, widen: 0.28, glide: 0.52, squash: 0.16, hold: 3.5, offline: 1.5, chat: 0.4, lift: 0.36 },
  grow: { type: 'spring' as const, duration: 0.36, bounce: 0.3 },
  textIn: 0.08,
  nod: 0.3,
  typing: { min: 1, max: 1.5 },
  tick: 3,
  flip: { turn: 0.4, loop: 2.5 },
  send: 0.4,
  tap: 0.3,
  confetti: 1.4,
  gap: 0.2,
  cooldown: 4,
  demo: 1.8,
  reply: { min: 3, max: 6 },
  highlight: 0.8,
};
