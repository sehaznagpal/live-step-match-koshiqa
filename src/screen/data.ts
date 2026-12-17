import type { Tile } from '../components/shoe';

export type Numbers = {
  points: number;
  steps: number;
  spread: number;
  stepPoints: number;
  spreadPoints: number;
};

export type Snapshot = { you: Numbers; opp: Numbers };

export const stepCap = 15000;
export const spreadMax = 80;
export const pointsMax = { steps: 700, spread: 300 };

export const shoeBonus = 2200;
export const secondShoeBonus = 1800;
export const oppShoeBonus = 1500;
export const oppSecondShoeBonus = 1300;

const you: Numbers = { points: 794, steps: 11400, spread: 70, stepPoints: 532, spreadPoints: 262 };

export const snapshot: Snapshot = {
  you,
  opp: { points: 647, steps: 9520, spread: 54, stepPoints: 444, spreadPoints: 203 },
};

export const jumpPoints = { You: 75, Opponent: 50 };

export const withBonus = ({ you, opp }: Snapshot, bonus: { You: number; Opponent: number }): Snapshot => {
  const add = (n: Numbers, more: number) => ({ ...n, points: n.points + more, stepPoints: n.stepPoints + more });
  return { you: add(you, bonus.You), opp: add(opp, bonus.Opponent) };
};

export const leaderOf = ({ you, opp }: Snapshot) => (you.points >= opp.points ? 'You' : 'Opponent') as 'You' | 'Opponent';

export type OppShoe = 'unused' | 'live' | 'used' | 'both';

export type MyShoe = 'ready' | 'live' | 'used' | 'both';

const ready = { line: 'Best before a walk' };
export const myLive = { line: '18m left · +1,240 steps' };

const myFirstUsed: Tile = { title: 'Shoe 1', body: 'Used 2:00 – 2:30 PM · +2,200 steps', card: { line: '+2,200 steps added', sub: 'Used at 2:00 PM' }, owner: 'You', used: true };

export const mySecondShoe: Record<'ready' | 'live', Tile[]> = {
  ready: [myFirstUsed, { title: 'Shoe 2', body: 'Doubles every step you take for 30 minutes.', card: ready, owner: 'You', action: 'Activate' }],
  live: [myFirstUsed, { title: 'Shoe 2', body: 'LIVE · 18m left', card: myLive, owner: 'You', live: true }],
};

const mySecondUsed: Tile = { title: 'Shoe 2', body: 'Used 5:00 – 5:30 PM · +1,800 steps', card: { line: '+1,800 steps added', sub: 'Used at 5:00 PM' }, owner: 'You', used: true };

export const myBothUsed: Tile[] = [myFirstUsed, mySecondUsed];

export const missed = (title: string): Tile => ({ title, body: 'Steps are maxed out', card: { line: 'Steps are maxed out' }, owner: 'Locked', action: 'Missed' });

export const oppShoes: Record<OppShoe, { tiles: Tile[]; tip: string }> = {
  unused: {
    tiles: [
      { title: 'Shoe 1', body: 'Not activated yet', card: { line: 'Not activated yet' }, owner: 'Opponent' },
      { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', card: { line: 'Unlocks after Shoe 1' }, owner: 'Locked' },
    ],
    tip: 'Spread scores are close. Walk 450 steps this hour to pull ahead of Saksham.',
  },
  live: {
    tiles: [
      { title: 'Shoe 1', body: 'LIVE · on till 7:30 PM', card: { line: 'Till 7:30 PM · +640 steps' }, owner: 'Opponent', live: true },
      { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', card: { line: 'Unlocks after Shoe 1' }, owner: 'Locked' },
    ],
    tip: 'Saksham’s 2× Shoe is on till 7:30 PM. Their steps count double for now.',
  },
  used: {
    tiles: [
      { title: 'Shoe 1', body: 'Used 6:30 – 7:00 PM · +1,500 steps', card: { line: '+1,500 steps added', sub: 'Used at 6:30 PM' }, owner: 'Opponent', used: true },
      { title: 'Shoe 2', body: 'Not activated yet', card: { line: 'Not activated yet' }, owner: 'Opponent' },
    ],
    tip: 'Saksham just used a 2× Shoe (+3,421 steps). Only that slot counted double.',
  },
  both: {
    tiles: [
      { title: 'Shoe 1', body: 'Used 6:30 – 7:00 PM · +1,500 steps', card: { line: '+1,500 steps added', sub: 'Used at 6:30 PM' }, owner: 'Opponent', used: true },
      { title: 'Shoe 2', body: 'Used 7:00 – 7:30 PM · +1,300 steps', card: { line: '+1,300 steps added', sub: 'Used at 7:00 PM' }, owner: 'Opponent', used: true },
    ],
    tip: 'Saksham has used both 2× Shoes. Their steps count once from here.',
  },
};
