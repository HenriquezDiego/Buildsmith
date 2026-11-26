import type { WeaponPlugin } from "./types.js";

/** Provisional third weapon (ADR 0007) — confirm or swap in registry. */
export const heavyBowgunPlugin: WeaponPlugin = {
  id: "heavy-bowgun",
  kind: "heavy-bowgun",
  label: "Heavy Bowgun",
  damageType: "pierce",
  preferredSkillNames: [
    "Ballistics",
    "Tetrad Shot",
    "Opening Shot",
    "Agitator",
    "Weakness Exploit",
    "Burst",
    "Special Ammo Boost",
    "Critical Element",
  ],
  notes: "Provisional third weapon plugin; ammo not simulated in v1 score.",
};
