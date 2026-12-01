import type { WeaponPlugin } from "./types.js";

/** First-class weapon — Wilds Longsword Guide (timmy / Mikalya) TU4 Gogma. */
export const longSwordPlugin: WeaponPlugin = {
  id: "long-sword",
  kind: "long-sword",
  label: "Long Sword",
  damageType: "slash",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus picks Attack / Affinity / Element stat row (Headsman's Hamus). Priorities from Wilds Longsword Guide §2.1.",
};
