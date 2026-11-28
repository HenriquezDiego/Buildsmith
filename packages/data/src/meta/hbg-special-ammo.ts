/**
 * HBG Primary Special Ammo (Ignition Mode) — MHGH Heavy Bowgun Guide §4.3 / §3 Meta Builds.
 * Changes skill weights: Wyvernblast needs Artillery+SAB+Focus; Pure Spread/Ele use none.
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
 * Overlay after Gogma Focus. `none` returns [] (caller strips special skills).
 */
export function hbgSpecialAmmoOverlay(
  special: HbgSpecialAmmo,
): ReadonlyArray<HbgSpecialAmmoOverlayRow> {
  if (special === "none") return [];

  if (special === "wyvernblast") {
    // Meta Builds §3.1 Hybrid + §3.4 Wyvernblast
    return [
      { skillName: "Artillery", weight: 2.6, usefulLevel: 3 },
      { skillName: "Special Ammo Boost", weight: 2.5, usefulLevel: 2 },
      { skillName: "Focus", weight: 2.2, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 1.4 },
      { skillName: "Counterstrike", weight: 1.45, usefulLevel: 3 },
      { skillName: "Peak Performance", weight: 2.9, usefulLevel: 5 },
    ];
  }

  if (special === "wyvernheart") {
    // §4.1 — gauge + raw; still wants SAB/Focus; Artillery less central than blast
    return [
      { skillName: "Special Ammo Boost", weight: 2.45, usefulLevel: 2 },
      { skillName: "Focus", weight: 2.35, usefulLevel: 3 },
      { skillName: "Artillery", weight: 2.0, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 1.5 },
      { skillName: "Agitator", weight: 3.2 },
      { skillName: "Counterstrike", weight: 1.4, usefulLevel: 3 },
    ];
  }

  if (special === "wyvernpiercer") {
    // Primary — long pierce ticks; Ballistics + SAB + Focus
    return [
      { skillName: "Special Ammo Boost", weight: 2.4, usefulLevel: 2 },
      { skillName: "Focus", weight: 2.25, usefulLevel: 3 },
      { skillName: "Ballistics", weight: 2.35, usefulLevel: 3 },
      { skillName: "Artillery", weight: 1.8, usefulLevel: 3 },
      { skillName: "Opening Shot", weight: 2.2, usefulLevel: 3 },
    ];
  }

  // wyverncounter — secondary offset; pairs with Heart for clash/offset matchups (§4.1)
  return [
    { skillName: "Special Ammo Boost", weight: 2.35, usefulLevel: 2 },
    { skillName: "Focus", weight: 2.4, usefulLevel: 3 },
    { skillName: "Agitator", weight: 3.2 },
    { skillName: "Counterstrike", weight: 1.7, usefulLevel: 3 },
    { skillName: "Offensive Guard", weight: 1.85, usefulLevel: 3 },
    { skillName: "Attack Boost", weight: 1.45 },
  ];
}

export function hbgSpecialAmmoLabel(special: HbgSpecialAmmo): string {
  if (special === "none") return "No special (Spread / Element ammo)";
  if (special === "wyvernblast") return "Wyvernblast";
  if (special === "wyvernheart") return "Wyvernheart";
  if (special === "wyvernpiercer") return "Wyvernpiercer";
  return "Wyverncounter";
}
