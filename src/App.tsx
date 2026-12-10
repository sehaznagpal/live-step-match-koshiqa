import { useEffect, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'framer-motion';
import { Pressable } from './components/atoms';
import type { ArenaTone } from './components/arena';
import { themeSwitch } from './motion';
import { LiveScreen } from './screens/LiveScreen';

const pairs = [
  { id: 'violet-tangerine', name: 'Violet × Tangerine' },
  { id: 'green-raspberry', name: 'Green × Raspberry' },
  { id: 'green-plum', name: 'Green × Plum' },
  { id: 'blue-red', name: 'Blue × Red' },
] as const;

const tones: ArenaTone[] = ['Light', 'Medium', 'Dark'];

// Hands the cross-fade timing from motion.ts to the CSS transitions.
const themeTiming = {
  '--theme-duration': `${themeSwitch.duration}s`,
  '--theme-ease': `cubic-bezier(${themeSwitch.ease.join(',')})`,
};

const PHONE = { width: 393, height: 852 };

/** Shrinks the phone when the window is shorter or narrower than 393×852. */
function usePhoneScale() {
  const fit = () =>
    Math.min(1, (window.innerHeight - 32) / PHONE.height, (window.innerWidth - 32) / PHONE.width);
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

export function App() {
  const [pair, setPair] = useState<string>('green-plum');
  const [run, setRun] = useState(0);
  const [tone, setTone] = useState<ArenaTone>('Light');
  const [switching, setSwitching] = useState<'pair' | 'tone'>('pair');
  const scale = usePhoneScale();

  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <div className="phone-slot" style={{ width: PHONE.width * scale, height: PHONE.height * scale }}>
          <div className="phone" data-pair={pair} data-switching={switching} style={{ ...themeTiming, transform: `scale(${scale})` } as CSSProperties}>
            {/* A new key remounts the screen: the flow starts over, the colour pair stays. */}
            <LiveScreen key={run} tone={tone} />
          </div>
        </div>

        <aside className="controls">
          <p>Colour pair</p>
          {pairs.map(({ id, name }) => (
            <Pressable
              key={id}
              className="control"
              aria-pressed={pair === id}
              onClick={() => {
                setSwitching('pair');
                setPair(id);
              }}
            >
              <span className="swatch" data-pair={id} />
              {name}
            </Pressable>
          ))}
          <p className="control-heading">Arena tone</p>
          {tones.map((name) => (
            <Pressable
              key={name}
              className="control"
              aria-pressed={tone === name}
              onClick={() => {
                setSwitching('tone');
                setTone(name);
              }}
            >
              {name}
            </Pressable>
          ))}
          <Pressable className="control control-reset" onClick={() => setRun(run + 1)}>
            Reset
          </Pressable>
        </aside>
      </main>
    </MotionConfig>
  );
}
