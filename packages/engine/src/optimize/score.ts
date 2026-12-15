import type { AggregatedSkill } from "../skills/aggregate.js";
import type { SkillTarget } from "./types.js";

/** Residual weight for levels past usefulLevel (keeps sort stable, not greedy). */
const EXCESS_WEIGHT_FACTOR = 0.05;

/**
 * Penalty per missing level below a target's `minLevel`, as a multiple of its
 * weight. Large enough that no other trade-off outweighs reaching the floor.
 */
export const FLOOR_SHORTFALL_FACTOR = 8;

/**
 * Score one skill's effective levels against a target (soft-cap aware).
 */
export function scoreSkillLevels(
  level: number,
  weight: number,
  usefulLevel?: number,
): number {
  if (level <= 0 || weight <= 0) return 0;
  if (usefulLevel === undefined || usefulLevel <= 0) {
    return level * weight;
  }
  const valued = Math.min(level, usefulLevel);
  const excess = Math.max(0, level - usefulLevel);
  return valued * weight + excess * weight * EXCESS_WEIGHT_FACTOR;
}

/**
 * Marginal score for adding `added` levels starting from `current`.
 */
export function marginalSkillScore(
  current: number,
  added: number,
  weight: number,
  usefulLevel?: number,
): number {
  if (added <= 0 || weight <= 0) return 0;
  const before = scoreSkillLevels(current, weight, usefulLevel);
  const after = scoreSkillLevels(current + added, weight, usefulLevel);
  return after - before;
}

export function scoreSkills(
  skills: readonly AggregatedSkill[],
  targets: readonly SkillTarget[],
): number {
  let total = 0;
  for (const t of targets) {
    const row = skills.find((s) => s.skillId === t.skillId);
    const level = row?.level ?? 0;
    total += scoreSkillLevels(level, t.weight, t.usefulLevel);
    if (t.minLevel !== undefined && level < t.minLevel) {
      total -= (t.minLevel - level) * t.weight * FLOOR_SHORTFALL_FACTOR;
    }
  }
  return total;
}
