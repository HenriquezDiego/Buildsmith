/**
 * HBG Primary Special Ammo (Ignition Mode).
 * Sources: Mobalytics TU4 HBG, Switchblade HBG 2026, Redgauge HBG guide, MHGH §4.
 * Artillery / SAB / Focus are ignition-package skills — not universal HBG DPS.
 *
 * Weights must beat universal cores that also use **weapon** jewels
 * (Critical Boost 3.0, Opening Shot, …) or Wyvernblast builds never gem Artillery.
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
    // Explosive ignition — Artillery/SAB/Focus own weapon holes.
    // Crit Boost demoted: special ammo does not crit (community consensus).
    return [
      { skillName: "Artillery", weight: 3.6, usefulLevel: 3 },
      { skillName: "Special Ammo Boost", weight: 3.45, usefulLevel: 2 },
      { skillName: "Focus", weight: 3.25, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 2.35 },
      { skillName: "Counterstrike", weight: 1.7, usefulLevel: 3 },
      { skillName: "Critical Boost", weight: 1.35 },
    ];
  }

  if (special === "wyvernheart") {
    // Sustained ignition — SAB/Focus/Artillery on weapon; demote Crit Boost.
    return [
      { skillName: "Special Ammo Boost", weight: 3.5, usefulLevel: 2 },
      { skillName: "Focus", weight: 3.3, usefulLevel: 3 },
      { skillName: "Artillery", weight: 3.15, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 2.2 },
      { skillName: "Maximum Might", weight: 2.95, usefulLevel: 3 },
      { skillName: "Critical Boost", weight: 1.5 },
    ];
  }

  if (special === "wyvernpiercer") {
    // Long pierce ticks — Ballistics + gauge + Pierce ammo.
    return [
      { skillName: "Ballistics", weight: 3.4, usefulLevel: 3 },
      { skillName: "Special Ammo Boost", weight: 3.25, usefulLevel: 2 },
      { skillName: "Focus", weight: 3.15, usefulLevel: 3 },
      { skillName: "Piercing Shots", weight: 3.05 },
      { skillName: "Opening Shot", weight: 2.75, usefulLevel: 3 },
      { skillName: "Artillery", weight: 2.55, usefulLevel: 3 },
      { skillName: "Critical Boost", weight: 1.6 },
    ];
  }

  // wyverncounter — offset / Perfect Guard play.
  return [
    { skillName: "Offensive Guard", weight: 3.35, usefulLevel: 3 },
    { skillName: "Counterstrike", weight: 3.15, usefulLevel: 3 },
    { skillName: "Special Ammo Boost", weight: 3.0, usefulLevel: 2 },
    { skillName: "Focus", weight: 2.9, usefulLevel: 3 },
    { skillName: "Attack Boost", weight: 1.7 },
    { skillName: "Critical Boost", weight: 1.45 },
  ];
}

export function hbgSpecialAmmoLabel(special: HbgSpecialAmmo): string {
  if (special === "none") return "None — standard ammo only";
  if (special === "wyvernblast") return "Wyvernblast";
  if (special === "wyvernheart") return "Wyvernheart";
  if (special === "wyvernpiercer") return "Wyvernpiercer";
  return "Wyverncounter";
}
