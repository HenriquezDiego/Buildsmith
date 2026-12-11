import { describe, expect, it } from "vitest";
import { ammoSkillOverlayForGogmaFocus } from "./gogma-focus.js";
import {
  HBG_SPECIAL_AMMO_OPTIONS,
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoOverlay,
  type HbgSpecialAmmo,
} from "./hbg-special-ammo.js";
import { weaponSkillPriorityFor } from "./weapon-priorities.js";

/** Merge like the web objective resolver (names only). */
function effectiveNames(
  special: HbgSpecialAmmo,
  focus: "attack" | "affinity" | "element",
): Map<string, number> {
  const hbg = weaponSkillPriorityFor("heavy-bowgun")!;
  const weights = new Map<string, number>();
  for (const p of hbg.priorities) {
    if (special === "none" && HBG_SPECIAL_AMMO_SKILL_NAMES.has(p.skillName)) {
      continue;
    }
    weights.set(p.skillName, p.weight);
  }
  for (const row of ammoSkillOverlayForGogmaFocus("heavy-bowgun", focus)) {
    weights.set(
      row.skillName,
      Math.max(weights.get(row.skillName) ?? 0, row.weight),
    );
  }
  for (const row of hbgSpecialAmmoOverlay(special)) {
    weights.set(
      row.skillName,
      Math.max(weights.get(row.skillName) ?? 0, row.weight),
    );
  }
  return weights;
}

describe("HBG priority audit (baseline vs overlays)", () => {
  const baseline = weaponSkillPriorityFor("heavy-bowgun")!;

  it("keeps universal armor DPS cores in baseline", () => {
    const names = new Set(baseline.priorities.map((p) => p.skillName));
    for (const need of [
      "Agitator",
      "Maximum Might",
      "Peak Performance",
      "Critical Boost",
      "Antivirus",
      "Burst",
      "Opening Shot",
      "Ballistics",
      "Tetrad Shot",
      "Offensive Guard",
      "Weakness Exploit",
      "Counterstrike",
      "Attack Boost",
    ]) {
      expect(names.has(need), need).toBe(true);
    }
    // Stamina comfort is not an HBG DPS core.
    expect(names.has("Constitution")).toBe(false);
  });

  it("keeps ignition package OUT of baseline (only via special overlay)", () => {
    const names = new Set(baseline.priorities.map((p) => p.skillName));
    for (const special of HBG_SPECIAL_AMMO_SKILL_NAMES) {
      expect(names.has(special), special).toBe(false);
    }
  });

  it("Wyvernblast restores Artillery + SAB + Focus and demotes Critical Boost", () => {
    const w = effectiveNames("wyvernblast", "attack");
    // Overlay must replace, not max(), so demotions stick.
    for (const row of hbgSpecialAmmoOverlay("wyvernblast")) {
      w.set(row.skillName, row.weight);
    }
    expect(w.get("Artillery") ?? 0).toBeGreaterThan(w.get("Critical Boost") ?? 0);
    expect(w.get("Special Ammo Boost") ?? 0).toBeGreaterThan(
      w.get("Critical Boost") ?? 0,
    );
    expect(w.get("Focus") ?? 0).toBeGreaterThan(w.get("Critical Boost") ?? 0);
    expect(w.get("Critical Boost") ?? 0).toBeLessThan(2);
    // §1.1.3 order: Attack Boost before Focus; Agitator → Burst1 → Peak.
    expect(w.get("Attack Boost")!).toBeGreaterThan(w.get("Focus")!);
    expect(w.get("Agitator")!).toBeGreaterThan(w.get("Burst")!);
    expect(w.get("Burst")!).toBeGreaterThan(w.get("Peak Performance")!);
    expect(w.get("Spread/Power Shots") ?? 0).toBeGreaterThan(0);
  });

  it("Wyvernheart restores SAB + Focus + Crit Boost (no Artillery)", () => {
    const w = effectiveNames("wyvernheart", "affinity");
    for (const row of hbgSpecialAmmoOverlay("wyvernheart")) {
      w.set(row.skillName, row.weight);
    }
    expect(w.get("Special Ammo Boost") ?? 0).toBeGreaterThan(3);
    expect(w.get("Focus") ?? 0).toBeGreaterThan(3);
    expect(w.get("Critical Boost") ?? 0).toBeGreaterThan(2.5);
    expect(w.get("Artillery") ?? 0).toBeLessThan(1);
    expect(w.get("Piercing Shots") ?? 0).toBeGreaterThan(0);
  });

  it("Wyvernpiercer restores Ballistics + SAB + Focus (Pierce Shots only via ammo overlay)", () => {
    const w = effectiveNames("wyvernpiercer", "affinity");
    expect(w.get("Ballistics") ?? 0).toBeGreaterThan(3);
    expect(w.get("Special Ammo Boost") ?? 0).toBeGreaterThan(3);
    expect(w.get("Focus") ?? 0).toBeGreaterThan(3);
    // Standard Pierce Ammo still benefits (Affinity Focus overlay).
    expect(w.get("Piercing Shots") ?? 0).toBeGreaterThan(2.5);
    const overlay = hbgSpecialAmmoOverlay("wyvernpiercer").map((r) => r.skillName);
    expect(overlay).not.toContain("Piercing Shots");
    expect(
      hbgSpecialAmmoOverlay("wyvernpiercer").find((r) => r.skillName === "Artillery")!
        .weight,
    ).toBeLessThan(1);
  });

  it("Wyverncounter leads with Counterstrike + Agitator + Focus/SAB/Artillery (OG demoted)", () => {
    const w = effectiveNames("wyverncounter", "attack");
    for (const row of hbgSpecialAmmoOverlay("wyverncounter")) {
      w.set(row.skillName, row.weight);
    }
    expect(w.get("Counterstrike") ?? 0).toBeGreaterThan(3);
    expect(w.get("Agitator") ?? 0).toBeGreaterThan(3);
    expect(w.get("Special Ammo Boost") ?? 0).toBeGreaterThan(2.5);
    expect(w.get("Focus") ?? 0).toBeGreaterThan(3);
    expect(w.get("Artillery") ?? 0).toBeGreaterThan(2.5);
    // Offsets don't proc Offensive Guard (timed guard only).
    expect(w.get("Offensive Guard") ?? 0).toBeLessThan(2);
  });

  it("none omits ignition package but keeps Focus ammo skills", () => {
    const w = effectiveNames("none", "attack");
    for (const special of ["Artillery", "Special Ammo Boost", "Focus"] as const) {
      expect(w.get(special) ?? 0).toBe(0);
    }
    expect(w.get("Spread/Power Shots") ?? 0).toBeGreaterThan(2);
    expect(w.get("Opening Shot") ?? 0).toBeGreaterThan(2);
  });

  it("every special option injects at least SAB or Artillery when not none", () => {
    for (const special of HBG_SPECIAL_AMMO_OPTIONS) {
      if (special === "none") continue;
      const overlay = hbgSpecialAmmoOverlay(special);
      const names = new Set(overlay.map((r) => r.skillName));
      expect(
        names.has("Special Ammo Boost") || names.has("Artillery"),
        special,
      ).toBe(true);
    }
  });
});
