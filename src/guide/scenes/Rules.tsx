import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { guide as timing } from '../../motion';
import { ShoeIcon } from '../../components/atoms';
import { Icon, KeyPoint, Pop } from '../kit';

const tips = [
  { icon: <Icon d="target" />, line: 'Aim for 15,000', short: 'Max out Step Points' },
  { icon: <Icon d="clock" />, line: 'Spread it out', short: 'A little every hour' },
  { icon: <ShoeIcon size={40} />, line: 'Shoe before the cap', short: 'Doubled steps need room' },
  { icon: <Icon d="eye" />, line: 'Watch their sync', short: 'Leads can jump' },
];

const rules = [
  { icon: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', line: 'Only synced Google Fit or Apple Health steps count.', more: 'Steps show up once the app has synced them.' },
  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-1 6l2-1v8', line: 'One match at a time.', more: 'Finish your current match before starting another.' },
  { icon: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', line: 'Fixed start and end.', more: 'A match runs from 12:00 AM to 11:59 PM on the same day.' },
  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3', line: 'Results by 6 PM the next day.', more: 'They’re declared once both players’ steps have synced.' },
  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12', line: 'No step hacks or third-party apps.', more: 'They lead to disqualification. This covers anything that adds steps you didn’t walk.' },
  { icon: 'M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z', line: 'Be kind.', more: 'Chat is for friendly rivalry.' },
];

function Rule({ rule }: { rule: (typeof rules)[number] }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="g-tile">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={rule.icon} />
          </svg>
        </span>
        <span>{rule.line}</span>
        <img src={`/assets/icons/chevron-${open ? 'up' : 'down'}.svg`} width={16} height={16} alt="" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="g-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={reduced ? { duration: 0 } : timing.spring}>
            <p>{rule.more}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function Rules() {
  return (
    <div className="guide-rules-page">
      <div className="guide-stage is-rules">
        <div className="g-tips">
          {tips.map((tip, i) => (
            <Pop key={tip.line} delay={i * timing.stagger} className={`g-tip is-${i}`}>
              <span className="g-circle">{tip.icon}</span>
              <b>{tip.line}</b>
              <span>{tip.short}</span>
            </Pop>
          ))}
        </div>
        <KeyPoint line="Cheer and tease, never insult." delay={0.7} />
      </div>
      <h2>Rules</h2>
      <ul className="g-rules">
        {rules.map((rule) => (
          <Rule key={rule.line} rule={rule} />
        ))}
      </ul>
    </div>
  );
}
