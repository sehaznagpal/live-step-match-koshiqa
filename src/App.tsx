import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Pressable } from './components/atoms';
import { LiveScreen } from './screens/LiveScreen';

const pairs = [
  { id: 'violet-tangerine', name: 'Violet × Tangerine' },
  { id: 'green-raspberry', name: 'Green × Raspberry' },
  { id: 'green-plum', name: 'Green × Plum' },
  { id: 'blue-red', name: 'Blue × Red' },
] as const;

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
  const scale = usePhoneScale();

  return (
    <MotionConfig reducedMotion="user">
      <main className="page">
        <div className="phone-slot" style={{ width: PHONE.width * scale, height: PHONE.height * scale }}>
          <div className="phone" data-pair={pair} style={{ transform: `scale(${scale})` }}>
            {/* A new key remounts the screen: the flow starts over, the colour pair stays. */}
            <LiveScreen key={run} />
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
          <Pressable className="control control-reset" onClick={() => setRun(run + 1)}>
            Reset
          </Pressable>
        </aside>
      </main>
    </MotionConfig>
  );
}
