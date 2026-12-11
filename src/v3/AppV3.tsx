import { useEffect, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'framer-motion';
import { Pressable } from '../components/atoms';
import { themeSwitch } from '../motion';
import { LiveScreenV3 } from './LiveScreenV3';
import { forgetTip } from './Torty';

const pairs = [
  { id: 'violet-tangerine', name: 'Violet × Tangerine' },
  { id: 'green-raspberry', name: 'Green × Raspberry' },
  { id: 'green-plum', name: 'Green × Plum' },
  { id: 'blue-red', name: 'Blue × Red' },
] as const;

const themeTiming = {
  '--theme-duration': `${themeSwitch.duration}s`,
  '--theme-ease': `cubic-bezier(${themeSwitch.ease.join(',')})`,
};

function usePhoneScale() {
  const fit = () => Math.min(1, (window.innerHeight - 32) / 852, (window.innerWidth - 32) / 393);
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

/** v3 has no arena tones, so the controls are the colour pair and Reset. */
export function AppV3() {
  const [pair, setPair] = useState<string>('green-plum');
  const [run, setRun] = useState(0);
  const scale = usePhoneScale();
  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <div className="phone-slot" style={{ width: 393 * scale, height: 852 * scale }}>
          <div
            className="phone v3"
            data-pair={pair}
            style={{ ...themeTiming, transform: `scale(${scale})` } as CSSProperties}
          >
            <LiveScreenV3 key={run} />
          </div>
        </div>

        <aside className="controls">
          <p>Colour pair</p>
          {pairs.map(({ id, name }) => (
            <Pressable key={id} className="control" aria-pressed={pair === id} onClick={() => setPair(id)}>
              <span className="swatch" data-pair={id} />
              {name}
            </Pressable>
          ))}
          <Pressable
            className="control control-reset"
            onClick={() => {
              forgetTip();
              setRun(run + 1);
            }}
          >
            Reset
          </Pressable>
        </aside>
      </main>
    </MotionConfig>
  );
}
