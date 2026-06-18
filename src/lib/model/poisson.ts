export interface PoissonResult {
  homeGoals: number;
  awayGoals: number;
  probability: number;
}

export interface MatchProbabilities {
  homeWin: number;
  draw: number;
  awayWin: number;
  over1_5: number;
  over2_5: number;
  over3_5: number;
  btts: number;
  exactScores: PoissonResult[];
  homeCleanSheet: number;
  awayCleanSheet: number;
}

function poissonPMF(k: number, lambda: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

export function calculateScoreMatrix(
  homeLambda: number,
  awayLambda: number,
  maxGoals: number = 8
): number[][] {
  const matrix: number[][] = [];
  for (let h = 0; h <= maxGoals; h++) {
    matrix[h] = [];
    for (let a = 0; a <= maxGoals; a++) {
      matrix[h][a] = poissonPMF(h, homeLambda) * poissonPMF(a, awayLambda);
    }
  }
  return matrix;
}

export function calculateMatchProbabilities(
  homeLambda: number,
  awayLambda: number
): MatchProbabilities {
  const matrix = calculateScoreMatrix(homeLambda, awayLambda);

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over1_5 = 0;
  let over2_5 = 0;
  let over3_5 = 0;
  let btts = 0;
  let homeCleanSheet = 0;
  let awayCleanSheet = 0;

  const scores: PoissonResult[] = [];

  for (let h = 0; h < matrix.length; h++) {
    for (let a = 0; a < matrix[h].length; a++) {
      const prob = matrix[h][a];
      const totalGoals = h + a;

      if (h > a) homeWin += prob;
      else if (h === a) draw += prob;
      else awayWin += prob;

      if (totalGoals > 1.5) over1_5 += prob;
      if (totalGoals > 2.5) over2_5 += prob;
      if (totalGoals > 3.5) over3_5 += prob;

      if (h > 0 && a > 0) btts += prob;

      if (a === 0) homeCleanSheet += prob;
      if (h === 0) awayCleanSheet += prob;

      scores.push({ homeGoals: h, awayGoals: a, probability: prob });
    }
  }

  scores.sort((a, b) => b.probability - a.probability);

  return {
    homeWin,
    draw,
    awayWin,
    over1_5,
    over2_5,
    over3_5,
    btts,
    exactScores: scores.slice(0, 5),
    homeCleanSheet,
    awayCleanSheet,
  };
}

export function calculateExpectedGoals(
  homeAttack: number,
  homeDefense: number,
  awayAttack: number,
  awayDefense: number,
  homeAdvantage: number = 1.0
): { homeLambda: number; awayLambda: number } {
  // WC average ~2.6 goals/game; tuned so avg match produces ~2.5 total
  const avgAttack = 1.35;

  const homeLambda = homeAttack * awayDefense * avgAttack * homeAdvantage;
  const awayLambda = awayAttack * homeDefense * avgAttack;

  return { homeLambda, awayLambda };
}
