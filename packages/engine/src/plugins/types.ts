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
  /** Skill names (mhdb EN) to boost in default targets. */
  preferredSkillNames: readonly string[];
  /** Short note shown in UI (coatings, ammo, etc.). */
  notes: string;
};

export type WeaponRegistry = {
  plugins: readonly WeaponPlugin[];
  /** Enabled kinds for the product surface. */
  enabled: readonly WeaponKind[];
  /** Third weapon slot — provisional until product confirms (ADR 0007). */
  thirdWeaponKind: WeaponKind;
};
