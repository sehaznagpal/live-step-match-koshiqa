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

const you: Numbers = { points: 794, steps: 11400, spread: 70, stepPoints: 599, spreadPoints: 195 };
const youAhead: Numbers = { points: 846, steps: 12300, spread: 76, stepPoints: 634, spreadPoints: 212 };
const oppAhead: Numbers = { points: 812, steps: 12450, spread: 74, stepPoints: 610, spreadPoints: 202 };

export const snapshots: Snapshot[] = [
  { you, opp: { points: 647, steps: 9520, spread: 54, stepPoints: 497, spreadPoints: 150 } },
  { you, opp: { points: 668, steps: 9860, spread: 56, stepPoints: 515, spreadPoints: 153 } },
  { you, opp: oppAhead },
  { you: youAhead, opp: oppAhead },
];

export const nextSnapshot = (i: number) => (i < snapshots.length - 1 ? i + 1 : snapshots.length - 2);

export const leaderOf = ({ you, opp }: Snapshot) => (you.points >= opp.points ? 'You' : 'Opponent') as 'You' | 'Opponent';

export const tortyTip = 'Spread scores are close. Walk 450 steps this hour to pull ahead of Saksham.';
