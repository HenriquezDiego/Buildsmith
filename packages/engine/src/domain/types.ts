export type WeaponKind =
  | "bow"
  | "light-bowgun"
  | "great-sword"
  | "long-sword"
  | "sword-shield"
  | "dual-blades"
  | "hammer"
  | "hunting-horn"
  | "lance"
  | "gunlance"
  | "switch-axe"
  | "charge-blade"
  | "insect-glaive"
  | "heavy-bowgun";

export type ArmorSlot = "head" | "chest" | "arms" | "waist" | "legs";

export const ARMOR_SLOTS: readonly ArmorSlot[] = [
  "head",
  "chest",
  "arms",
  "waist",
  "legs",
] as const;

export type SkillKind = "armor" | "weapon" | "set" | "group";

export type BuildObjectiveKind =
  | "element-or-status"
  | "monster-parts"
  | "survival"
  | "speedrun";

/** Slot levels accepted by a piece (decoration max level per slot). */
export type DecorationSlots = readonly number[];

export type SkillGrant = {
  skillId: number;
  level: number;
};

/**
 * User-fixed RNG pieces (v1: random charm + Gogma Artian skills).
 * See product rules / ADR 0002.
 */
export type RandomPins = {
  charm?: {
    skills: readonly SkillGrant[];
    slots: DecorationSlots;
  };
  gogma?: {
    setSkillId: number;
    groupSkillId: number;
  };
};

export type BuildLoadout = {
  weaponId: number;
  /** At most one piece id per armor slot. */
  armor: Partial<Record<ArmorSlot, number>>;
  /**
   * Craftable charm id, or omit when using `pins.charm` for an RNG talisman.
   */
  charmId?: number;
  /** Decoration ids placed on the weapon (order irrelevant for validation). */
  weaponDecorationIds: readonly number[];
  /** Decoration ids per armor piece slot. */
  armorDecorationIds: Partial<Record<ArmorSlot, readonly number[]>>;
  pins?: RandomPins;
};
