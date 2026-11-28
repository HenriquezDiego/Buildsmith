import type { WeaponKind } from "../domain/types.js";

export type PhysicalDamageType = "slash" | "blunt" | "pierce";

/**
 * Weapon-specific behavior hooks for optimization / UI.
 * Damage formulas stay deferred (ADR 0003); plugins carry preferences only.
 */
export type WeaponPlugin = {
  kind: WeaponKind;
  id: string;
  /** i18n key hint / English label for tooling */
  label: string;
  /** Default hitzone channel for part weighting (bow/LBG/HBG → pierce). */
  damageType: PhysicalDamageType;
  /**
   * Deprecated for scoring — kept empty.
   * Skill priorities live in @buildsmith/data WeaponSkillPriority (ADR 0009).
   */
  preferredSkillNames: readonly string[];
  /** Short note shown in UI (coatings, ammo, etc.). */
  notes: string;
};

export type WeaponRegistry = {
  plugins: readonly WeaponPlugin[];
  /** Enabled kinds for the product surface. */
  enabled: readonly WeaponKind[];
  /**
   * Historical ADR 0007 “third” weapon (HBG). Additional kinds (e.g. Gunlance)
   * are listed in `enabled` without changing this field.
   */
  thirdWeaponKind: WeaponKind;
};
