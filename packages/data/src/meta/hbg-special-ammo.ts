/**
 * HBG Primary Special Ammo (Ignition Mode).
 * Sources: MHGH HBG Guide §1.1.3 / §4.3 / §6 (Wyvernblast vs Heart/Piercer/Counter),
 * Mobalytics TU4 HBG, community hybrid Ele+Blast sets.
 *
 * In-game: Heart/Piercer = primary slots; Blast/Counter = secondary (mutually exclusive).
 * UI exposes one playstyle pick so overlays can retarget the DPS beam.
 *
 * Weights must beat universal cores that also use **weapon** jewels
 * (Critical Boost, Opening Shot, …) or Wyvernblast builds never gem Artillery.
 */

export type HbgSpecialAmmo =
  | "none"
  | "wyvernblast"
  | "wyvernheart"
  | "wyvernpiercer"
  | "wyverncounter";

export const HBG_SPECIAL_AMMO_OPTIONS: readonly HbgSpecialAmmo[] = [
  "none",
  "wyvernblast",
  "wyvernheart",
  "wyvernpiercer",
  "wyverncounter",
] as const;

/** Weapon skills that belong to special-ammo play — stripped when special = none. */
export const HBG_SPECIAL_AMMO_SKILL_NAMES = new Set([
  "Artillery",
  "Special Ammo Boost",
  "Focus",
]);

export type HbgSpecialAmmoOverlayRow = {
  skillName: string;
  weight: number;
  usefulLevel?: number;
};

/**
 * Overlay after Gogma Focus. `none` = standard ammo only (no ignition package).
 */
export function hbgSpecialAmmoOverlay(
  special: HbgSpecialAmmo,
): ReadonlyArray<HbgSpecialAmmoOverlayRow> {
  if (special === "none") return [];

  if (special === "wyvernblast") {
    // §1.1.3: Artillery3 → SAB2 → Attack Boost → Focus3.
    // Armor: Agitator → Burst1 → Peak → Counterstrike. Blast does not crit.
    return [
      { skillName: "Artillery", weight: 3.7, usefulLevel: 3 },
      { skillName: "Special Ammo Boost", weight: 3.55, usefulLevel: 2 },
      { skillName: "Attack Boost", weight: 3.4 },
      { skillName: "Focus", weight: 3.3, usefulLevel: 3 },
      { skillName: "Agitator", weight: 3.25 },
      { skillName: "Burst", weight: 3.15, usefulLevel: 1 },
      { skillName: "Peak Performance", weight: 3.05, usefulLevel: 5 },
      // ~40%+ uptime from getting hit justifies it over AR (MHGH §3.4).
      { skillName: "Counterstrike", weight: 2.7, usefulLevel: 3 },
      // Hybrid ele+blast drops OG/Ballistics for Artillery/SAB — demote here.
      { skillName: "Offensive Guard", weight: 1.25, usefulLevel: 3 },
      { skillName: "Ballistics", weight: 1.35, usefulLevel: 3 },
      { skillName: "Maximum Might", weight: 1.45, usefulLevel: 3 },
      { skillName: "Weakness Exploit", weight: 1.35 },
      { skillName: "Critical Boost", weight: 1.15 },
    ];
  }

  if (special === "wyvernheart") {
    // Community Heart sets (r/MHMeta, Mobalytics "Big Dakka", Nyce Gaming): SAB2 + Focus3 +
    // Crit Boost on the gun — Heart bullets crit. Artillery does not touch Heart
    // (shells / Wyvern's Fire / CB phials / Sticky only). Tetrad doesn't apply either.
    return [
      { skillName: "Special Ammo Boost", weight: 3.55, usefulLevel: 2 },
      { skillName: "Focus", weight: 3.35, usefulLevel: 3 },
      { skillName: "Agitator", weight: 3.15 },
      { skillName: "Maximum Might", weight: 2.95, usefulLevel: 3 },
      { skillName: "Critical Boost", weight: 2.9 },
      { skillName: "Ballistics", weight: 2.75, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 2.4 },
      { skillName: "Artillery", weight: 0.3, usefulLevel: 3 },
    ];
  }

  if (special === "wyvernpiercer") {
    // Long pierce ticks — Ballistics + gauge + SAB. Piercing Shots only buffs standard
    // Pierce Ammo (left to the Focus overlay); Artillery doesn't touch Piercer.
    // TU4 added Piercer to the bonus-damage move pool, so crit skills count.
    return [
      { skillName: "Ballistics", weight: 3.45, usefulLevel: 3 },
      { skillName: "Special Ammo Boost", weight: 3.3, usefulLevel: 2 },
      { skillName: "Focus", weight: 3.2, usefulLevel: 3 },
      { skillName: "Agitator", weight: 3.15 },
      { skillName: "Opening Shot", weight: 2.8, usefulLevel: 3 },
      { skillName: "Critical Boost", weight: 2.6 },
      { skillName: "Artillery", weight: 0.3, usefulLevel: 3 },
    ];
  }

  // wyverncounter — offset (secondary special; exclusive vs blast).
  // AngBata 11 offset set: CS3 > Agi5 > Focus3 > SAB2 > Artillery3, Burst1 mandatory,
  // Attack Boost as upgrade. Offsets proc Counterstrike but NOT Offensive Guard
  // (OG needs a timed guard).
  return [
    { skillName: "Counterstrike", weight: 3.55, usefulLevel: 3 },
    { skillName: "Agitator", weight: 3.4 },
    { skillName: "Focus", weight: 3.3, usefulLevel: 3 },
    { skillName: "Special Ammo Boost", weight: 3.2, usefulLevel: 2 },
    { skillName: "Artillery", weight: 3.0, usefulLevel: 3 },
    { skillName: "Burst", weight: 2.95, usefulLevel: 1 },
    { skillName: "Attack Boost", weight: 2.4 },
    { skillName: "Offensive Guard", weight: 1.6, usefulLevel: 3 },
    { skillName: "Critical Boost", weight: 1.4 },
  ];
}

export function hbgSpecialAmmoLabel(special: HbgSpecialAmmo): string {
  if (special === "none") return "None — standard ammo only";
  if (special === "wyvernblast") return "Wyvernblast";
  if (special === "wyvernheart") return "Wyvernheart";
  if (special === "wyvernpiercer") return "Wyvernpiercer";
  return "Wyverncounter";
}
