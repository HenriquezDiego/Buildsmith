import { maxSkillLevel, type EquipmentCatalog } from "../catalog/types.js";
import type {
  CharmDecorationSlot,
  DecorationSlots,
  SkillGrant,
} from "../domain/types.js";
import type { SkillTarget } from "./types.js";

/** Assumed talisman armor slots — NO VERIFICADO vs game files. */
export const IDEAL_CHARM_SLOTS: DecorationSlots = [2, 1];

function asArmorCharmSlots(
  slots: readonly number[],
): CharmDecorationSlot[] {
  return slots
    .filter((size) => size > 0)
    .map((size) => ({ size, kind: "armor" as const }));
}

/**
 * Synthesize an ideal RNG talisman from the top weighted targets.
 * Two armor/weapon skills at high level + assumed armor gem slots.
 */
export function idealCharmFromTargets(
  catalog: EquipmentCatalog,
  targets: readonly SkillTarget[],
  options?: { skillCount?: number; slots?: DecorationSlots },
): { skills: SkillGrant[]; slots: CharmDecorationSlot[] } {
  const skillCount = options?.skillCount ?? 2;
  const rawSlots = options?.slots ?? IDEAL_CHARM_SLOTS;

  const ranked = [...targets]
    .filter((t) => {
      const def = catalog.skills.get(t.skillId);
      if (!def) return false;
      // Set/group are not talisman rolls.
      if (def.kind === "set" || def.kind === "group") return false;
      return true;
    })
    .sort((a, b) => b.weight - a.weight);

  const skills: SkillGrant[] = [];
  for (const t of ranked) {
    if (skills.length >= skillCount) break;
    if (skills.some((g) => g.skillId === t.skillId)) continue;
    const def = catalog.skills.get(t.skillId)!;
    const cap = maxSkillLevel(def);
    // Honor soft-caps (Burst 1, Con 3); otherwise near-cap without hogging 5s.
    const soft = t.usefulLevel ?? (cap <= 3 ? cap : Math.min(cap, 3));
    const level = Math.max(1, Math.min(cap, soft));
    skills.push({ skillId: t.skillId, level });
  }

  return { skills, slots: asArmorCharmSlots(rawSlots) };
}
