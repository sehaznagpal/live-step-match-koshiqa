/* Chat is preset only. Edit phrases here. */
export type Mood = 'TEASE' | 'HYPE' | 'GG';
export type MatchMood = 'leading' | 'behind' | 'myShoe' | 'oppShoe' | 'nearCap' | 'final' | 'start';
export type Phrase = { text: string; mood: Mood };

const tag = (mood: Mood, ...texts: string[]): Phrase[] => texts.map((text) => ({ text, mood }));

export const phrases: Record<MatchMood | 'stale' | 'always', Phrase[]> = {
  leading: tag('TEASE', 'Catch me if you can', 'Keep up!', 'Look at that gap', 'Too easy?', 'Still in this?'),
  behind: tag('HYPE', 'Just warming up', 'Comeback loading', 'Don’t get comfy', 'Watch this hour', 'Not over yet'),
  myShoe: tag('HYPE', 'Shoes on 👟', 'Double time', 'Try keeping up now'),
  oppShoe: [...tag('TEASE', 'Nice shoes 👀', 'Enjoy your 30 mins', 'Borrowed speed!'), ...tag('HYPE', 'Mine’s coming')],
  nearCap: tag('HYPE', '15k incoming', 'Almost maxed', 'Running out of road'),
  final: tag('HYPE', 'Clock’s ticking', 'Final push', 'Last hour, let’s go'),
  stale: tag('TEASE', 'Open the app, I dare you', 'Hiding your steps?', 'Show me those steps', 'Sync up!'),
  start: [...tag('HYPE', 'Let’s go!'), ...tag('GG', 'Good luck 🤝', 'May the best feet win')],
  always: [...tag('GG', 'Good game', 'Respect 🙌'), ...tag('TEASE', 'Haha', 'Water break?')],
};

export const groups: { label: string; key: keyof typeof phrases }[] = [
  { label: 'In front', key: 'leading' },
  { label: 'Chasing', key: 'behind' },
  { label: 'My Shoe', key: 'myShoe' },
  { label: 'Their Shoe', key: 'oppShoe' },
  { label: 'Near the cap', key: 'nearCap' },
  { label: 'Final hours', key: 'final' },
  { label: 'Waiting on Saksham', key: 'stale' },
  { label: 'Start', key: 'start' },
  { label: 'Anytime', key: 'always' },
];

export const emojis: Record<string, string> = { '🔥': 'Fire', '😂': 'Laughing', '👀': 'Eyes', '💪': 'Strong', '👟': 'Shoe', '🐢': 'Turtle', '👏': 'Clap' };
export const ring = ['🔥', '😂', '👀', '💪', '🐢', '👏'];
export const isEmoji = (text: string) => text in emojis;
export const spoken = (text: string) => emojis[text] ?? text;

export const nearCapSteps = 13500;

export const moodOf = ({ gap, steps, myShoe, oppShoe }: { gap: number; steps: number; myShoe: boolean; oppShoe: boolean }): MatchMood =>
  steps >= nearCapSteps ? 'nearCap' : oppShoe ? 'oppShoe' : myShoe ? 'myShoe' : Math.abs(gap) < 15 ? 'start' : gap > 0 ? 'leading' : 'behind';

export const headline = (mood: MatchMood, gap: number) =>
  ({
    leading: `You’re ${Math.abs(gap)} ahead. Rub it in?`,
    behind: `Down by ${Math.abs(gap)}. Fire back?`,
    myShoe: 'Your Shoe is live',
    oppShoe: 'Saksham’s Shoe is live',
    nearCap: 'Almost at 15k. Say so?',
    final: 'Final hours. Last word?',
    start: 'All square. Say hello?',
  })[mood];

/* six for this moment. While Saksham is away, two of them call that out */
export const deckFor = (mood: MatchMood, away: boolean): Phrase[] => {
  const own = phrases[mood].slice(0, away ? 3 : 4);
  const extra = away ? phrases.stale.slice(0, 2) : [];
  return [...own, ...extra, ...phrases.always].slice(0, 6);
};
