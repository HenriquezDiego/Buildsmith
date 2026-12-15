import type { WeaponSkillPriority } from "./schema.js";
import { WEAPON_METAS } from "./weapons/index.js";

/**
 * Baseline skill priorities per enabled weapon (ADR 0009).
 * Community-guide consensus for TU4 — NO VERIFICADO vs game files.
 * Weights decrease with rank for the skill-beam optimizer (ADR 0006).
 *
 * The data lives in `meta/weapons/<weapon>.ts`; this module only serves it.
 */
export const WEAPON_SKILL_PRIORITIES: WeaponSkillPriority[] =
  WEAPON_METAS.map((m) => m.priority);

export function weaponSkillPriorityFor(
  weaponKind: WeaponSkillPriority["weaponKind"],
): WeaponSkillPriority | undefined {
  return WEAPON_SKILL_PRIORITIES.find((p) => p.weaponKind === weaponKind);
}

/** Convert ordered priorities into optimizer skill targets. */
export function targetsFromWeaponPriority(
  profile: WeaponSkillPriority,
): Array<{ skillName: string; weight: number; usefulLevel?: number }> {
  return [...profile.priorities]
    .sort((a, b) => a.rank - b.rank)
    .map((p) => {
      const row: { skillName: string; weight: number; usefulLevel?: number } = {
        skillName: p.skillName,
        weight: p.weight,
      };
      if (p.usefulLevel !== undefined) row.usefulLevel = p.usefulLevel;
      return row;
    });
}
