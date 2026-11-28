import type {
  ArmorSlot,
  BowgunAmmoRow,
  DecorationSlots,
  GogmaFocus,
  SkillGrant,
  SkillKind,
  WeaponKind,
} from "../domain/types.js";

export type SkillRankDef = {
  level: number;
  /** For set/group skills: pieces required to unlock this rank. */
  setPiecesRequired?: number | null;
};

/** mhdb SkillIcon.kind — used to pick UI skill glyphs (no Capcom assets). */
export type SkillIconKind =
  | "affinity"
  | "attack"
  | "defense"
  | "element"
  | "gathering"
  | "group"
  | "handicraft"
  | "health"
  | "item"
  | "offense"
  | "ranged"
  | "set"
  | "stamina"
  | "utility";

export type SkillDef = {
  id: number;
  name: string;
  kind: SkillKind;
  ranks: readonly SkillRankDef[];
  /** Present when mapped from mhdb; UI falls back by skill kind. */
  iconKind?: SkillIconKind;
};

export type WeaponDef = {
  id: number;
  name: string;
  kind: WeaponKind;
  slots: DecorationSlots;
  skills: readonly SkillGrant[];
  /** mhdb `series == null` → Artian / Gogma line. */
  isArtian: boolean;
  /**
   * Gogma Artian final form (higher reinforcement caps than base Artian R8).
   * Detected when the same series-null name appears multiple times (element focus variants).
   */
  isGogma?: boolean;
  /** Gogma Focus inferred from mhdb affinity (−10 / +15 / 0). */
  gogmaFocus?: GogmaFocus;
  /** Bow coatings from mhdb (Focus replaces Artian coating rules). */
  coatings?: readonly string[];
  /** LBG/HBG ammo table from mhdb (rapid/capacity differ by Focus). */
  ammo?: readonly BowgunAmmoRow[];
  /** Gunlance shelling type from mhdb (`normal` / `long` / `wide`). */
  shell?: string;
  /** Gunlance shelling level from mhdb. */
  shellLevel?: number;
  seriesId?: number | null;
  /** mhdb rarity — used to prefer final-form Artian/Gogma (rarity ≥ 8). */
  rarity?: number;
};

export type ArmorDef = {
  id: number;
  name: string;
  kind: ArmorSlot;
  slots: DecorationSlots;
  skills: readonly SkillGrant[];
  armorSetId?: number | null;
  rarity?: number;
  /**
   * Post-transcendence slots when a curated row exists.
   * Absent/undefined ⇒ transcendence data not applied.
   */
  transcendenceSlots?: DecorationSlots | null;
};

export type DecorationDef = {
  id: number;
  name: string;
  /** Minimum equipment slot size required. */
  slot: number;
  kind: "weapon" | "armor";
  skills: readonly SkillGrant[];
};

export type CharmDef = {
  id: number;
  name: string;
  random: boolean;
  /** Fixed charms: skills/slots from the selected rank (highest for now). */
  skills: readonly SkillGrant[];
  slots: DecorationSlots;
};

/** Lean catalog the engine validates against (mapped from mhdb snapshots). */
export type EquipmentCatalog = {
  skills: ReadonlyMap<number, SkillDef>;
  weapons: ReadonlyMap<number, WeaponDef>;
  armor: ReadonlyMap<number, ArmorDef>;
  decorations: ReadonlyMap<number, DecorationDef>;
  charms: ReadonlyMap<number, CharmDef>;
};

export function maxSkillLevel(skill: SkillDef): number {
  let max = 0;
  for (const rank of skill.ranks) {
    if (rank.level > max) max = rank.level;
  }
  return max;
}
