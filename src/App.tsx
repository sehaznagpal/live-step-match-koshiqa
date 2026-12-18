import { useEffect, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'framer-motion';
import type { BarText, LimitStyle, CardStyle } from './components/shoe';
import type { EmptyHours, HourSquares } from './components/analytics';
import { ShoeVariantContext, type ShoeVariants } from './components/variants';
import { themeSwitch } from './motion';
import type { BigJumpStyle } from './screen/BigJump';
import type { MyShoe, OppShoe } from './screen/data';
import { LiveScreen } from './screen/LiveScreen';
import type { ShoeSteps, SummaryStyle } from './screen/Content';
import type { Reminder } from './screen/Alert';
import { colours, fromUrl, startingStates, toUrl } from './panel/options';
import { OptionsPanel } from './panel/OptionsPanel';
import { forgetTip } from './screen/Torty';
import type { LiveBadge, LiveHighlight } from './screen/LiveHighlight';

const themeTiming = {
  '--theme-duration': `${themeSwitch.duration}s`,
  '--theme-ease': `cubic-bezier(${themeSwitch.ease.join(',')})`,
};

function usePhoneScale() {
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

export function App() {
  const [selection, setSelection] = useState(fromUrl);
  const [run, setRun] = useState(0);
  const [jump, setJump] = useState<{ side: 'You' | 'Opponent'; n: number } | null>(null);
  const [finish, setFinish] = useState(0);
  const [maxed, setMaxed] = useState(0);
  const scale = usePhoneScale();
  useEffect(() => toUrl(selection), [selection]);
  return (
    <MotionConfig reducedMotion="user">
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
        <main className="page">
          <div className="phone-slot" style={{ width: 393 * scale, height: 852 * scale }}>
            <div
              className="phone"
              data-pair={selection[colours.id]}
              data-flame={selection['flame-colour']}
              style={{ ...themeTiming, transform: `scale(${scale})` } as CSSProperties}
            >
              <LiveScreen
                key={run}
                highlight={selection['live-hero'] as LiveHighlight}
                badge={selection['live-badge'] as LiveBadge}
                myShoe={selection['my-shoe'] as MyShoe}
                oppShoe={selection['opp-shoe'] as OppShoe}
                emptyHours={selection['empty-hours'] as EmptyHours}
                hourSquares={selection['hour-squares'] as HourSquares}
                hourlyHeading={selection['hourly-heading'] === 'hour' ? 'Hour by Hour' : 'Hourly Pace'}
                bigJump={selection['big-jump'] as BigJumpStyle}
                jump={jump}
                finish={finish}
                capped={selection['my-steps'] === 'cap'}
                maxed={maxed}
                shoeSteps={selection['shoe-steps'] as ShoeSteps}
                barText={selection['bar-text'] as BarText}
                summary={selection.summary as SummaryStyle}
                reminder={selection.reminder as Reminder}
                limit={selection.limit as LimitStyle}
                cardStyle={selection['card-style'] as CardStyle}
                resultTab={selection['result-tab'] === 'on'}
                sheetStyle={selection.sheets as 'new' | 'current'}
                pointsStyle={selection['points-sheet'] as 'bar' | 'vs'}
                spreadStyle={selection['spread-sheet'] as 'day' | 'hour'}
                limitBelow={selection['limit-pos'] === 'below'}
              />
            </div>
          </div>

          <OptionsPanel
            selection={selection}
            onChange={setSelection}
            onFinish={() => setFinish((n) => n + 1)}
            onMaxed={() => setMaxed((n) => n + 1)}
            onResetDemo={() => {
              forgetTip();
              setJump(null);
              setSelection(startingStates);
              setRun(run + 1);
            }}
            onJump={(side) => setJump((last) => ({ side, n: (last?.n ?? 0) + 1 }))}
          />
        </main>
        </ShoeVariantContext.Provider>
    </MotionConfig>
  );
}
