import type { WeaponPlugin } from "./types.js";

export const lightBowgunPlugin: WeaponPlugin = {
  id: "light-bowgun",
  kind: "light-bowgun",
  label: "Light Bowgun",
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
  notes: "Ammo types / rapid fire from mhdb; not simulated in v1 score.",
};
