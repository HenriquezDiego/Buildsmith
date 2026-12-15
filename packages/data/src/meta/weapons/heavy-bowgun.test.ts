import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { HEAVY_BOWGUN } from "./heavy-bowgun.js";

/** Heavy Bowgun expectations (MHGH HBG Guide v1.4.5 §1.1, Mobalytics TU4). */

const priority = () => weaponSkillPriorityFor("heavy-bowgun")!;
const pack = () => weaponExpertPackFor("heavy-bowgun")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;
const has = (name: string) =>
  priority().priorities.some((x) => x.skillName === name);

describe("heavy bowgun lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(HEAVY_BOWGUN.priority);
    expect(pack()).toBe(HEAVY_BOWGUN.pack);
    expect(priority().attribution.source).toMatch(
      /Heavy Bowgun|17atnsKzYrQlEy_70Z2zzlEBJrN3OtiTYurKCHzMLIn8/,
    );
  });
});

describe("heavy bowgun baseline priorities", () => {
  it("aligns HBG TU4 universal DPS (Agitator/Peak first; ignition only via overlay)", () => {
    expect(
      priority()
        .priorities.filter((p) => p.role !== "element")
        .sort((a, b) => a.rank - b.rank)[0]?.skillName,
    ).toBe("Agitator");
    expect(by("Coalescence").weight).toBeGreaterThan(by("Agitator").weight);
    expect(by("Coalescence").role).toBe("element");
    expect(by("Peak Performance").usefulLevel).toBe(5);
    expect(by("Burst").usefulLevel).toBe(1);
    expect(by("Ballistics").usefulLevel).toBe(3);
    expect(by("Tetrad Shot").usefulLevel).toBe(1);
    expect(by("Agitator").weight).toBeGreaterThan(by("Weakness Exploit").weight);
  });

  it("keeps Wyvernblast and comfort skills out of the baseline", () => {
    // Artillery / Special Ammo Boost / Focus come only from the special-ammo
    // overlay; Constitution is comfort, never an HBG DPS pick.
    for (const name of ["Artillery", "Special Ammo Boost", "Focus", "Constitution"]) {
      expect(has(name), name).toBe(false);
    }
  });

  it("treats Offensive Guard as an elemental-table skill capped at 3", () => {
    expect(by("Offensive Guard").role).toBe("element");
    expect(by("Offensive Guard").usefulLevel).toBe(3);
  });
});

describe("heavy bowgun expert pack (MHGH guide)", () => {
  it("prefers Element Focus with Gore + Gog + Lord's Soul", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Artillery).toBe(3);
    expect(p.softCaps["Special Ammo Boost"]).toBe(2);
    expect(p.softCaps.Counterstrike).toBe(3);
    expect(p.softCaps["Offensive Guard"]).toBe(3);
    expect(p.preferredSets).toEqual(
      expect.arrayContaining(["Gore Magala's Tyranny", "Gogmapocalypse"]),
    );
    expect(p.preferredGroups).toContain("Lord's Soul");
  });

  it("documents blast and counter reference builds", () => {
    const ids = pack().referenceBuilds.map((r) => r.id);
    expect(ids).toContain("hbg-wyvernblast");
    expect(ids).toContain("hbg-wyverncounter");
    expect(ids).toContain("hbg-spread-none");
    expect(ids).toContain("hbg-ele");
  });

  it("keeps Constitution out of DPS but leaves Counterstrike for blast/counter", () => {
    expect(pack().dpsNeverSkills).toContain("Constitution");
    expect(pack().dpsNeverSkills).not.toContain("Counterstrike");
  });
});
