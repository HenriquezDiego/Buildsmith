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

  it("maps LBG attack focus to Normal + Spread (mhdb rapid pattern)", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("light-bowgun", "attack");
    expect(overlay.map((s) => s.skillName)).toEqual([
      "Normal Shots",
      "Spread/Power Shots",
    ]);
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
