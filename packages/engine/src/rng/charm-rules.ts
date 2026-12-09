import { maxSkillLevel, type EquipmentCatalog } from "../catalog/types.js";

/**
 * Appraised / RNG talisman innate-skill rules (MH Wilds community + datamine).
 * Sources: Mobalytics Appraised Talismans, Game8 rolls guide, MHHQ/Dtlnor groups.
 * Tag: NO VERIFICADO vs mhdb game files.
 *
 * - Skill 1 is always a weapon skill.
 * - Skills 2–3 may be weapon or armor.
 * - Innate level tracks the cheapest equivalent decoration size:
 *   ③ → Lv1, ② → Lv2, ① → Lv3 (weapon) / up to Lv4 (armor, e.g. Constitution).
 */

/** Absolute soft ceilings used by the pin UI (deco rules are usually tighter). */
export const CHARM_SKILL1_LEVEL_CAP = 3;
export const CHARM_OTHER_LEVEL_CAP = 4;
export const CHARM_MAX_INNATE_SKILLS = 3;

/** Smallest decoration slot size that grants this skill, or null if not rollable. */
export function cheapestDecoSlotForSkill(
  catalog: EquipmentCatalog,
  skillId: number,
): number | null {
  let best: number | null = null;
  for (const deco of catalog.decorations.values()) {
    if (!deco.skills.some((g) => g.skillId === skillId)) continue;
    if (best === null || deco.slot < best) best = deco.slot;
  }
  return best;
}

/**
 * Max innate level an appraised talisman can roll for this skill in a given
 * skill slot (0 = skill 1). Returns 0 when the skill cannot appear on charms.
 */
export function charmInnateMaxLevel(
  catalog: EquipmentCatalog,
  skillId: number,
  skillIndex: number,
): number {
  const def = catalog.skills.get(skillId);
  if (!def) return 0;
  if (def.kind === "set" || def.kind === "group") return 0;
  if (skillIndex === 0 && def.kind !== "weapon") return 0;

  const decoSlot = cheapestDecoSlotForSkill(catalog, skillId);
  if (decoSlot === null) return 0;

  let byJewel: number;
  if (decoSlot >= 3) byJewel = 1;
  else if (decoSlot === 2) byJewel = 2;
  else byJewel = def.kind === "armor" ? CHARM_OTHER_LEVEL_CAP : CHARM_SKILL1_LEVEL_CAP;

  const indexCap =
    skillIndex === 0 ? CHARM_SKILL1_LEVEL_CAP : CHARM_OTHER_LEVEL_CAP;
  const skillCap = maxSkillLevel(def);
  return Math.max(0, Math.min(skillCap, byJewel, indexCap));
}

/** Clamp a proposed innate level to a legal appraised-talisman roll. */
export function clampCharmInnateLevel(
  catalog: EquipmentCatalog,
  skillId: number,
  skillIndex: number,
  level: number,
): number {
  const max = charmInnateMaxLevel(catalog, skillId, skillIndex);
  if (max <= 0) return 0;
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(max, Math.floor(level)));
}
