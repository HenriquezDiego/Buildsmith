import type { WeaponPlugin } from "./types.js";

export const bowPlugin: WeaponPlugin = {
  id: "bow",
  kind: "bow",
  label: "Bow",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus selects coating (close-range / power / pierce) from mhdb. Skill targets from weapon priorities + Focus overlay.",
};
