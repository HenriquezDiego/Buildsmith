import type { WeaponPlugin } from "./types.js";

export const lightBowgunPlugin: WeaponPlugin = {
  id: "light-bowgun",
  kind: "light-bowgun",
  label: "Light Bowgun",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes: "Ammo types / rapid fire from mhdb; not simulated in v1 score.",
};
