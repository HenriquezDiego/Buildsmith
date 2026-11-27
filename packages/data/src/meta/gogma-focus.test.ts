import { describe, expect, it } from "vitest";
import {
  ammoSkillOverlayForGogmaFocus,
  gogmaFocusMechanicSummary,
} from "./gogma-focus.js";

describe("gogma focus overlays", () => {
  it("maps bow element focus toward pierce coating play (Ballistics/Tetrad)", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("bow", "element");
    expect(overlay.map((s) => s.skillName)).toContain("Ballistics");
  });

  it("maps LBG attack focus to Normal + Spread plus RF loop skills", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("light-bowgun", "attack");
    const names = overlay.map((s) => s.skillName);
    expect(names).toContain("Normal Shots");
    expect(names).toContain("Spread/Power Shots");
    expect(names).toContain("Opening Shot");
    expect(names).toContain("Rapid Fire Up");
  });

  it("maps LBG element focus toward Opening Shot / Focus / Tetrad", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("light-bowgun", "element");
    const names = overlay.map((s) => s.skillName);
    expect(names).toContain("Opening Shot");
    expect(names).toContain("Focus");
    expect(names).toContain("Tetrad Shot");
  });

  it("summarizes bow coating from mhdb fields", () => {
    expect(
      gogmaFocusMechanicSummary({
        kind: "bow",
        coatings: ["pierce"],
        gogmaFocus: "element",
      }),
    ).toBe("Coating: pierce");
  });

  it("summarizes LBG rapid fire from mhdb ammo rows", () => {
    expect(
      gogmaFocusMechanicSummary({
        kind: "light-bowgun",
        gogmaFocus: "attack",
        ammo: [
          { kind: "normal", capacity: 2, rapid: true },
          { kind: "pierce", capacity: 2, rapid: false },
          { kind: "spread", capacity: 2, rapid: true },
        ],
      }),
    ).toBe("Rapid fire: normal, spread");
  });
});
