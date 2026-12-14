// v3 match numbers. Each refresh tap moves to the next snapshot; the third one
// changes the lead, and further taps swap it back and forth.

import type { Tile } from '../components/shoe';

export type Numbers = {
  points: number;
  steps: number;
  spread: number;
  stepPoints: number;
  spreadPoints: number;
};

export type Snapshot = { you: Numbers; opp: Numbers };

/** Scoring rules the info sheets explain. */
export const stepCap = 15000;
export const spreadMax = 80;
export const pointsMax = { steps: 700, spread: 300 };
/** Steps the 2× Shoe added to yours. */
export const shoeBonus = 2200;

const you: Numbers = { points: 794, steps: 11400, spread: 70, stepPoints: 532, spreadPoints: 262 };
const youAhead: Numbers = { points: 846, steps: 12190, spread: 74, stepPoints: 569, spreadPoints: 277 };
const oppAhead: Numbers = { points: 812, steps: 12430, spread: 62, stepPoints: 580, spreadPoints: 232 };

export const snapshots: Snapshot[] = [
  { you, opp: { points: 647, steps: 9520, spread: 54, stepPoints: 444, spreadPoints: 203 } },
  { you, opp: { points: 668, steps: 9820, spread: 56, stepPoints: 458, spreadPoints: 210 } },
  { you, opp: oppAhead },
  { you: youAhead, opp: oppAhead },
];

/** The most Match Points a player can have. */
export const maxPoints = pointsMax.steps + pointsMax.spread;

/** What each "Simulate jump" button adds. */
export const jumpPoints = { You: 240, Opponent: 120 };

/** A snapshot with simulated jumps added, to the total and its Step Points, up to the cap. */
export const withBonus = ({ you, opp }: Snapshot, bonus: { You: number; Opponent: number }): Snapshot => {
  const add = (n: Numbers, more: number) => {
    const points = Math.min(maxPoints, n.points + more);
    return { ...n, points, stepPoints: n.stepPoints + points - n.points };
  };
  return { you: add(you, bonus.You), opp: add(opp, bonus.Opponent) };
};

export const leaderOf = ({ you, opp }: Snapshot) => (you.points >= opp.points ? 'You' : 'Opponent') as 'You' | 'Opponent';

export type OppShoe = 'unused' | 'live' | 'ended';

export type MyShoe = 'ready' | 'live' | 'used';

const myFirstUsed: Tile = { title: 'Shoe 1', body: 'Used 2:00 – 2:30 PM · +2,980 steps', owner: 'You', used: true };

/** Your two Shoes once Shoe 1 is used. */
export const mySecondShoe: Record<'ready' | 'live', Tile[]> = {
  ready: [myFirstUsed, { title: 'Shoe 2', body: 'Doubles every step you take for 30 minutes.', owner: 'You', action: 'Activate' }],
  live: [myFirstUsed, { title: 'Shoe 2', body: 'LIVE · 18m left', owner: 'You', live: true }],
};

/** Saksham's two Shoes, and what Torty says about them. */
export const oppShoes: Record<OppShoe, { tiles: Tile[]; tip: string }> = {
  unused: {
    tiles: [
      { title: 'Shoe 1', body: 'Not activated yet', owner: 'Opponent' },
      { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', owner: 'Locked' },
    ],
    tip: 'Spread scores are close. Walk 450 steps this hour to pull ahead of Saksham.',
  },
  live: {
    tiles: [
      { title: 'Shoe 1', body: 'LIVE · on till 7:30 PM', owner: 'Opponent', live: true },
      { title: 'Shoe 2', body: 'Unlocks once Shoe 1 has been used.', owner: 'Locked' },
    ],
    tip: 'Saksham’s 2× Shoe is on till 7:30 PM. Their steps count double for now.',
  },
  ended: {
    tiles: [
      { title: 'Shoe 1', body: 'Used 6:30 – 7:00 PM · +3,421 steps', owner: 'Opponent', used: true },
      { title: 'Shoe 2', body: 'Not activated yet', owner: 'Opponent' },
    ],
    tip: 'Saksham just used a 2× Shoe (+3,421 steps). Only that slot counted double.',
  },
};
