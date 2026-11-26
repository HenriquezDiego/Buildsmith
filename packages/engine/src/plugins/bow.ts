import type { WeaponPlugin } from "./types.js";

export const bowPlugin: WeaponPlugin = {
  id: "bow",
  kind: "bow",
  label: "Bow",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Coatings/charges deferred. Skill targets come from data-layer weapon priorities.",
};
