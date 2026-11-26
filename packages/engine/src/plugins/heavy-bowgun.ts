import type { WeaponPlugin } from "./types.js";

/** Provisional third weapon (ADR 0007) — confirm or swap in registry. */
export const heavyBowgunPlugin: WeaponPlugin = {
  id: "heavy-bowgun",
  kind: "heavy-bowgun",
  label: "Heavy Bowgun",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes: "Provisional third weapon plugin; ammo not simulated in v1 score.",
};
