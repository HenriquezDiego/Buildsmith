import { describe, expect, it } from "vitest";
import {
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoOverlay,
} from "./hbg-special-ammo.js";

describe("hbgSpecialAmmoOverlay", () => {
  it("returns empty for none (Pure Spread / Element)", () => {
    expect(hbgSpecialAmmoOverlay("none")).toEqual([]);
  });

  it("boosts Artillery + SAB + Focus for Wyvernblast above Crit Boost weight", () => {
    const overlay = hbgSpecialAmmoOverlay("wyvernblast");
    const names = overlay.map((s) => s.skillName);
    expect(names).toContain("Artillery");
    expect(names).toContain("Special Ammo Boost");
    expect(names).toContain("Focus");
    const artillery = overlay.find((s) => s.skillName === "Artillery")!;
    expect(artillery.usefulLevel).toBe(3);
    // Must outrank Critical Boost (3.0) or weapon holes never take Artillery.
    expect(artillery.weight).toBeGreaterThan(3.0);
    expect(
      overlay.find((s) => s.skillName === "Special Ammo Boost")?.usefulLevel,
    ).toBe(2);
  });

  it("lists special-only skill names for stripping", () => {
    expect(HBG_SPECIAL_AMMO_SKILL_NAMES.has("Artillery")).toBe(true);
    expect(HBG_SPECIAL_AMMO_SKILL_NAMES.has("Ballistics")).toBe(false);
  });

  it("boosts Counterstrike / Agitator / Focus / SAB / Artillery for Wyverncounter", () => {
    const overlay = hbgSpecialAmmoOverlay("wyverncounter");
    const names = overlay.map((s) => s.skillName);
    expect(names[0]).toBe("Counterstrike");
    expect(names).toContain("Focus");
    expect(names).toContain("Special Ammo Boost");
    expect(names).toContain("Artillery");
    expect(
      overlay.find((s) => s.skillName === "Offensive Guard")!.weight,
    ).toBeLessThan(2);
    expect(
      overlay.find((s) => s.skillName === "Counterstrike")!.weight,
    ).toBeGreaterThan(
      overlay.find((s) => s.skillName === "Critical Boost")!.weight,
    );
  });
});
