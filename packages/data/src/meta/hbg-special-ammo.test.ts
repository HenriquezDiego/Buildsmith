import { describe, expect, it } from "vitest";
import {
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoOverlay,
} from "./hbg-special-ammo.js";

describe("hbgSpecialAmmoOverlay", () => {
  it("returns empty for none (Pure Spread / Element)", () => {
    expect(hbgSpecialAmmoOverlay("none")).toEqual([]);
  });

  it("boosts Artillery + SAB + Focus for Wyvernblast", () => {
    const names = hbgSpecialAmmoOverlay("wyvernblast").map((s) => s.skillName);
    expect(names).toContain("Artillery");
    expect(names).toContain("Special Ammo Boost");
    expect(names).toContain("Focus");
    expect(
      hbgSpecialAmmoOverlay("wyvernblast").find(
        (s) => s.skillName === "Special Ammo Boost",
      )?.usefulLevel,
    ).toBe(2);
  });

  it("lists special-only skill names for stripping", () => {
    expect(HBG_SPECIAL_AMMO_SKILL_NAMES.has("Artillery")).toBe(true);
    expect(HBG_SPECIAL_AMMO_SKILL_NAMES.has("Ballistics")).toBe(false);
  });

  it("boosts Counterstrike / Offensive Guard for Wyverncounter", () => {
    const names = hbgSpecialAmmoOverlay("wyverncounter").map((s) => s.skillName);
    expect(names).toContain("Counterstrike");
    expect(names).toContain("Offensive Guard");
    expect(names).toContain("Focus");
  });
});
