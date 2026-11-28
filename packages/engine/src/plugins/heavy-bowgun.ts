import type { WeaponPlugin } from "./types.js";

/** First-class weapon — MHGH HBG Guide Meta Builds + Ignition special ammo. */
export const heavyBowgunPlugin: WeaponPlugin = {
  id: "heavy-bowgun",
  kind: "heavy-bowgun",
  label: "Heavy Bowgun",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus = ammo capacity/table; Special ammo = Wyvernblast / Heart / Piercer / none. Priorities from MHGH HBG Guide §3 Meta Builds.",
};
