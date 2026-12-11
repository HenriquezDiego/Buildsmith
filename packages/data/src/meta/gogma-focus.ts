import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";

/**
 * Ammo / coating / shelling skill overlays by Gogma Focus.
 *
 * Mapping is taken from mhdb weapon rows + wiki Focus tables
 * (monsterhunterwiki.org Gogma Artian Weapons):
 * - Bow coatings: Attack→close-range, Affinity→power, Element→pierce
 * - LBG rapid: Attack→Normal+Spread, Affinity→Normal+Pierce, Element→Pierce+Spread
 * - HBG capacity bias mirrors those primary ammo kinds
 * - Gunlance shelling: Attack→Normal, Affinity→Long, Element→Wide
 *
 * Used as a demo overlay on WeaponSkillPriority baselines — not DPS simulation.
 */

/** mhdb / wiki: Gogma Gunlance Focus → shelling type. */
export function gunlanceShellForFocus(
  focus: GogmaFocus,
): "normal" | "long" | "wide" {
  if (focus === "attack") return "normal";
  if (focus === "affinity") return "long";
  return "wide";
}

export function ammoSkillOverlayForGogmaFocus(
  weaponKind: WeaponKind,
  focus: GogmaFocus,
): ReadonlyArray<{ skillName: string; weight: number; usefulLevel?: number }> {
  if (weaponKind === "bow") {
    // Coatings: Attack→close-range, Affinity→power (downgrade), Element→pierce.
    // Pierce coatings still gem Spread/Power Shots — never Pierce jewel (Compendium).
    if (focus === "attack") {
      // Close-range coating — Spread/Tetrad/Ballistics weapon gems.
      return [
        { skillName: "Spread/Power Shots", weight: 2.55 },
        { skillName: "Ballistics", weight: 2.3 },
        { skillName: "Tetrad Shot", weight: 2.1 },
      ];
    }
    if (focus === "affinity") {
      // Power coating — weakest Focus; keep minimal package.
      return [
        { skillName: "Spread/Power Shots", weight: 2.35 },
        { skillName: "Ballistics", weight: 1.85 },
        { skillName: "Tetrad Shot", weight: 1.75 },
      ];
    }
    // Element → Pierce coating (TU4 buff): still Spread jewel (not Pierce / not Charge Master).
    // Charge Master is a weak Bow filler (Game8 ~1–2% elem on basics); Element Attack
    // comes from the element profile overlay, Crit Element from baseline.
    return [
      { skillName: "Spread/Power Shots", weight: 2.6 },
      { skillName: "Ballistics", weight: 2.2 },
      { skillName: "Tetrad Shot", weight: 2.05 },
    ];
  }

  if (weaponKind === "light-bowgun") {
    // MHGH LBG §1.1: Attack→Normal+Spread, Affinity→Pierce(+Normal), Element→ele RF package.
    if (focus === "attack") {
      return [
        // Ballistics subjectively ≥ Crit Boost on raw; 2pts mandatory for Spread point-blank.
        // Ammo Shots > Crit Boost below ~65% average affinity (guide FAQ).
        { skillName: "Ballistics", weight: 2.9 },
        { skillName: "Normal Shots", weight: 2.75 },
        { skillName: "Spread/Power Shots", weight: 2.7 },
        { skillName: "Critical Boost", weight: 2.65 },
        { skillName: "Opening Shot", weight: 2.6 },
        { skillName: "Rapid Fire Up", weight: 2.5 },
      ];
    }
    if (focus === "affinity") {
      return [
        { skillName: "Ballistics", weight: 2.85 },
        { skillName: "Piercing Shots", weight: 2.75 },
        { skillName: "Critical Boost", weight: 2.65 },
        { skillName: "Opening Shot", weight: 2.6 },
        { skillName: "Rapid Fire Up", weight: 2.45 },
        { skillName: "Normal Shots", weight: 2.35 },
      ];
    }
    // Element Focus Bethorned: Opening → Tetrad1 → Ballistics → RF Up → Focus (lowest).
    // Ammo Shots jewels don't appear in any TU4 element set.
    return [
      { skillName: "Opening Shot", weight: 2.95 },
      { skillName: "Tetrad Shot", weight: 2.65 },
      { skillName: "Ballistics", weight: 2.6 },
      { skillName: "Rapid Fire Up", weight: 2.5 },
      { skillName: "Focus", weight: 2.3 },
    ];
  }

  if (weaponKind === "heavy-bowgun") {
    // Ammo-table bias only. Ignition specials = hbgSpecialAmmoOverlay.
    // Attack≈Spread (Insurrection), Affinity≈Pierce gauge, Element≈ele table (§1.1.1).
    // Raw table (§1.1.2): Ballistics ≥ ammo Shots > Crit Boost > Opening; no Tetrad.
    if (focus === "attack") {
      return [
        { skillName: "Spread/Power Shots", weight: 2.9 },
        { skillName: "Ballistics", weight: 2.75 },
        { skillName: "Critical Boost", weight: 2.65 },
        { skillName: "Opening Shot", weight: 2.6 },
        { skillName: "Normal Shots", weight: 2.0 },
      ];
    }
    if (focus === "affinity") {
      return [
        { skillName: "Piercing Shots", weight: 2.9 },
        { skillName: "Ballistics", weight: 2.8 },
        { skillName: "Critical Boost", weight: 2.65 },
        { skillName: "Opening Shot", weight: 2.55 },
        { skillName: "Normal Shots", weight: 1.9 },
      ];
    }
    // Element Focus — Opening → Tetrad1 → Ballistics (Crit Element stays baseline role).
    // Ammo Shots jewels don't appear in any TU4 element set.
    return [
      { skillName: "Opening Shot", weight: 2.85 },
      { skillName: "Tetrad Shot", weight: 2.75 },
      { skillName: "Ballistics", weight: 2.7 },
    ];
  }

  if (weaponKind === "gunlance") {
    // Shell type is the Focus mechanic (see gunlanceShellForFocus / mhdb shell).
    // Skill package stays shelling cores for all focuses (Priam GL Meta).
    void focus;
    return [
      { skillName: "Artillery", weight: 2.85 },
      { skillName: "Load Shells", weight: 2.6 },
      { skillName: "Offensive Guard", weight: 2.35 },
    ];
  }

  if (weaponKind === "long-sword") {
    // Headsman's Hamus: Attack Focus = general element-flavored raw; Element Focus = full-ele.
    // Weapon gems always Crit Boost + Master's Touch; QS is armor/weapon loop skill.
    // Full-ele (Water Odo/Grav, Dragon Gog P3): guide §2.1 Burst 2–5 "only worth for full
    // element sets"; nixzxin water set runs Burst5 + Crit Element3 + Water Attack3.
    if (focus === "element") {
      return [
        { skillName: "Critical Boost", weight: 3.35 },
        { skillName: "Critical Element", weight: 3.05 },
        { skillName: "Master's Touch", weight: 3.0 },
        { skillName: "Quick Sheathe", weight: 2.95 },
        { skillName: "Burst", weight: 2.8, usefulLevel: 5 },
      ];
    }
    return [
      { skillName: "Critical Boost", weight: 3.4 },
      { skillName: "Master's Touch", weight: 3.05 },
      { skillName: "Quick Sheathe", weight: 3.0 },
    ];
  }

  if (weaponKind === "dual-blades") {
    // Eternal Cusp: Element Focus wins by landslide (§2.1); Attack/Affinity are DPS downgrades.
    // Weapon gems: Crit Boost + Master's Touch + Crit Element (Ele Attack comes from profile overlay).
    // Burst / AR / WEX / CS stay on the armor baseline (FAQ §7.6).
    if (focus === "element") {
      return [
        { skillName: "Critical Boost", weight: 3.35 },
        { skillName: "Master's Touch", weight: 3.15 },
        { skillName: "Critical Element", weight: 2.95 },
      ];
    }
    // Non-meta focuses still keep sharpness / crit package if the hunter forces them.
    return [
      { skillName: "Critical Boost", weight: 3.25 },
      { skillName: "Master's Touch", weight: 3.05 },
      { skillName: "Handicraft", weight: 1.25 },
    ];
  }

  if (weaponKind === "sword-shield") {
    // Kyrie Verd (SnS Guide §3.1): Element Focus slightly preferred; Attack Focus ~equal.
    // Weapon gems: Crit Boost + Master's Touch + Offensive Guard; Ele Attack on element Focus.
    if (focus === "element") {
      return [
        { skillName: "Critical Boost", weight: 3.4 },
        { skillName: "Master's Touch", weight: 3.05 },
        { skillName: "Offensive Guard", weight: 2.85 },
      ];
    }
    return [
      { skillName: "Critical Boost", weight: 3.35 },
      { skillName: "Master's Touch", weight: 3.0 },
      { skillName: "Offensive Guard", weight: 2.8 },
      { skillName: "Handicraft", weight: 1.1 },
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
 * Prefer live coatings/ammo/shell over invented text.
 */
export function gogmaFocusMechanicSummary(weapon: {
  kind: WeaponKind;
  coatings?: readonly string[];
  ammo?: ReadonlyArray<{
    kind: string;
    capacity: number;
    rapid?: boolean;
  }>;
  shell?: string;
  shellLevel?: number;
  gogmaFocus?: GogmaFocus;
}): string | null {
  if (weapon.coatings && weapon.coatings.length > 0) {
    return `Coating: ${weapon.coatings.join(", ")}`;
  }
  if (weapon.shell) {
    const level =
      weapon.shellLevel != null ? ` Lv${weapon.shellLevel}` : "";
    const label =
      weapon.shell.charAt(0).toUpperCase() + weapon.shell.slice(1);
    return `Shelling: ${label}${level}`;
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
  if (weapon.kind === "gunlance" && weapon.gogmaFocus) {
    const shell = gunlanceShellForFocus(weapon.gogmaFocus);
    const label = shell.charAt(0).toUpperCase() + shell.slice(1);
    return `Shelling: ${label}`;
  }
  if (weapon.gogmaFocus) return gogmaFocusLabel(weapon.gogmaFocus);
  return null;
}
