import { describe, it, expect } from "vitest";
import { calculateCornerProbabilities } from "../corners";

describe("Corners Model", () => {
  it("should project around the league average for a typical match", () => {
    const probs = calculateCornerProbabilities(1.6, 1.0);
    expect(probs.expectedCorners).toBeCloseTo(9.6, 1);
  });

  it("should return valid probabilities for over thresholds", () => {
    const probs = calculateCornerProbabilities(1.6, 1.0);
    expect(probs.over8_5).toBeGreaterThan(probs.over9_5);
    expect(probs.over9_5).toBeGreaterThan(probs.over10_5);
    expect(probs.over10_5).toBeGreaterThan(probs.over11_5);
    expect(probs.over8_5).toBeLessThanOrEqual(1);
    expect(probs.over11_5).toBeGreaterThanOrEqual(0);
  });

  it("should project more corners for more attacking matchups", () => {
    const open = calculateCornerProbabilities(2.2, 1.8);
    const closed = calculateCornerProbabilities(0.8, 0.6);

    expect(open.expectedCorners).toBeGreaterThan(closed.expectedCorners);
    expect(open.over9_5).toBeGreaterThan(closed.over9_5);
  });

  it("should scale with match intensity", () => {
    const lowIntensity = calculateCornerProbabilities(1.6, 1.0, 0.75);
    const highIntensity = calculateCornerProbabilities(1.6, 1.0, 1.25);

    expect(highIntensity.expectedCorners).toBeGreaterThan(lowIntensity.expectedCorners);
  });
});
