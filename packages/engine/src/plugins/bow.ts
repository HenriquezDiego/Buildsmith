import type { WeaponPlugin } from "./types.js";

export const bowPlugin: WeaponPlugin = {
  id: "bow",
  kind: "bow",
  label: "Bow",
  damageType: "pierce",
  preferredSkillNames: [
    "Agitator",
    "Weakness Exploit",
    "Burst",
    "Maximum Might",
    "Bow Charge Plus",
    "Spread/Power Shots",
    "Ballistics",
    "Critical Element",
  ],
  notes:
    "Coatings/charges deferred. Prefers enrage/crit skills; Attack Boost is lower weight in default targets.",
};
