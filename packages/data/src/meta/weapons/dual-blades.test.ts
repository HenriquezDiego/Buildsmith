import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { DUAL_BLADES } from "./dual-blades.js";

/** Dual Blades expectations (Wilds Dual Blades Guide v1.041, FAQ §7.6). */

const priority = () => weaponSkillPriorityFor("dual-blades")!;
const pack = () => weaponExpertPackFor("dual-blades")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;

describe("dual blades lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(DUAL_BLADES.priority);
    expect(pack()).toBe(DUAL_BLADES.pack);
    expect(priority().attribution.source).toMatch(/Dual Blades Guide|Eternal Cusp/);
  });
});

describe("dual blades baseline priorities", () => {
  it("puts the weapon gems first and caps the usual levels", () => {
    expect(by("Critical Boost").rank).toBe(1);
    expect(by("Master's Touch").rank).toBe(2);
    expect(by("Master's Touch").usefulLevel).toBe(1);
    expect(by("Burst").usefulLevel).toBe(5);
    expect(by("Counterstrike").usefulLevel).toBe(3);
    expect(by("Critical Boost").weight).toBeGreaterThan(by("Attack Boost").weight);
  });

  it("follows the FAQ order: AR1 → WEX → CS → Agitator, with Burst on top", () => {
    expect(by("Burst").weight).toBeGreaterThan(by("Adrenaline Rush").weight);
    expect(by("Adrenaline Rush").weight).toBeGreaterThan(by("Weakness Exploit").weight);
    expect(by("Weakness Exploit").weight).toBeGreaterThan(by("Counterstrike").weight);
    expect(by("Counterstrike").weight).toBeGreaterThan(by("Agitator").weight);
  });

  it("treats Critical Eye 3 as meta and Focus / Power Prolonger as comfort only", () => {
    expect(by("Critical Eye").weight).toBeGreaterThan(by("Critical Element").weight);
    expect(by("Critical Element").weight).toBeGreaterThan(by("Power Prolonger").weight);
    for (const name of ["Power Prolonger", "Focus"]) {
      expect(by(name).role, name).toBe("comfort");
      expect(by(name).usefulLevel, name).toBe(3);
    }
  });

  it("keeps Coalescence near-worthless without Black Eclipse", () => {
    expect(by("Coalescence").weight).toBeLessThan(1.2);
  });

  it("documents its sources in the notes", () => {
    const attribution = priority().attribution;
    expect(attribution.tag).toBe("NO_VERIFICADO");
    if (attribution.tag === "NO_VERIFICADO") {
      expect(attribution.notes).toMatch(/Element Focus|Lord's Soul|Max Might/);
    }
  });
});

describe("dual blades expert pack", () => {
  it("prefers Element Focus with Gore + Lord's Soul", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.preferredSets).toEqual(
      expect.arrayContaining(["Gore Magala's Tyranny", "Gogmapocalypse"]),
    );
    expect(p.preferredGroups).toContain("Lord's Soul");
    expect(p.gogmaSkillPreferences["Gore Magala's Tyranny"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Gogmapocalypse"]!,
    );
  });

  it("keeps Maximum Might and Evade Extender out of the DPS build", () => {
    expect(pack().dpsNeverSkills).toEqual(
      expect.arrayContaining(["Maximum Might", "Evade Extender"]),
    );
    const ref = pack().referenceBuilds.find((r) => r.id === "db-ele")!;
    expect(ref.mustExclude).toEqual(
      expect.arrayContaining(["Maximum Might", "Evade Extender"]),
    );
  });
});
