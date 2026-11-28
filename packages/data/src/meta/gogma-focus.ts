import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";

/**
 * Ammo / coating skill overlays by Gogma Focus.
 *
 * Mapping is taken from mhdb weapon rows + wiki Focus tables
 * (monsterhunterwiki.org Gogma Artian Weapons):
 * - Bow coatings: Attack→close-range, Affinity→power, Element→pierce
 * - LBG rapid: Attack→Normal+Spread, Affinity→Normal+Pierce, Element→Pierce+Spread
 * - HBG capacity bias mirrors those primary ammo kinds
 *
 * Used as a demo overlay on WeaponSkillPriority baselines — not DPS simulation.
 */
export function ammoSkillOverlayForGogmaFocus(
  weaponKind: WeaponKind,
  focus: GogmaFocus,
): ReadonlyArray<{ skillName: string; weight: number }> {
  if (weaponKind === "bow") {
    if (focus === "attack") {
      // Close-range coating — Ballistics / critical range matter more.
      // Charge Master stays on elemental baseline / element Focus only.
      return [
        { skillName: "Ballistics", weight: 2.2 },
        { skillName: "Spread/Power Shots", weight: 2.15 },
        { skillName: "Tetrad Shot", weight: 1.7 },
      ];
    }
    if (focus === "affinity") {
      // Power coating
      return [
        { skillName: "Spread/Power Shots", weight: 2.4 },
        { skillName: "Ballistics", weight: 1.8 },
        { skillName: "Tetrad Shot", weight: 1.7 },
      ];
    }
    // Element → Pierce coating: still Spread/Power Shots (not Pierce jewel)
    // + Charge Master for charged shot/volley elemental (Bow Compendium).
    return [
      { skillName: "Spread/Power Shots", weight: 2.3 },
      { skillName: "Charge Master", weight: 2.2 },
      { skillName: "Ballistics", weight: 2.0 },
      { skillName: "Tetrad Shot", weight: 1.9 },
    ];
  }

  if (weaponKind === "light-bowgun") {
    // Ammo from mhdb rapid rows + MHGH LBG weapon priorities (Opening Shot / RF Up / Focus).
    if (focus === "attack") {
      return [
        { skillName: "Normal Shots", weight: 2.6 },
        { skillName: "Spread/Power Shots", weight: 2.5 },
        { skillName: "Ballistics", weight: 2.7 },
        { skillName: "Opening Shot", weight: 2.5 },
        { skillName: "Rapid Fire Up", weight: 2.4 },
      ];
    }
    if (focus === "affinity") {
      return [
        { skillName: "Piercing Shots", weight: 2.6 },
        { skillName: "Normal Shots", weight: 2.2 },
        { skillName: "Ballistics", weight: 2.6 },
        { skillName: "Opening Shot", weight: 2.5 },
        { skillName: "Rapid Fire Up", weight: 2.35 },
      ];
    }
    return [
      { skillName: "Piercing Shots", weight: 2.4 },
      { skillName: "Spread/Power Shots", weight: 2.3 },
      { skillName: "Opening Shot", weight: 2.55 },
      { skillName: "Focus", weight: 2.35 },
      { skillName: "Rapid Fire Up", weight: 2.2 },
      { skillName: "Tetrad Shot", weight: 1.8 },
    ];
  }

  if (weaponKind === "heavy-bowgun") {
    // Meta Builds: Hybrid top meta prefers Attack Focus + Artillery/SAB path;
    // Pure Spread leans Spread ammo; Pierce via affinity Focus.
    if (focus === "attack") {
      return [
        { skillName: "Artillery", weight: 2.55 },
        { skillName: "Special Ammo Boost", weight: 2.45 },
        { skillName: "Opening Shot", weight: 2.35 },
        { skillName: "Spread/Power Shots", weight: 2.2 },
        { skillName: "Normal Shots", weight: 2.0 },
        { skillName: "Tetrad Shot", weight: 1.7 },
      ];
    }
    if (focus === "affinity") {
      return [
        { skillName: "Ballistics", weight: 2.5 },
        { skillName: "Opening Shot", weight: 2.4 },
        { skillName: "Piercing Shots", weight: 2.35 },
        { skillName: "Normal Shots", weight: 2.05 },
        { skillName: "Tetrad Shot", weight: 1.75 },
      ];
    }
    // Element Focus — Pure Elemental: Ballistics + Opening + Tetrad (no Artillery)
    return [
      { skillName: "Ballistics", weight: 2.45 },
      { skillName: "Opening Shot", weight: 2.4 },
      { skillName: "Tetrad Shot", weight: 1.9 },
      { skillName: "Piercing Shots", weight: 1.7 },
      { skillName: "Spread/Power Shots", weight: 1.6 },
    ];
  }

  return [];
}

/** Skills that stand in for “ammo type” in the baseline and should yield to the overlay. */
export const BASELINE_AMMO_SKILL_NAMES = new Set([
  "Normal Shots",
  "Piercing Shots",
  "Spread/Power Shots",
]);

export function gogmaFocusLabel(focus: GogmaFocus): string {
  if (focus === "attack") return "Attack Focus";
  if (focus === "affinity") return "Affinity Focus";
  return "Element Focus";
}

/**
 * Human-readable mechanic line from mhdb fields on the chosen weapon row.
 * Prefer live coatings/ammo over invented text.
 */
export function gogmaFocusMechanicSummary(weapon: {
  kind: WeaponKind;
  coatings?: readonly string[];
  ammo?: ReadonlyArray<{
    kind: string;
    capacity: number;
    rapid?: boolean;
  }>;
  gogmaFocus?: GogmaFocus;
}): string | null {
  if (weapon.coatings && weapon.coatings.length > 0) {
    return `Coating: ${weapon.coatings.join(", ")}`;
  }
  if (weapon.ammo && weapon.ammo.length > 0) {
    const rapid = weapon.ammo
      .filter((a) => a.rapid)
      .map((a) => a.kind);
    if (rapid.length > 0) {
      return `Rapid fire: ${rapid.join(", ")}`;
    }
    const caps = ["normal", "pierce", "spread"]
      .map((k) => {
        const row = weapon.ammo?.find((a) => a.kind === k);
        return row ? `${k}×${row.capacity}` : null;
      })
      .filter(Boolean);
    if (caps.length) return `Ammo caps: ${caps.join(", ")}`;
  }
  if (weapon.gogmaFocus) return gogmaFocusLabel(weapon.gogmaFocus);
  return null;
}
