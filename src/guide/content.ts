import type { TabId } from './context';
import type { SceneName } from './scenes';

export type Step = {
  scene: SceneName;
  title: string;
  body: string;
  faq?: { q: string; lines: string[] };
};

const worked = 'How is it worked out?';

export const tabs: { id: TabId; name: string; steps: Step[] }[] = [
  {
    id: 'basics',
    name: 'Basics',
    steps: [
      { scene: 'opponents', title: 'One opponent, one day', body: 'You and one other member walk on the same day, 12 AM to 11:59 PM. More Match Points at the end wins.' },
      { scene: 'winner', title: 'Points decide the winner', body: 'Every step earns Match Points. The taller podium is ahead, and the pill shows the gap.' },
      { scene: 'ways', title: 'Two ways to play', body: 'Community: we match you with someone at your level, once a week, for a Booster Card. Friendly: challenge a friend, once a day, for bragging rights.', faq: { q: 'Can I play both?', lines: ['You can be in one match at a time.'] } },
    ],
  },
  {
    id: 'score',
    name: 'Score',
    steps: [
      { scene: 'parts', title: 'Your score has two parts', body: 'Step Points reward how much you walk, up to 700. Spread Points reward moving through the day, up to 300. Together, up to 1,000.' },
      {
        scene: 'slider',
        title: 'More steps, more Step Points',
        body: 'Every step counts until 15,000 steps. After that, extra steps don’t add Step Points.',
        faq: { q: worked, lines: ['Step Points = (steps ÷ 15,000) × 700, which is 70% of your score.', 'The cap keeps it a fair match, not an endurance test.'] },
      },
      {
        scene: 'hourTaps',
        title: 'Keep moving every hour',
        body: 'Every 200 steps in an hour earns 1 Spread Score, up to 5 an hour. Your best 16 hours count, so 80 is the most.',
        faq: { q: worked, lines: ['Spread Points = (Spread Score ÷ 80) × 300, which is 30% of your score.', 'More than 16 active hours brings a small penalty.', 'Steps still build Spread Score after the 15,000 cap.'] },
      },
      { scene: 'scoreboard', title: 'How your score adds up', body: 'Match Points are your Step Points plus your Spread Points. Tap any number on the live screen to see this for yourself.' },
    ],
  },
  {
    id: 'shoe',
    name: 'Shoe',
    steps: [
      { scene: 'shoe', title: 'Your 2× Shoe doubles steps', body: 'For 30 minutes, every step counts twice. You get two Shoes per match.' },
      { scene: 'slots', title: 'Choose when it starts', body: 'Start it in this 30-minute slot or the next. Shoe 2 unlocks when Shoe 1 ends.' },
      { scene: 'cap', title: 'Use it before 15,000', body: 'Doubled steps only help until 15,000. Use your Shoe early, or it’s wasted.' },
      { scene: 'theirs', title: 'Watch for their Shoe', body: 'When your opponent’s Shoe is live, you’ll see it on their side, and what it added once it ends.' },
    ],
  },
  {
    id: 'live',
    name: 'Live',
    steps: [
      { scene: 'sync', title: 'Their numbers can be behind', body: 'Your steps update live. Your opponent’s only update when they open the app, so their score can jump all at once.' },
      { scene: 'pace', title: 'Hourly Pace', body: 'See which hours you won and which they won.' },
      { scene: 'chat', title: 'Chat and reactions', body: 'Send quick messages and emoji. They arrive when your opponent next opens the app.' },
      { scene: 'results', title: 'Results', body: 'Once both players have synced, the result is declared, by 6 PM the next day at the latest. It’s a win, a loss or a draw.' },
    ],
  },
  {
    id: 'rules',
    name: 'Rules',
    steps: [
      { scene: 'tips', title: 'Tips to win', body: 'Four habits that add up over the day.' },
      { scene: 'fair', title: 'Play fair', body: 'The rules every match follows. Tap one to see more.' },
    ],
  },
];
