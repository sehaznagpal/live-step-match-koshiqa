import { ShoeIcon } from '../../components/atoms';
import { guide as timing } from '../../motion';
import { Icon, KeyPoint, Pop, Scene } from '../kit';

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
  { icon: 'sync' as const, line: 'Synced steps only', more: 'From Google Fit or Apple Health.' },
  { icon: 'one' as const, line: 'One match at a time', more: 'Finish this one before the next.' },
  { icon: 'calendar' as const, line: 'Fixed start and end', more: '12:00 AM to 11:59 PM, same day.' },
  { icon: 'clock' as const, line: 'Results by 6 PM next day', more: 'Once both players have synced.' },
  { icon: 'ban' as const, line: 'No hacks or third-party apps', more: 'Added steps lead to disqualification.' },
];

export function Fair() {
  return (
    <Scene>
      <ul className="g-rules">
        {rules.map((rule, i) => (
          <li key={rule.line}>
            <Pop delay={i * timing.stagger}>
              <Icon d={rule.icon} size={20} />
              <p>
                <b>{rule.line}</b>
                <span>{rule.more}</span>
              </p>
            </Pop>
          </li>
        ))}
      </ul>
      <KeyPoint line="Only synced steps count." delay={0.5} />
    </Scene>
  );
}
