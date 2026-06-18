import { describe, it, expect } from "vitest";
import {
  calculateScoreMatrix,
  calculateMatchProbabilities,
  calculateExpectedGoals,
} from "../poisson";

describe("Poisson Model", () => {
  describe("calculateScoreMatrix", () => {
    it("should return a matrix with correct dimensions", () => {
      const matrix = calculateScoreMatrix(1.5, 1.2, 5);
      expect(matrix.length).toBe(6);
      expect(matrix[0].length).toBe(6);
    });

    it("should have probabilities that sum to approximately 1", () => {
      const matrix = calculateScoreMatrix(1.5, 1.2, 10);
      let sum = 0;
      for (const row of matrix) {
        for (const prob of row) {
          sum += prob;
        }
      }
      expect(sum).toBeCloseTo(1, 2);
    });

    it("should return higher probability for lower scores", () => {
      const matrix = calculateScoreMatrix(1.0, 1.0, 5);
      expect(matrix[0][0]).toBeGreaterThan(matrix[5][5]);
    });
  });

  describe("calculateMatchProbabilities", () => {
    it("should return probabilities that sum to approximately 1", () => {
      const probs = calculateMatchProbabilities(1.5, 1.2);
      const total = probs.homeWin + probs.draw + probs.awayWin;
      expect(total).toBeCloseTo(1, 2);
    });

    it("should return valid over/under probabilities", () => {
      const probs = calculateMatchProbabilities(1.5, 1.2);
      expect(probs.over1_5).toBeGreaterThan(probs.over2_5);
      expect(probs.over2_5).toBeGreaterThan(probs.over3_5);
      expect(probs.over1_5).toBeLessThanOrEqual(1);
      expect(probs.over3_5).toBeGreaterThanOrEqual(0);
    });

    it("should return valid BTTS probability", () => {
      const probs = calculateMatchProbabilities(1.5, 1.2);
      expect(probs.btts).toBeGreaterThanOrEqual(0);
      expect(probs.btts).toBeLessThanOrEqual(1);
    });

    it("should return top 5 exact scores", () => {
      const probs = calculateMatchProbabilities(1.5, 1.2);
      expect(probs.exactScores.length).toBe(5);
      expect(probs.exactScores[0].probability).toBeGreaterThanOrEqual(
        probs.exactScores[1].probability
      );
    });

    it("should handle zero lambda (no goals expected)", () => {
      const probs = calculateMatchProbabilities(0, 0);
      expect(probs.homeWin).toBeCloseTo(0, 2);
      expect(probs.draw).toBeCloseTo(1, 2);
      expect(probs.awayWin).toBeCloseTo(0, 2);
      expect(probs.btts).toBeCloseTo(0, 2);
    });

    it("should handle high lambda (many goals expected)", () => {
      const probs = calculateMatchProbabilities(3.0, 2.5);
      expect(probs.over2_5).toBeGreaterThan(0.5);
      expect(probs.btts).toBeGreaterThan(0.5);
    });
  });

  describe("calculateExpectedGoals", () => {
    it("should return positive lambdas", () => {
      const { homeLambda, awayLambda } = calculateExpectedGoals(1.2, 1.0, 1.0, 1.2);
      expect(homeLambda).toBeGreaterThan(0);
      expect(awayLambda).toBeGreaterThan(0);
    });

    it("should give home advantage", () => {
      const { homeLambda, awayLambda } = calculateExpectedGoals(1.0, 1.0, 1.0, 1.0);
      expect(homeLambda).toBeGreaterThan(awayLambda);
    });

    it("should increase with higher attack strength", () => {
      const low = calculateExpectedGoals(0.8, 1.0, 1.0, 1.0);
      const high = calculateExpectedGoals(1.5, 1.0, 1.0, 1.0);
      expect(high.homeLambda).toBeGreaterThan(low.homeLambda);
    });
  });
});
