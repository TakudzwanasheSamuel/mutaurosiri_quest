/** What happened to each question in the current round, and the stars it earns. */

export type RoundOutcome = 'correct' | 'missed' | 'skipped';

export interface RoundEntry {
  itemId: number;
  outcome: RoundOutcome;
}

export function starsForRound(round: RoundEntry[], total: number): 0 | 1 | 2 | 3 {
  const correct = round.filter(r => r.outcome === 'correct').length;
  if (!total || !correct) return 0;
  const share = correct / total;
  return share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
}
