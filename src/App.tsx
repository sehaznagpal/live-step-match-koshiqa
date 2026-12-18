import { useEffect, useState, type CSSProperties } from 'react';
import { MotionConfig } from 'framer-motion';
import type { LimitStyle } from './components/shoe';
import type { EmptyHours } from './components/analytics';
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
import type { ChatAction, Style } from './chat/useChat';
import type { MatchMood } from './chat/data';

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
  const [preview, setPreview] = useState<{ id: string; n: number } | null>(null);
  const [finish, setFinish] = useState(0);
  const [maxed, setMaxed] = useState(0);
  const [chatAction, setChatAction] = useState<ChatAction>(null);
  const [muted, setMuted] = useState(false);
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
                chatting={{
                  style: selection['chat-style'] as Style,
                  mood: selection['chat-mood'] as MatchMood | 'auto',
                  appOpen: selection['chat-app'] === 'open',
                  muted,
                  action: chatAction,
                  demo: run > 0,
                  onMute: () => setMuted((v) => !v),
                  onOpened: () => setSelection((now) => ({ ...now, 'chat-app': 'open' })),
                }}
                highlight={selection['live-hero'] as LiveHighlight}
                badge={selection['live-badge'] as LiveBadge}
                myShoe={selection['my-shoe'] as MyShoe}
                oppShoe={selection['opp-shoe'] as OppShoe}
                emptyHours={selection['empty-hours'] as EmptyHours}
                bigJump={selection['big-jump'] as BigJumpStyle}
                jump={jump}
                preview={preview}
                finish={finish}
                capped={selection['my-steps'] === 'cap'}
                maxed={maxed}
                shoeSteps={selection['shoe-steps'] as ShoeSteps}
                cardLayout={selection['card-layout'] as 'corner' | 'row'}
                summary={selection.summary as SummaryStyle}
                reminder={selection.reminder as Reminder}
                limit={selection.limit as LimitStyle}
                sheetStyle={selection.sheets as 'new' | 'current'}
              />
            </div>
          </div>

          <OptionsPanel
            selection={selection}
            onChange={setSelection}
            onPreview={(id) => setPreview((last) => ({ id, n: (last?.n ?? 0) + 1 }))}
            onFinish={() => setFinish((n) => n + 1)}
            onMaxed={() => setMaxed((n) => n + 1)}
            onResetDemo={() => {
              forgetTip();
              setJump(null);
              setChatAction(null);
              setPreview(null);
              setSelection(startingStates);
              setRun(run + 1);
            }}
            onChat={(kind) => setChatAction((last) => ({ kind, n: (last?.n ?? 0) + 1 }))}
            onJump={(side) => setJump((last) => ({ side, n: (last?.n ?? 0) + 1 }))}
          />
        </main>
        </ShoeVariantContext.Provider>
    </MotionConfig>
  );
}
