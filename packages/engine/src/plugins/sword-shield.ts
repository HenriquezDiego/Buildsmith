import type { WeaponPlugin } from "./types.js";

/** First-class weapon — Wilds SnS Guide (BK / MOPOP / HungryDave / PokerDew) TU4 Gogma. */
export const swordShieldPlugin: WeaponPlugin = {
  id: "sword-shield",
  kind: "sword-shield",
  label: "Sword & Shield",
  damageType: "slash",
  /** Scoring priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009). */
  preferredSkillNames: [],
  notes:
    "Gogma Focus on Kyrie Verd — Element Focus preferred (Attack Focus nearly equal). Priorities from Wilds SnS Guide §2.1.",
};
