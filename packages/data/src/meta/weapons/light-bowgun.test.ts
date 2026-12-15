import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { LIGHT_BOWGUN } from "./light-bowgun.js";

/** Light Bowgun expectations (MHGH LBG Guide v1.4.5 §1.1, Mobalytics TU4). */

const priority = () => weaponSkillPriorityFor("light-bowgun")!;
const pack = () => weaponExpertPackFor("light-bowgun")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;

describe("light bowgun lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(LIGHT_BOWGUN.priority);
    expect(pack()).toBe(LIGHT_BOWGUN.pack);
    expect(priority().attribution.source).toMatch(
      /Light Bowgun|1Mm7rOM0V7VLsOHlXW5zO8uD5ht5rhlVeVNLn3cdDXy8/,
    );
  });
});

describe("light bowgun baseline priorities", () => {
  it("prioritizes Coalescence/Crit Element package and RF loop skills", () => {
    expect(by("Coalescence").role).toBe("element");
    expect(by("Coalescence").usefulLevel).toBe(3);
    expect(by("Critical Element").usefulLevel).toBe(3);
    expect(by("Coalescence").weight).toBeGreaterThan(by("Agitator").weight);
    expect(by("Maximum Might").usefulLevel).toBe(3);
    expect(by("Burst").usefulLevel).toBe(1);
    expect(by("Opening Shot").usefulLevel).toBe(3);
    expect(by("Focus").usefulLevel).toBe(3);
    expect(by("Ballistics").usefulLevel).toBe(3);
    expect(by("Tetrad Shot").usefulLevel).toBe(1);
    expect(by("Opening Shot").weight).toBeGreaterThan(by("Attack Boost").weight);
    // The guide: "Focus is the lowest priority of the skills on the weapon".
    for (const other of ["Opening Shot", "Ballistics", "Tetrad Shot", "Rapid Fire Up"]) {
      expect(by(other).weight, other).toBeGreaterThan(by("Focus").weight);
    }
    expect(by("Peak Performance").weight).toBeGreaterThan(
      by("Weakness Exploit").weight,
    );
    expect(by("Adrenaline Rush").usefulLevel).toBe(2);
  });

  it("keeps Counterstrike out of DPS: LBG can only trigger it by getting hit", () => {
    expect(by("Counterstrike").role).toBe("filler");
    expect(by("Counterstrike").weight).toBeLessThan(1);
  });
});

describe("light bowgun expert pack (MHGH guide)", () => {
  it("prefers Element Focus with Gore + Gogmapocalypse", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Coalescence).toBe(3);
    expect(p.softCaps["Critical Element"]).toBe(3);
    expect(p.softCaps["Tetrad Shot"]).toBe(1);
    expect(p.softCaps.Focus).toBe(3);
    expect(p.gogmaSkillPreferences["Gore Magala's Tyranny"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Lord's Soul"]!,
    );
    expect(p.preferredSets).toEqual(
      expect.arrayContaining(["Gore Magala's Tyranny", "Gogmapocalypse"]),
    );
  });

  it("keeps Constitution / Counterstrike / Artillery out of DPS", () => {
    for (const name of ["Constitution", "Counterstrike", "Artillery"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
  });
});
