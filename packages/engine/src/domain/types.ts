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

export type BuildObjectiveKind =
  | "element-or-status"
  | "monster-parts"
  | "survival"
  | "speedrun";

/** Slot levels accepted by a piece (decoration max level per slot). */
export type DecorationSlots = readonly number[];
