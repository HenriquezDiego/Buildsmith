import { describe, expect, it } from "vitest";
import { marginalSkillScore, scoreSkillLevels, scoreSkills } from "./score.js";

describe("soft-cap skill scoring", () => {
  it("scores full weight only up to usefulLevel", () => {
    expect(scoreSkillLevels(3, 2.4, 3)).toBeCloseTo(7.2);
    // Con 5 vs Con 3: tiny residual past soft-cap
    const atCap = scoreSkillLevels(3, 2.4, 3);
    const over = scoreSkillLevels(5, 2.4, 3);
    expect(over - atCap).toBeLessThan(0.5);
  });

  it("Burst Lv1 beats chasing Burst Lv5 under soft-cap", () => {
    const burst1 = scoreSkillLevels(1, 2.8, 1);
    const burst5 = scoreSkillLevels(5, 2.8, 1);
    expect(burst5 - burst1).toBeLessThan(1);
    // One point of WEX (no soft-cap) outvalues overcapping Burst
    const wex1 = scoreSkillLevels(1, 3.3);
    expect(wex1).toBeGreaterThan(burst5 - burst1);
  });

  it("marginal value past usefulLevel is near zero", () => {
    expect(marginalSkillScore(1, 1, 2.8, 1)).toBeLessThan(0.2);
    expect(marginalSkillScore(0, 1, 2.8, 1)).toBeCloseTo(2.8);
  });

  it("scoreSkills aggregates soft-capped targets", () => {
    const total = scoreSkills(
      [
        { skillId: 1, level: 5, kind: "armor" },
        { skillId: 2, level: 1, kind: "armor" },
      ],
      [
        { skillId: 1, weight: 2.4, usefulLevel: 3 },
        { skillId: 2, weight: 2.8, usefulLevel: 1 },
      ],
    );
    expect(total).toBeCloseTo(
      scoreSkillLevels(5, 2.4, 3) + scoreSkillLevels(1, 2.8, 1),
    );
  });
});
