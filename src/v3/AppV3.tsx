import { useEffect, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'framer-motion';
import type { ChartStyle } from '../components/analytics';
import { FireContext } from '../components/fire';
import { ShoeVariantContext, type ShoeVariants } from '../components/variants';
import { themeSwitch } from '../motion';
import type { PointerAt } from './LeadCircle';
import type { BigJumpStyle } from './BigJump';
import type { MyShoe, OppShoe } from './data';
import { LiveScreenV3 } from './LiveScreenV3';
import { colours, fromUrl, toUrl } from './options';
import { OptionsPanel } from './OptionsPanel';
import type { LiveBadge, LiveHighlight } from './LiveHighlight';

const themeTiming = {
  '--theme-duration': `${themeSwitch.duration}s`,
  '--theme-ease': `cubic-bezier(${themeSwitch.ease.join(',')})`,
};

function usePhoneScale() {
  // From 700px the options column takes 420px on the right.
  const fit = () =>
    Math.min(1, (window.innerHeight - 32) / 852, (window.innerWidth - 32 - (window.innerWidth >= 700 ? 420 : 0)) / 393);
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return scale;
}

/** v3 has no arena tones; the panel holds colours, variants and states. */
export function AppV3() {
  const [selection, setSelection] = useState(fromUrl);
  const [jump, setJump] = useState<{ side: 'You' | 'Opponent'; n: number } | null>(null);
  const scale = usePhoneScale();
  useEffect(() => toUrl(selection), [selection]);
  return (
    <MotionConfig reducedMotion="user">
      <FireContext.Provider value={true}>
        <ShoeVariantContext.Provider
          value={
            {
              ready: selection['ready-shoe'],
              from: selection['takeover-from'],
              button: selection['shoe-button'],
              takeover: selection.takeover,
            } as ShoeVariants
          }
        >
        <main className="page page-v3">
          <div className="phone-slot" style={{ width: 393 * scale, height: 852 * scale }}>
            <div
              className="phone v3"
              data-pair={selection[colours.id]}
              data-flame={selection['flame-colour']}
              style={{ ...themeTiming, transform: `scale(${scale})` } as CSSProperties}
            >
              <LiveScreenV3
                whose={selection['hour-whose'] as ChartStyle['whose']}
                mark={selection['hour-mark'] as ChartStyle['mark']}
                highlight={selection['live-hero'] as LiveHighlight}
                badge={selection['live-badge'] as LiveBadge}
                myShoe={selection['my-shoe'] as MyShoe}
                oppShoe={selection['opp-shoe'] as OppShoe}
                emptyHours={selection['empty-hours'] as ChartStyle['empty']}
                pointerAt={selection['pointer-at'] as PointerAt}
                bigJump={selection['big-jump'] as BigJumpStyle}
                jump={jump}
              />
            </div>
          </div>

          <OptionsPanel
            selection={selection}
            onChange={setSelection}
            onJump={(side) => setJump((last) => ({ side, n: (last?.n ?? 0) + 1 }))}
          />
        </main>
        </ShoeVariantContext.Provider>
      </FireContext.Provider>
    </MotionConfig>
  );
}
