import { describe, expect, it } from "vitest";
import {
  ammoSkillOverlayForGogmaFocus,
  gogmaFocusMechanicSummary,
  gunlanceShellForFocus,
} from "./gogma-focus.js";

describe("gogma focus overlays", () => {
  it("maps bow element focus to Spread/Ballistics/Tetrad (not Charge Master / Pierce jewel)", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("bow", "element");
    const names = overlay.map((s) => s.skillName);
    expect(names[0]).toBe("Spread/Power Shots");
    expect(names).toContain("Ballistics");
    expect(names).toContain("Tetrad Shot");
    expect(names).not.toContain("Charge Master");
    expect(names).not.toContain("Piercing Shots");
  });

  it("maps bow Attack Focus to Spread + Ballistics + Tetrad", () => {
    const names = ammoSkillOverlayForGogmaFocus("bow", "attack").map(
      (s) => s.skillName,
    );
    expect(names[0]).toBe("Spread/Power Shots");
    expect(names).toContain("Ballistics");
    expect(names).toContain("Tetrad Shot");
    expect(names).not.toContain("Charge Master");
    expect(names).not.toContain("Piercing Shots");
  });

  it("keeps Charge Master off bow Affinity Focus (power coating downgrade)", () => {
    const names = ammoSkillOverlayForGogmaFocus("bow", "affinity").map(
      (s) => s.skillName,
    );
    expect(names).not.toContain("Charge Master");
    expect(names).toContain("Spread/Power Shots");
  });

  it("maps LBG attack focus to Ballistics + Normal/Spread RF loop", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("light-bowgun", "attack");
    const names = overlay.map((s) => s.skillName);
    expect(names[0]).toBe("Ballistics");
    expect(names).toContain("Normal Shots");
    expect(names).toContain("Spread/Power Shots");
    expect(names).toContain("Opening Shot");
    expect(names).toContain("Rapid Fire Up");
    const w = (n: string) => overlay.find((s) => s.skillName === n)!.weight;
    expect(w("Critical Boost")).toBeGreaterThan(w("Opening Shot"));
    expect(w("Normal Shots")).toBeGreaterThan(w("Critical Boost"));
    expect(names).not.toContain("Focus");
    expect(names).not.toContain("Tetrad Shot");
  });

  it("maps LBG element focus toward Opening Shot / Focus / Tetrad", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("light-bowgun", "element");
    const names = overlay.map((s) => s.skillName);
    expect(names[0]).toBe("Opening Shot");
    expect(names).toContain("Focus");
    expect(names).toContain("Tetrad Shot");
    expect(names).toContain("Ballistics");
    expect(names).toContain("Rapid Fire Up");
    expect(names.at(-1)).toBe("Focus");
    expect(names).not.toContain("Piercing Shots");
    expect(names).not.toContain("Spread/Power Shots");
  });

  it("maps HBG Attack Focus to Spread ammo bias (not Artillery)", () => {
    const attack = ammoSkillOverlayForGogmaFocus("heavy-bowgun", "attack");
    const names = attack.map((s) => s.skillName);
    expect(names[0]).toBe("Spread/Power Shots");
    expect(names).toContain("Opening Shot");
    expect(names).not.toContain("Artillery");
    expect(names).not.toContain("Tetrad Shot");
    expect(
      attack.find((s) => s.skillName === "Critical Boost")!.weight,
    ).toBeGreaterThan(attack.find((s) => s.skillName === "Opening Shot")!.weight);
    expect(
      attack.find((s) => s.skillName === "Spread/Power Shots")!.weight,
    ).toBeGreaterThan(
      attack.find((s) => s.skillName === "Ballistics")!.weight,
    );
  });

  it("maps HBG Affinity Focus to Pierce + Ballistics", () => {
    const aff = ammoSkillOverlayForGogmaFocus("heavy-bowgun", "affinity");
    expect(aff.map((s) => s.skillName)[0]).toBe("Piercing Shots");
    expect(aff.find((s) => s.skillName === "Ballistics")!.weight).toBeGreaterThan(
      2.5,
    );
  });

  it("maps HBG Element Focus to Opening / Ballistics / Tetrad", () => {
    const element = ammoSkillOverlayForGogmaFocus("heavy-bowgun", "element").map(
      (s) => s.skillName,
    );
    expect(element[0]).toBe("Opening Shot");
    expect(element[1]).toBe("Tetrad Shot");
    expect(element).toContain("Ballistics");
    expect(element).not.toContain("Artillery");
    expect(element).not.toContain("Piercing Shots");
    expect(element).not.toContain("Spread/Power Shots");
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

  it("maps Gunlance Focus to Normal / Long / Wide shelling", () => {
    expect(gunlanceShellForFocus("attack")).toBe("normal");
    expect(gunlanceShellForFocus("affinity")).toBe("long");
    expect(gunlanceShellForFocus("element")).toBe("wide");
    const names = ammoSkillOverlayForGogmaFocus("gunlance", "attack").map(
      (s) => s.skillName,
    );
    expect(names).toEqual(["Artillery", "Load Shells", "Offensive Guard"]);
  });

  it("summarizes Gunlance shelling from mhdb shell fields", () => {
    expect(
      gogmaFocusMechanicSummary({
        kind: "gunlance",
        shell: "normal",
        shellLevel: 3,
        gogmaFocus: "attack",
      }),
    ).toBe("Shelling: Normal Lv3");
  });

  it("maps Long Sword Attack Focus to Crit Boost / Master's Touch / Quick Sheathe", () => {
    const names = ammoSkillOverlayForGogmaFocus("long-sword", "attack").map(
      (s) => s.skillName,
    );
    expect(names).toEqual([
      "Critical Boost",
      "Master's Touch",
      "Quick Sheathe",
    ]);
  });

  it("maps Long Sword Element Focus to Crit Boost / Crit Element / MT / QS / Burst5", () => {
    const overlay = ammoSkillOverlayForGogmaFocus("long-sword", "element");
    expect(overlay.map((s) => s.skillName)).toEqual([
      "Critical Boost",
      "Critical Element",
      "Master's Touch",
      "Quick Sheathe",
      "Burst",
    ]);
    expect(overlay.find((s) => s.skillName === "Burst")?.usefulLevel).toBe(5);
    expect(
      ammoSkillOverlayForGogmaFocus("long-sword", "attack").some(
        (s) => s.skillName === "Burst",
      ),
    ).toBe(false);
  });

  it("maps Dual Blades Element Focus to Crit Boost / Master's Touch / Crit Element", () => {
    const names = ammoSkillOverlayForGogmaFocus("dual-blades", "element").map(
      (s) => s.skillName,
    );
    expect(names).toEqual([
      "Critical Boost",
      "Master's Touch",
      "Critical Element",
    ]);
  });

  it("keeps Dual Blades non-meta Focus on Crit Boost / Master's Touch / Handicraft", () => {
    const names = ammoSkillOverlayForGogmaFocus("dual-blades", "attack").map(
      (s) => s.skillName,
    );
    expect(names).toEqual([
      "Critical Boost",
      "Master's Touch",
      "Handicraft",
    ]);
  });

  it("maps Sword & Shield Focus to Crit Boost / Master's Touch / Offensive Guard", () => {
    const names = ammoSkillOverlayForGogmaFocus("sword-shield", "element").map(
      (s) => s.skillName,
    );
    expect(names).toEqual([
      "Critical Boost",
      "Master's Touch",
      "Offensive Guard",
    ]);
  });
});
