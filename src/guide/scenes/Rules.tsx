import { useState } from 'react';
import { ShoeIcon } from '../../components/atoms';
import { guide as timing } from '../../motion';
import { Faq, Icon, KeyPoint, Pop, Scene } from '../kit';

const tips = [
  { icon: <Icon d="target" />, line: 'Aim for 15,000', short: 'Max out Step Points' },
  { icon: <Icon d="clock" />, line: 'Spread it out', short: 'A little every hour' },
  { icon: <ShoeIcon size={36} />, line: 'Shoe before the cap', short: 'Doubled steps need room' },
  { icon: <Icon d="eye" />, line: 'Watch their sync', short: 'Leads can jump' },
];

export function Tips() {
  return (
    <Scene>
      <div className="g-tips">
        {tips.map((tip, i) => (
          <Pop key={tip.line} delay={i * timing.stagger} className="g-tip">
            <span className="g-circle">{tip.icon}</span>
            <b>{tip.line}</b>
            <span>{tip.short}</span>
          </Pop>
        ))}
      </div>
    </Scene>
  );
}

const rules = [
  { icon: 'sync' as const, line: 'Synced steps only', more: 'Only synced Google Fit or Apple Health steps count.' },
  { icon: 'one' as const, line: 'One match at a time', more: 'Finish your current match before starting another.' },
  { icon: 'calendar' as const, line: 'Fixed start and end', more: 'A match runs from 12:00 AM to 11:59 PM on the same day.' },
  { icon: 'clock' as const, line: 'Results by 6 PM next day', more: 'They’re declared once both players’ steps have synced.' },
  { icon: 'ban' as const, line: 'No hacks or third-party apps', more: 'Anything that adds steps you didn’t walk leads to disqualification.' },
  { icon: 'heart' as const, line: 'Be kind', more: 'Chat is for friendly rivalry.' },
];

export function Fair() {
  /* one answer at a time, so the list always fits the stage */
  const [open, setOpen] = useState<number>();
  return (
    <Scene className="is-rules">
      <ul className="g-rules">
        {rules.map((rule, i) => (
          <li key={rule.line}>
            <Pop delay={i * timing.stagger}>
              <span className="g-rule-icon">
                <Icon d={rule.icon} size={20} />
              </span>
              <Faq q={rule.line} lines={[rule.more]} open={open === i} onToggle={() => setOpen(open === i ? undefined : i)} />
            </Pop>
          </li>
        ))}
      </ul>
      <KeyPoint line="Cheer and tease, never insult." delay={0.6} />
    </Scene>
  );
}
