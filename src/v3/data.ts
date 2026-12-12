// v3 match numbers. Each refresh tap moves to the next snapshot; the third one
// changes the lead, and further taps swap it back and forth.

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

export const nextSnapshot = (i: number) => (i < snapshots.length - 1 ? i + 1 : snapshots.length - 2);

export const leaderOf = ({ you, opp }: Snapshot) => (you.points >= opp.points ? 'You' : 'Opponent') as 'You' | 'Opponent';

export const tortyTip = 'Spread scores are close. Walk 450 steps this hour to pull ahead of Saksham.';
