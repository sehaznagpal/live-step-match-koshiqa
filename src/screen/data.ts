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

/* steps counted hour by hour from 6 AM; every total and Spread Score comes from these */
export const youHours = [400, 1000, 1000, 1000, 1000, 1100, 1600, 2100, 1100, 1500, 1040];
export const oppHours = [1050, 1100, 1300, 1200, 1500, 1700, 1000, 1800];
export const firstHour = 6;

export const oppLiveBonus = 640;
export const liveBonus = 1240;

const you: Numbers = { points: 794, steps: 12840, spread: 52, stepPoints: 599, spreadPoints: 195 };

export const snapshot: Snapshot = {
  you,
  opp: { points: 647, steps: 10650, spread: 40, stepPoints: 497, spreadPoints: 150 },
};

export const jumpPoints = { You: 75, Opponent: 50 };

/* points split by the rules. "steps" is Total steps; "boosted" of them came from 2× Shoes */
export const split = ({ steps, spread }: Numbers, boosted: number) => {
  const normal = Math.min(stepCap, steps - boosted);
  const toPoints = (n: number) => Math.round((n * pointsMax.steps) / stepCap);
  const normalPoints = toPoints(normal);
  const boostPoints = toPoints(normal + boosted) - normalPoints;
  const spreadPoints = Math.round((spread * pointsMax.spread) / spreadMax);
  return { normal, boosted, total: normal + boosted, normalPoints, boostPoints, spreadPoints, points: normalPoints + boostPoints + spreadPoints };
};

export type Split = ReturnType<typeof split>;

/* the screen's numbers, kept in step with the split */
export const scored = (numbers: Numbers, boosted: number): Numbers => {
  const s = split(numbers, boosted);
  return { ...numbers, steps: s.total, points: s.points, stepPoints: s.normalPoints + s.boostPoints, spreadPoints: s.spreadPoints };
};

/* newly synced points arrive as the steps that earn them */
export const withBonus = ({ you, opp }: Snapshot, bonus: { You: number; Opponent: number }): Snapshot => {
  const add = (n: Numbers, more: number) => ({ ...n, steps: n.steps + Math.round((more * stepCap) / pointsMax.steps) });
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
