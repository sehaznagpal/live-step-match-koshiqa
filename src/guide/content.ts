import type { TabId } from './context';
import type { Visual } from './visuals';

export type Step = {
  visual: Visual;
  title: string;
  body: string;
  more?: { label: string; lines: string[] };
  tip?: string;
};

const worked = 'How it’s worked out';

export const tabs: { id: TabId; name: string; steps: Step[] }[] = [
  {
    id: 'basics',
    name: 'Basics',
    steps: [
      { visual: 'opponents', title: 'One opponent, 24 hours', body: 'You and one other member walk on the same day. Whoever has more Match Points when the day ends wins.' },
      { visual: 'winner', title: 'More Match Points wins', body: 'Every step earns points. The podiums show live points, and the pill shows the gap.' },
      { visual: 'ways', title: 'Two ways to play', body: 'Community is a weekly match with someone at your level. Friendly is a daily match with someone you invite.', more: { label: 'Can I play both at once?', lines: ['You can only be in one match at a time.'] } },
    ],
  },
  {
    id: 'score',
    name: 'Score',
    steps: [
      { visual: 'parts', title: 'Two parts, one score', body: 'Match Points = Step Points + Spread Points. The most anyone can score is 1,000.' },
      {
        visual: 'slider',
        title: 'Step Points: walk up to 15,000',
        body: 'Every step counts until 15,000. After that, more steps don’t add Step Points.',
        more: { label: worked, lines: ['Step Points = (steps ÷ 15,000) × 700, which is 70% of your score.', 'The cap keeps it a fair match, not an endurance test.'] },
        tip: 'The cap keeps it fair.',
      },
      {
        visual: 'hourTaps',
        title: 'Spread Points: move every hour',
        body: 'Every 200 steps in an hour earns 1 Spread Score, up to 5 an hour. Your best 16 active hours count, up to 80.',
        more: { label: worked, lines: ['Spread Points = (Spread Score ÷ 80) × 300, which is 30% of your score.', 'More than 16 active hours brings a small penalty.', 'Steps still build Spread Score after the 15,000 cap.'] },
        tip: 'Short walks often beat one long walk.',
      },
      { visual: 'scoreboard', title: 'Read the scoreboard', body: 'Tap any number on the live screen to see exactly how it was worked out.' },
    ],
  },
  {
    id: 'shoe',
    name: '2× Shoe',
    steps: [
      { visual: 'shoe', title: 'Meet your 2× Shoe', body: 'A Shoe doubles your steps for 30 minutes. You get two per match.' },
      { visual: 'slots', title: 'Pick your 30-minute slot', body: 'Start it in the slot you’re in now, or the next one. Shoe 2 unlocks when Shoe 1 ends.' },
      { visual: 'cap', title: 'Use it before 15,000', body: 'Doubled steps past the cap can’t raise your score. If you hit 15,000 first, the Shoe is missed.', tip: 'Best used before 10k.' },
      { visual: 'theirs', title: 'Watch for theirs', body: 'You’ll see when your opponent’s Shoe is live, and what it added once it’s used.' },
    ],
  },
  {
    id: 'live',
    name: 'Live screen',
    steps: [
      { visual: 'sync', title: 'How fresh are the numbers?', body: 'Steps come from Google Fit or Apple Health. You see your own steps live. Your opponent’s update only when they open the app, so a lead can change suddenly.', tip: 'A quiet opponent isn’t always a slow one.' },
      { visual: 'pace', title: 'Hourly Pace', body: 'See where you won or lost each hour. A dash means no synced steps yet.' },
      { visual: 'chat', title: 'Chat and reactions', body: 'Cheer or tease with quick phrases and emoji. Messages reach your opponent when they open the app. The envelope shows yours is waiting.' },
      { visual: 'results', title: 'Results', body: 'Results are declared once both players’ steps have synced, by 6 PM the next day at the latest. Matches can end in a win, a loss or a draw.' },
    ],
  },
  { id: 'rules', name: 'Rules & tips', steps: [] },
];

export const tips = [
  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', line: 'Aim for 15,000.' },
  { icon: 'M4 20v-6M10 20V8M16 20v-9M22 20V5', line: 'Spread it out.' },
  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 3', line: 'Time your Shoe before the cap.' },
  { icon: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', line: 'Keep an eye on their sync.' },
];

export const rules = [
  { line: 'Only synced steps from Google Fit or Apple Health count.', more: 'Steps show up once the app has synced them.' },
  { line: 'One match at a time.', more: 'Finish your current match before starting another.' },
  { line: 'Every match has a fixed start and end.', more: 'A match runs from 12:00 AM to 11:59 PM on the same day.' },
  { line: 'Results by 6 PM the next day.', more: 'They’re declared once both players’ steps have synced.' },
  { line: 'No step hacks or third-party apps: they lead to disqualification.', more: 'This covers anything that adds steps you didn’t walk.' },
  { line: 'Be kind: cheer and tease, never insult.', more: 'Chat is for friendly rivalry.' },
];
