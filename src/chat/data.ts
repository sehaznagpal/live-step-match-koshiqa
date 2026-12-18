/* Chat is preset only, 20 characters or fewer. Edit phrases here. */
export type MatchMood = 'leading' | 'behind' | 'myShoe' | 'oppShoe' | 'nearCap' | 'final' | 'start';

/* stands for the 2× Shoe asset inside a phrase */
export const SHOE = '[shoe]';
export const plain = (text: string) => text.replace(` ${SHOE}`, '');

export const phrases: Record<MatchMood | 'unsynced' | 'always', string[]> = {
  leading: ['Catch me if you can', 'Feeling good today', 'See you at the top', 'Keep it coming'],
  behind: ['Not over yet', 'Coming for you', 'Just warming up', 'Watch this hour'],
  myShoe: ['Here we go [shoe]', 'Double time', 'Shoes on'],
  oppShoe: ['Nice move!', 'Enjoy the boost', 'My turn soon'],
  nearCap: ['Almost there', 'Nearly maxed out'],
  final: ['Final stretch', 'Last push', 'Down to the wire'],
  unsynced: ['Waiting on steps 👀', 'Sync when you can'],
  start: ['Good luck!', 'Let’s have fun', 'May the best win'],
  always: ['Nice pace!', 'Good game', 'Water break 💧', 'Respect 🙌'],
};

export const emojis: Record<string, string> = { '👏': 'clapping', '😂': 'laughing', '👀': 'eyes', '💪': 'flexed arm', '🎉': 'party popper', '😮': 'surprised', '🙌': 'raised hands' };
export const isEmoji = (text: string) => text in emojis;

export const nearCapSteps = 13500;

export const moodOf = ({ gap, steps, myShoe, oppShoe }: { gap: number; steps: number; myShoe: boolean; oppShoe: boolean }): MatchMood =>
  steps >= nearCapSteps ? 'nearCap' : oppShoe ? 'oppShoe' : myShoe ? 'myShoe' : Math.abs(gap) < 15 ? 'start' : gap > 0 ? 'leading' : 'behind';

/* five: mostly this moment, topped up with the ones that always fit */
export const suggested = (mood: MatchMood, away: boolean) => {
  const own = [...phrases[mood].slice(0, away ? 3 : 4), ...(away ? phrases.unsynced.slice(0, 1) : [])];
  return [...own, ...phrases.always].slice(0, 5);
};

export const fullSet = (mood: MatchMood, away: boolean) => [...phrases[mood], ...(away ? phrases.unsynced : []), ...phrases.always].slice(0, 12);

/* Saksham sees the match from the other side */
const theirs: Record<MatchMood, keyof typeof phrases> = { leading: 'behind', behind: 'leading', myShoe: 'oppShoe', oppShoe: 'myShoe', nearCap: 'always', final: 'final', start: 'start' };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/* a fitting phrase, or one emoji */
export const replyTo = (mood: MatchMood, emoji: boolean): string => pick(emoji ? Object.keys(emojis) : [...phrases[theirs[mood]], ...phrases.always]);
