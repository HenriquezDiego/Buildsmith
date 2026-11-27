import type { WeaponPlugin } from "./types.js";

export const lightBowgunPlugin: WeaponPlugin = {
  id: "light-bowgun",
  kind: "light-bowgun",
  label: "Light Bowgun",
  damageType: "pierce",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus selects LBG rapid/ammo table from mhdb. Skill targets from priorities + Focus ammo overlay.",
};
