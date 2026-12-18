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
      { scene: 'opponents', title: 'You vs one opponent, for a day', body: 'You and one other member walk on the same day, from 12 AM to 11:59 PM. Whoever has more Match Points at the end wins.' },
      { scene: 'winner', title: 'Points decide the winner', body: 'Every step earns Match Points. The taller podium is ahead, and the gap shows by how much.' },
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
        title: '15,000 is the most that counts',
        body: 'Steps add Step Points until 15,000. Past that, extra steps don’t change your score.',
        faq: { q: worked, lines: ['Step Points = (steps ÷ 15,000) × 700, which is 70% of your score.', 'The cap keeps it a fair match, not an endurance test.'] },
      },
      {
        scene: 'hourTaps',
        title: 'Spread beats one big walk',
        body: 'With the same steps, moving a little through the day earns more Spread Points than one big walk.',
        faq: { q: worked, lines: ['Every 200 steps in an hour earns 1 Spread Score, up to 5 an hour. Your best 16 hours count.', 'Spread Points = (Spread Score ÷ 80) × 300, which is 30% of your score.', 'More than 16 active hours brings a small penalty.', 'Steps still build Spread Score after the 15,000 cap.'] },
      },
      { scene: 'scoreboard', title: 'How your score adds up', body: 'Match Points are your Step Points plus your Spread Points. Tap any number on the live screen to see this for yourself.' },
    ],
  },
  {
    id: 'shoe',
    name: 'Weapon',
    steps: [
      { scene: 'shoe', title: 'Your weapon: the 2× Shoe', body: 'For 30 minutes, every step counts twice. You get two per match.' },
      { scene: 'slots', title: 'Choose when it starts', body: 'It’s 7:05. Start now and you get the rest of this slot. Start next and you get a full 30 minutes.' },
      { scene: 'cap', title: 'Use it before 15,000', body: 'Doubled steps only help until 15,000. Use your Shoe early, or it’s wasted.' },
      { scene: 'theirs', title: 'Watch for their Shoe', body: 'When your opponent’s Shoe is live, you’ll see it on their side, and what it added once it ends.' },
    ],
  },
  {
    id: 'live',
    name: 'Live',
    steps: [
      { scene: 'sync', title: 'Their score might be lagging', body: 'You always see your own steps live. Your opponent’s update only when they open the app, so their score can jump suddenly.' },
      { scene: 'pace', title: 'Hourly Pace', body: 'See which hours you won and which they won.' },
      { scene: 'chat', title: 'Chat and reactions', body: 'Send quick messages and emoji. They arrive when your opponent next opens the app.' },
      { scene: 'results', title: 'Results', body: 'Once both players have synced, the result is declared, by 6 PM the next day at the latest.' },
    ],
  },
  {
    id: 'rules',
    name: 'Rules',
    steps: [
      { scene: 'tips', title: 'Tips to win', body: 'Four habits that add up over the day.' },
      { scene: 'fair', title: 'Play fair', body: 'The rules every match follows.' },
    ],
  },
];
