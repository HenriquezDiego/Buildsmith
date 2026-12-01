import type { WeaponPlugin } from "./types.js";

/** First-class weapon — Wilds Dual Blades Guide (Pilgrim2092 / KreaTV1 / OreoPancakes) TU4 Gogma. */
export const dualBladesPlugin: WeaponPlugin = {
  id: "dual-blades",
  kind: "dual-blades",
  label: "Dual Blades",
  damageType: "slash",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus picks Attack / Affinity / Element on Eternal Cusp — Element Focus is meta. Priorities from Wilds Dual Blades Guide §2.1 / FAQ skill priority.",
};
