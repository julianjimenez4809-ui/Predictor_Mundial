export interface CornerProbabilities {
  over8_5: number;
  over9_5: number;
  over10_5: number;
  over11_5: number;
  expectedCorners: number;
}

// Corners por unidad de gol esperado: calibrado para que un partido
// promedio (lambda combinado ~2.6) proyecte ~9.5 corners totales.
const CORNERS_PER_EXPECTED_GOAL = 3.7;

export function calculateCornerProbabilities(
  homeLambda: number,
  awayLambda: number,
  matchIntensity: number = 1.0
): CornerProbabilities {
  const expectedCorners = (homeLambda + awayLambda) * CORNERS_PER_EXPECTED_GOAL * matchIntensity;

  const over8_5 = 1 - poissonCDF(8, expectedCorners);
  const over9_5 = 1 - poissonCDF(9, expectedCorners);
  const over10_5 = 1 - poissonCDF(10, expectedCorners);
  const over11_5 = 1 - poissonCDF(11, expectedCorners);

  return {
    over8_5,
    over9_5,
    over10_5,
    over11_5,
    expectedCorners,
  };
}

function poissonCDF(k: number, lambda: number): number {
  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += poissonPMF(i, lambda);
  }
  return sum;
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
