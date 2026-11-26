import type { WeaponPlugin } from "./types.js";

export const bowPlugin: WeaponPlugin = {
  id: "bow",
  kind: "bow",
  label: "Bow",
  damageType: "pierce",
  preferredSkillNames: [
    "Bow Charge Plus",
    "Spread/Power Shots",
    "Ballistics",
    "Critical Element",
  ],
  notes: "Coatings and charge shots; skill ranking only until MVs exist.",
};
