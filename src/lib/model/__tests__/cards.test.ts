import { describe, it, expect } from "vitest";
import { calculateCardProbabilities } from "../cards";

describe("Cards Model", () => {
  it("should default to league-average expectations at intensity 1.0", () => {
    const probs = calculateCardProbabilities();
    expect(probs.expectedYellow).toBeCloseTo(3.5, 5);
    expect(probs.expectedRed).toBeCloseTo(0.2, 5);
  });

  it("should return valid probabilities for over thresholds", () => {
    const probs = calculateCardProbabilities(1.0);
    expect(probs.over3_5).toBeGreaterThan(probs.over4_5);
    expect(probs.over4_5).toBeGreaterThan(probs.over5_5);
    expect(probs.over3_5).toBeLessThanOrEqual(1);
    expect(probs.over5_5).toBeGreaterThanOrEqual(0);
  });

  it("should return a valid red card probability", () => {
    const probs = calculateCardProbabilities(1.0);
    expect(probs.redCard).toBeGreaterThan(0);
    expect(probs.redCard).toBeLessThan(1);
  });

  it("should scale expectations with match intensity", () => {
    const lowIntensity = calculateCardProbabilities(0.75);
    const highIntensity = calculateCardProbabilities(1.25);

    expect(highIntensity.expectedYellow).toBeGreaterThan(lowIntensity.expectedYellow);
    expect(highIntensity.expectedRed).toBeGreaterThan(lowIntensity.expectedRed);
    expect(highIntensity.over3_5).toBeGreaterThan(lowIntensity.over3_5);
    expect(highIntensity.redCard).toBeGreaterThan(lowIntensity.redCard);
  });
});
