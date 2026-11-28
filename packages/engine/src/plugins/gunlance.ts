import type { WeaponPlugin } from "./types.js";

/** First-class weapon — Priam MHWilds Gunlance Meta (TU4 / Auguring Omen). */
export const gunlancePlugin: WeaponPlugin = {
  id: "gunlance",
  kind: "gunlance",
  label: "Gunlance",
  damageType: "slash",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus selects shelling (Normal / Long / Wide) from mhdb. Skill targets from Priam GL Meta + Focus shell summary.",
};
