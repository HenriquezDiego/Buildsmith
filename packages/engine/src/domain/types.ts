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

/**
 * Charm/talisman decoration hole with weapon vs armor jewel kind.
 * R5–R7 appraised charms are armor-only; R8 always has a 1-slot weapon hole first.
 */
export type CharmDecorationSlot = {
  size: number;
  kind: "weapon" | "armor";
};

export type SkillGrant = {
  skillId: number;
  level: number;
};

/**
 * Gogma Artian upgrade Focus (Tarred Device).
 * Inferred from mhdb affinity on the three Gogma rows of each name:
 * attack −10 / affinity +15 / element 0 (matches wiki Focus tables).
 */
export type GogmaFocus = "attack" | "affinity" | "element";

/** Gogma/Artian reinforcement bonus (5 slots when fully reinforced). */
export type ArtianReinforcement = {
  kind: "attack" | "affinity" | "element" | "sharpness-ammo";
  tier: "II" | "III" | "EX";
};

/** mhdb bowgun ammo row (subset used for focus/UI). */
export type BowgunAmmoRow = {
  kind: string;
  level: number;
  capacity: number;
  rapid?: boolean;
};

/**
 * User-fixed RNG pieces (charm, Gogma skills, Artian reinforcements).
 * See product rules / ADR 0002 / ADR 0010.
 */
export type RandomPins = {
  charm?: {
    skills: readonly SkillGrant[];
    slots: readonly CharmDecorationSlot[];
  };
  /**
   * Pinned Gogma rolls. Either half may be omitted (`none` in UI) so a bad
   * set or group does not force armor around a useless skill.
   */
  gogma?: {
    setSkillId?: number;
    groupSkillId?: number;
  };
  /** Fully reinforced Artian/Gogma weapon bonuses (ideal or pinned). */
  reinforcements?: readonly ArtianReinforcement[];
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
  /** Decorations on an RNG / ideal talisman (`pins.charm.slots`). */
  charmDecorationIds?: readonly number[];
  /**
   * Decoration ids placed in reserved comfort holes (reachable mode).
   * UI highlights these as swappable utility/survival jewels.
   */
  comfortDecorationIds?: readonly number[];
  pins?: RandomPins;
};
