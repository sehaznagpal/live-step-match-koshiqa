import type { TabId } from './context';
import type { SceneName } from './scenes';

export type Step = {
  scene: SceneName;
  title: string;
  body: string;
  more?: { label: string; lines: string[] };
  torty?: string;
  drift: string[];
};

const worked = 'How it’s worked out';

export const tabs: { id: TabId; name: string; steps: Step[] }[] = [
  {
    id: 'basics',
    name: 'Basics',
    steps: [
      { scene: 'opponents', drift: ['👋', '✨'], title: 'One opponent, 24 hours', body: 'You and one other member walk on the same day. Whoever has more Match Points when the day ends wins.' },
      { scene: 'winner', drift: ['💪', '⭐', '✨'], title: 'More Match Points wins', body: 'Every step earns points. The podiums show live points, and the pill shows the gap.' },
      { scene: 'ways', drift: ['✨', '🎈'], title: 'Two ways to play', body: 'Community is a weekly match with someone at your level. Friendly is a daily match with someone you invite.', more: { label: 'Can I play both?', lines: ['You can only be in one match at a time.'] } },
    ],
  },
  {
    id: 'score',
    name: 'Score',
    steps: [
      { scene: 'parts', drift: ['⭐', '✨'], title: 'Two parts, one score', body: 'Match Points = Step Points + Spread Points. The most anyone can score is 1,000.' },
      {
        scene: 'slider',
        drift: ['💪', '🔥'],
        title: 'Step Points: walk up to 15,000',
        body: 'Every step counts until 15,000. After that, more steps don’t add Step Points.',
        more: { label: worked, lines: ['Step Points = (steps ÷ 15,000) × 700, which is 70% of your score.', 'The cap keeps it a fair match, not an endurance test.'] },
      },
      {
        scene: 'hourTaps',
        drift: ['⏰', '✨', '💪'],
        title: 'Spread Points: move every hour',
        body: 'Every 200 steps in an hour earns 1 Spread Score, up to 5 an hour. Your best 16 active hours count, up to 80.',
        more: { label: worked, lines: ['Spread Points = (Spread Score ÷ 80) × 300, which is 30% of your score.', 'More than 16 active hours brings a small penalty.', 'Steps still build Spread Score after the 15,000 cap.'] },
        torty: 'Short walks every hour beat one long walk.',
      },
      { scene: 'scoreboard', drift: ['👀', '✨'], title: 'Read the scoreboard', body: 'Tap any number on the live screen to see exactly how it was worked out.' },
    ],
  },
  {
    id: 'shoe',
    name: 'Shoe',
    steps: [
      { scene: 'shoe', drift: ['🔥', '✨', '🚀'], title: 'Meet your 2× Shoe', body: 'A Shoe doubles your steps for 30 minutes. You get two per match.' },
      { scene: 'slots', drift: ['⏰', '⚡'], title: 'Pick your 30-minute slot', body: 'Start it in the slot you’re in now, or the next one. Shoe 2 unlocks when Shoe 1 ends.' },
      { scene: 'cap', drift: ['🔥', '👀'], title: 'Use it before 15,000', body: 'Doubled steps past the cap can’t raise your score. If you hit 15,000 first, the Shoe is missed.', torty: 'Use your Shoe before 15,000.' },
      { scene: 'theirs', drift: ['👀', '🔔'], title: 'Watch for theirs', body: 'You’ll see when your opponent’s Shoe is live, and what it added once it’s used.' },
    ],
  },
  {
    id: 'live',
    name: 'Live',
    steps: [
      { scene: 'sync', drift: ['🔔', '✨'], title: 'How fresh are the numbers?', body: 'Steps come from Google Fit or Apple Health. Yours are live. Your opponent’s update only when they open the app, so a lead can jump.', torty: 'A quiet opponent isn’t always a slow one.' },
      { scene: 'pace', drift: ['⏰', '⭐'], title: 'Hourly Pace', body: 'See where you won or lost each hour. A dash means no synced steps yet.' },
      { scene: 'chat', drift: ['💬', '😎'], title: 'Chat and reactions', body: 'Cheer or tease with quick phrases and emoji. Your opponent gets them when they open the app. An envelope shows yours is waiting.' },
      { scene: 'results', drift: ['💪', '⭐', '✨'], title: 'Results', body: 'Declared once both players’ steps have synced, by 6 PM the next day at the latest. A match ends in a win, loss or draw.' },
    ],
  },
  { id: 'rules', name: 'Rules', steps: [] },
];

