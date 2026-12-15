import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";

/** Gunlance expectations (Priam GL Meta, Mobalytics / Game8 / HunterSaga TU4). */

const priority = () => weaponSkillPriorityFor("gunlance")!;
const pack = () => weaponExpertPackFor("gunlance")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;
const has = (name: string) =>
  priority().priorities.some((x) => x.skillName === name);

describe("gunlance sources", () => {
  it("cites the guide it was built from", () => {
    expect(priority().attribution.source).toMatch(/Priam|Gunlance Meta/);
  });
});

describe("gunlance baseline priorities", () => {
  it("prioritizes Artillery, Load Shells, and Offensive Guard", () => {
    expect(by("Artillery").rank).toBe(1);
    expect(by("Load Shells").usefulLevel).toBe(2);
    expect(by("Offensive Guard").usefulLevel).toBe(3);
    expect(by("Burst").usefulLevel).toBe(5);
    expect(by("Artillery").weight).toBeGreaterThan(by("Attack Boost").weight);
  });

  it("is a raw weapon: no Critical Element or Coalescence rows", () => {
    expect(has("Critical Element")).toBe(false);
    expect(has("Coalescence")).toBe(false);
  });

  it("keeps Earplugs 2 right after Counterstrike (blocks roar interrupts)", () => {
    expect(by("Earplugs").usefulLevel).toBe(2);
    expect(by("Earplugs").rank).toBe(by("Counterstrike").rank + 1);
  });
});

describe("gunlance expert pack", () => {
  it("floors Artillery 3 and Load Shells 2 and soft-caps the shelling skills", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("attack");
    expect(p.minLevels).toEqual({ Artillery: 3, "Load Shells": 2 });
    expect(p.softCaps.Artillery).toBe(3);
    expect(p.softCaps["Load Shells"]).toBe(2);
    expect(p.softCaps["Offensive Guard"]).toBe(3);
    expect(p.softCaps.Burst).toBe(5);
  });

  it("gems Element Attack 1 only when an element is selected", () => {
    expect(pack().elementAttack).toMatchObject({
      usefulLevel: 1,
      withoutElementSkills: true,
    });
  });

  it("prefers Ebony + Nu Udra + Gogma + Lord's Soul and shelling refs", () => {
    const p = pack();
    expect(p.preferredSets).toEqual(
      expect.arrayContaining([
        "Ebony Odogaron's Power",
        "Nu Udra's Mutiny",
        "Gogmapocalypse",
      ]),
    );
    expect(p.gogmaSkillPreferences["Ebony Odogaron's Power"]).toBe(12);
    expect(p.preferredGroups).toContain("Lord's Soul");
    const ref = p.referenceBuilds.find((r) => r.id === "gl-shelling")!;
    expect(ref.mustInclude).toEqual(
      expect.arrayContaining(["Artillery", "Load Shells", "Offensive Guard"]),
    );
    expect(ref.mustExclude).toEqual(
      expect.arrayContaining(["Critical Element", "Coalescence"]),
    );
    expect(p.referenceBuilds.some((r) => r.id === "gl-ebony-burst")).toBe(true);
  });
});
