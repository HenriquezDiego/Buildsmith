import type { AggregatedSkill } from "../skills/aggregate.js";
import type { SkillTarget } from "./types.js";

export function scoreSkills(
  skills: readonly AggregatedSkill[],
  targets: readonly SkillTarget[],
): number {
  let total = 0;
  for (const t of targets) {
    const row = skills.find((s) => s.skillId === t.skillId);
    total += (row?.level ?? 0) * t.weight;
  }
  return total;
}
