/**
 * Per-weapon Customize Bowgun pools (Mods 1 / Mods 2 / Special Ammo).
 * mhdb does not expose these — curated from Game8 weapon pages (NO_VERIFICADO).
 * Only recommend mods/specials that appear in the matched weapon's pools.
 */

export type BowgunModId =
  | "normalMagazine"
  | "pierceMagazine"
  | "spreadMagazine"
  | "elementalBoost"
  | "rapidFireMagazine"
  | "specialAmmoMagazine"
  | "normalAmmoPowder"
  | "pierceAmmoPowder"
  | "spreadAmmoPowder"
  | "elementalAmmoPowder"
  | "rapidFireMod"
  | "specialAmmoMod"
  | "standardModeUpgrade"
  | "ignitionModeUpgrade"
  | "ignitionMod";

export type BowgunSpecialId =
  | "wyvernblast"
  | "adhesive"
  | "wyvernheart"
  | "wyvernpiercer"
  | "wyverncounter";

export type BowgunCustomizationPool = {
  /** Catalog weapon names that share this pool (Artian R8 + Gogma rename). */
  names: readonly string[];
  kind: "light-bowgun" | "heavy-bowgun";
  /** Equipped Mod slot 1 options */
  modSlot1: readonly BowgunModId[];
  /** Equipped Mod slot 2 options */
  modSlot2: readonly BowgunModId[];
  /**
   * Equipped Special Ammo options for this gun.
   * LBG: usually 1 fixed. HBG: usually 2 — both equipped slots pick from this list.
   */
  specialAmmo: readonly BowgunSpecialId[];
  source: string;
};

const GAME8 = "https://game8.co/games/Monster-Hunter-Wilds/archives";

/** Curated R8 / meta guns — extend as more pages are verified. */
export const BOWGUN_CUSTOMIZATION_POOLS: readonly BowgunCustomizationPool[] = [
  // --- LBG Artian / Gogma ---
  {
    names: ["Animilater", "Bethorned Agony", "Artian Blaster II", "Artian Blaster I"],
    kind: "light-bowgun",
    modSlot1: [
      "normalAmmoPowder",
      "pierceAmmoPowder",
      "spreadAmmoPowder",
      "elementalAmmoPowder",
    ],
    modSlot2: [
      "normalMagazine",
      "pierceMagazine",
      "spreadMagazine",
      "rapidFireMagazine",
      "specialAmmoMagazine",
    ],
    specialAmmo: ["adhesive"],
    source: `${GAME8}/502992`,
  },
  // --- LBG Thundacrus ---
  {
    names: ["Thundacrus Rex", "Thundacrus I"],
    kind: "light-bowgun",
    modSlot1: [
      "normalMagazine",
      "pierceMagazine",
      "spreadMagazine",
      "rapidFireMagazine",
      "specialAmmoMagazine",
    ],
    modSlot2: ["elementalBoost", "rapidFireMod", "specialAmmoMod"],
    specialAmmo: ["wyvernblast"],
    source: `${GAME8}/532742`,
  },
  // --- LBG Blazing Kaiah ---
  {
    names: ["Blazing Kaiah", "Zoh Kaiah I"],
    kind: "light-bowgun",
    modSlot1: [
      "normalMagazine",
      "pierceMagazine",
      "spreadMagazine",
      "elementalBoost",
    ],
    modSlot2: ["elementalBoost", "rapidFireMod", "specialAmmoMod"],
    specialAmmo: ["wyvernblast"],
    source: `${GAME8}/512809`,
  },
  // --- HBG Artian / Gogma ---
  {
    names: ["Greifen", "Trembling Hels", "Artian Sheller II", "Artian Sheller I"],
    kind: "heavy-bowgun",
    modSlot1: [
      "normalAmmoPowder",
      "pierceAmmoPowder",
      "spreadAmmoPowder",
      "elementalAmmoPowder",
    ],
    modSlot2: [
      "normalMagazine",
      "pierceMagazine",
      "spreadMagazine",
      "ignitionModeUpgrade",
      "ignitionMod",
    ],
    specialAmmo: ["wyvernpiercer", "wyvernblast"],
    source: `${GAME8}/503005`,
  },
  // --- HBG Insurrection (Seregios) ---
  {
    names: ["Insurrection Cannon", "Sayyad Cannon I"],
    kind: "heavy-bowgun",
    modSlot1: [
      "normalMagazine",
      "pierceMagazine",
      "spreadMagazine",
      "elementalBoost",
    ],
    modSlot2: ["elementalBoost", "standardModeUpgrade", "ignitionMod"],
    specialAmmo: ["wyvernheart", "wyverncounter"],
    source: `${GAME8}/532745`,
  },
];

const BY_NAME = new Map<string, BowgunCustomizationPool>();
for (const pool of BOWGUN_CUSTOMIZATION_POOLS) {
  for (const name of pool.names) {
    BY_NAME.set(name.toLowerCase(), pool);
  }
}

export function bowgunCustomizationPoolFor(
  weaponName: string | undefined | null,
): BowgunCustomizationPool | undefined {
  if (!weaponName) return undefined;
  return BY_NAME.get(weaponName.trim().toLowerCase());
}
