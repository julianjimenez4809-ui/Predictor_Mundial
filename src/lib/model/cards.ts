export interface CardProbabilities {
  over3_5: number;
  over4_5: number;
  over5_5: number;
  redCard: number;
  expectedYellow: number;
  expectedRed: number;
}

export function calculateCardProbabilities(
  matchIntensity: number = 1.0
): CardProbabilities {
  const avgYellowPerMatch = 3.5;
  const avgRedPerMatch = 0.2;

  const expectedYellow = avgYellowPerMatch * matchIntensity;
  const expectedRed = avgRedPerMatch * matchIntensity;

  const over3_5 = poissonCDF(3, expectedYellow);
  const over4_5 = poissonCDF(4, expectedYellow);
  const over5_5 = poissonCDF(5, expectedYellow);
  const redCard = 1 - Math.exp(-expectedRed);

  return {
    over3_5,
    over4_5,
    over5_5,
    redCard,
    expectedYellow,
    expectedRed,
  };
}

function poissonCDF(k: number, lambda: number): number {
  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += poissonPMF(i, lambda);
  }
  return 1 - sum;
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
