import { maxSkillLevel, type EquipmentCatalog } from "../catalog/types.js";
import type {
  CharmDecorationSlot,
  DecorationSlots,
  SkillGrant,
} from "../domain/types.js";
import {
  CHARM_MAX_INNATE_SKILLS,
  charmInnateMaxLevel,
  clampCharmInnateLevel,
} from "../rng/charm-rules.js";
import type { SkillTarget } from "./types.js";

/**
 * Ideal synthetic charm defaults to **no** decoration holes.
 * Slot layouts depend on rarity (R5 ③ vs R8 ①W+①A…) and must be pinned
 * explicitly in “what I have” — inventing ②① here produced fake god-rolls.
 */
export const IDEAL_CHARM_SLOTS: DecorationSlots = [];

function asArmorCharmSlots(
  slots: readonly number[],
): CharmDecorationSlot[] {
  return slots
    .filter((size) => size > 0)
    .map((size) => ({ size, kind: "armor" as const }));
}

/**
 * Synthesize an ideal RNG talisman from weighted targets.
 *
 * Respects appraised-talisman rules (NO VERIFICADO):
 * - Skill 1 is a weapon skill only.
 * - Innate levels follow decoration-equivalent caps (never build usefulLevel alone —
 *   Peak Performance usefulLevel 5 must not become charm Lv5).
 * - Only skills that have decorations can roll.
 */
export function idealCharmFromTargets(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  options?: { skillCount?: number; slots?: DecorationSlots },
): { skills: SkillGrant[]; slots: CharmDecorationSlot[] } {
  const skillCount = Math.min(
    options?.skillCount ?? 2,
    CHARM_MAX_INNATE_SKILLS,
  );
  const rawSlots = options?.slots ?? IDEAL_CHARM_SLOTS;

  const ranked = [...targets]
    .filter((t) => {
      const def = catalog.skills.get(t.skillId);
      if (!def) return false;
      if (def.kind !== "weapon" && def.kind !== "armor") return false;
      return charmInnateMaxLevel(catalog, t.skillId, 1) > 0;
    })
    .sort((a, b) => b.weight - a.weight);

  const skills: SkillGrant[] = [];

  const pushFromTarget = (t: SkillTarget, index: number): boolean => {
    const def = catalog.skills.get(t.skillId);
    if (!def) return false;
    if (skills.some((g) => g.skillId === t.skillId)) return false;
    const rngMax = charmInnateMaxLevel(catalog, t.skillId, index);
    if (rngMax <= 0) return false;
    // usefulLevel is a *build* soft-cap (Burst 1), not a charm roll target.
    // Never let it raise the roll above RNG max (Peak usefulLevel 5 → still ≤2).
    const desired =
      t.usefulLevel !== undefined && t.usefulLevel > 0
        ? Math.min(rngMax, t.usefulLevel)
        : rngMax;
    const level = clampCharmInnateLevel(
      catalog,
      t.skillId,
      index,
      Math.min(desired, maxSkillLevel(def)),
    );
    if (level <= 0) return false;
    skills.push({ skillId: t.skillId, level });
    return true;
  };

  // Game rule: skill 1 is always a weapon skill (highest-weight weapon target).
  for (const t of ranked) {
    const def = catalog.skills.get(t.skillId);
    if (def?.kind !== "weapon") continue;
    if (pushFromTarget(t, 0)) break;
  }

  // Skills 2–3: remaining weapon/armor targets by weight.
  for (const t of ranked) {
    if (skills.length >= skillCount) break;
    const def = catalog.skills.get(t.skillId);
    if (!def || (def.kind !== "weapon" && def.kind !== "armor")) continue;
    pushFromTarget(t, skills.length);
  }

  return { skills, slots: asArmorCharmSlots(rawSlots) };
}
