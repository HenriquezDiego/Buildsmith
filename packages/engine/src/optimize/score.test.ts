import { describe, expect, it } from "vitest";
import { marginalSkillScore, scoreSkillLevels, scoreSkills } from "./score.js";

describe("minLevel floor", () => {
  const target = { skillId: 1, weight: 3.2, usefulLevel: 3, minLevel: 3 };
  const at = (level: number) =>
    scoreSkills([{ skillId: 1, level, kind: "weapon" }], [target]);

  it("penalizes builds below the floor far more than any extra skill is worth", () => {
    expect(at(3)).toBeGreaterThan(at(2) + 20);
    expect(at(2)).toBeGreaterThan(at(1));
  });

  it("does not change the score once the floor is met", () => {
    const noFloor = scoreSkills(
      [{ skillId: 1, level: 3, kind: "weapon" }],
      [{ skillId: 1, weight: 3.2, usefulLevel: 3 }],
    );
    expect(at(3)).toBeCloseTo(noFloor);
  });
});

describe("minLevel floor on a low-ranked skill", () => {
  it("still outweighs a top-ranked skill when the user requires it", () => {
    const skills = (level: number) => [
      { skillId: 1, level, kind: "weapon" as const },
      { skillId: 2, level: 5, kind: "armor" as const },
    ];
    const targets = [
      { skillId: 1, weight: 0.2, usefulLevel: 3, minLevel: 3 },
      { skillId: 2, weight: 3.4 },
    ];
    // Giving up the required level 3 for another point of the top skill loses.
    const requiredMet = scoreSkills(skills(3), targets);
    const requiredMissed = scoreSkills(
      [
        { skillId: 1, level: 2, kind: "weapon" as const },
        { skillId: 2, level: 6, kind: "armor" as const },
      ],
      targets,
    );
    expect(requiredMet).toBeGreaterThan(requiredMissed);
  });
});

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
