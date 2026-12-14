// Fire paint for v3's flames. Off by default, so v2 keeps its own colours.
import { createContext, useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { liveFire } from '../motion';

export const FireContext = createContext(false);

/** A sliver of yellow at the base, warm orange above it, bright orange for the rest. */
export function FireGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" style={{ stopColor: 'var(--fire-core)' }} />
      <stop offset="0.07" style={{ stopColor: 'var(--fire-core)' }} />
      <stop offset="0.2" style={{ stopColor: 'var(--fire-mid)' }} />
      <stop offset="0.5" style={{ stopColor: 'var(--fire-tip)' }} />
    </linearGradient>
  );
}

// Copies of the paths in shoe.svg: a gradient cannot reach into <use>.
export const shoeFlame = {
  flame: 'M83.5316 47.2623C86.1106 45.4886 88.3202 44.3525 91.3406 43.4446C93.431 42.8162 95.5242 42.272 97.6252 41.684C102.592 40.2294 107.15 36.959 108.163 31.5852C108.289 30.9164 108.373 30.0757 108.378 29.3745C108.387 27.9595 107.9 24.3957 110.51 25.2378C113.249 26.1218 115.727 29.095 117.031 31.5934C119.165 35.8112 119.455 40.667 118.123 45.108C117.469 47.2634 116.431 49.2828 115.059 51.0688C114.595 51.6628 113.89 52.5063 113.307 53.0827C111.125 55.301 107.067 58.517 108.406 62.0799C108.592 62.5749 109.267 63.0653 109.774 63.2174C112.311 63.9778 114.641 62.1846 116.109 60.2886C116.524 59.753 116.931 59.1369 117.474 58.6946C118.037 58.6363 118.745 58.5703 119.183 58.9893C120.501 60.2507 121.027 64.4403 121.17 66.1153C121.754 73.0096 119.562 79.852 115.08 85.1228C111.578 89.2515 106.251 92.2359 100.814 92.771C100.713 92.7809 100.615 92.7837 100.512 92.7837C100.418 92.5877 100.032 92.2063 99.8496 92.0194C98.5411 90.6841 96.801 89.2014 95.0342 88.5309C94.1825 88.208 93.3696 88.4879 92.604 88.851C92.5321 88.2644 92.5102 87.5009 92.4552 86.8875C92.3523 85.8271 92.2211 84.7696 92.0632 83.7163C91.1142 77.3526 88.8807 71.9937 82.2245 70.1459C78.3475 69.0699 74.7229 68.9688 70.767 69.5957C70.8093 68.1896 70.9813 66.1583 70.2688 64.9591C69.2156 63.1874 66.7638 62.5711 64.9266 62.092C64.6281 61.462 64.3854 60.2683 64.2909 59.5756C63.8704 56.4151 64.216 53.1999 65.2988 50.201C67.5048 44.0787 72.3632 39.3361 78.2164 36.668C79.4276 36.1156 81.6231 35.0058 82.981 35.409C83.1453 35.4577 83.5189 35.6798 83.6811 35.7762C84.1309 36.6674 84.0174 37.1653 83.6543 38.0699C82.2858 41.4772 81.8889 43.8887 83.5316 47.2623Z',
  spark: 'M98.0127 15.1587C98.5556 15.0609 99.2437 15.3693 99.5405 15.7879C104.148 22.2774 102.559 32.4771 95.0079 36.0443C93.5837 36.7171 92.5015 36.7487 91.0766 36.6381C87.8856 35.8585 86.465 33.462 86.6335 30.2914C86.9077 25.1271 91.5158 23.4246 94.5122 20.0037C95.5691 18.7966 96.1536 17.4645 96.8826 16.0655C97.1801 15.5097 97.4367 15.2959 98.0127 15.1587Z',
};

/** Where the flame meets the shoe: drawn in yellow to keep the two apart. */
export const shoeFlameBase = 'M100.814 92.771C100.713 92.7809 100.615 92.7837 100.512 92.7837C100.418 92.5877 100.032 92.2063 99.8496 92.0194C98.5411 90.6841 96.801 89.2014 95.0342 88.5309C94.1825 88.208 93.3696 88.4879 92.604 88.851C92.5321 88.2644 92.5102 87.5009 92.4552 86.8875C92.3523 85.8271 92.2211 84.7696 92.0632 83.7163C91.1142 77.3526 88.8807 71.9937 82.2245 70.1459C78.3475 69.0699 74.7229 68.9688 70.767 69.5957C70.8093 68.1896 70.9813 66.1583 70.2688 64.9591C69.2156 63.1874 66.7638 62.5711 64.9266 62.092';

// Same soft flame shape as the Figma "Flame glow".
export const BIG =
  'M75 0C82.5 32.5 110 50 127.5 82.5C145 115 147.5 152.5 130 175C115 192.5 97.5 200 75 200C52.5 200 35 192.5 20 175C2.5 152.5 5 117.5 22.5 90C32.5 75 45 67.5 50 47.5C60 62.5 62.5 72.5 65 82.5C72.5 55 77.5 30 75 0Z';

/** The large two-layer flame behind a live Shoe, stretched to its box by `className`. */
export function BigFlame({ className }: { className: string }) {
  const reduced = useReducedMotion();
  const gradient = useId();
  const layer = (key: 'outer' | 'inner') => {
    const { times, duration, ...keyframes } = liveFire[key];
    return {
      animate: reduced ? undefined : keyframes,
      transition: { duration, times, ease: liveFire.ease, repeat: Infinity },
      style: { originX: 0.5, originY: 1 },
    };
  };
  return (
    <svg className={`big-flame ${className}`} viewBox="0 0 150 200" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={gradient} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--fire-core)' }} />
          <stop offset="0.45" style={{ stopColor: 'var(--fire-mid)' }} />
        </linearGradient>
      </defs>
      <motion.path d={BIG} fill="var(--fire-tip)" {...layer('outer')} />
      <g transform="translate(18 36) scale(0.76 0.82)">
        <motion.path d={BIG} fill={`url(#${gradient})`} {...layer('inner')} />
      </g>
    </svg>
  );
}
