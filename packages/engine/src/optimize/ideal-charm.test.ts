import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { idealCharmFromTargets, IDEAL_CHARM_SLOTS } from "./ideal-charm.js";
import { optimizeBuild } from "./optimize.js";

describe("idealCharmFromTargets", () => {
  const catalog = makeTestCatalog();

  it("picks top weighted non-set skills and assumed armor slots (②①)", () => {
    const charm = idealCharmFromTargets(catalog, [
      { skillId: 72, weight: 3 },
      { skillId: 3, weight: 2.5 },
      { skillId: 100, weight: 9 },
    ]);
    expect(IDEAL_CHARM_SLOTS).toEqual([2, 1]);
    expect(charm.slots).toEqual([
      { size: 2, kind: "armor" },
      { size: 1, kind: "armor" },
    ]);
    expect(charm.skills).toHaveLength(2);
    expect(charm.skills.map((g) => g.skillId)).toEqual([72, 3]);
    expect(charm.skills.every((g) => g.level >= 1)).toBe(true);
  });

  it("never rolls Peak Performance above jewel-based RNG max (not usefulLevel 5)", () => {
    catalog.skills.set(41, {
      id: 41,
      name: "Peak Performance",
      kind: "armor",
      ranks: [
        { level: 1 },
        { level: 2 },
        { level: 3 },
        { level: 4 },
        { level: 5 },
      ],
    });
    catalog.decorations.set(80, {
      id: 80,
      name: "Peak Jewel [2]",
      slot: 2,
      kind: "armor",
      skills: [{ skillId: 41, level: 1 }],
    });

    const charm = idealCharmFromTargets(catalog, [
      { skillId: 41, weight: 9, usefulLevel: 5 },
      { skillId: 72, weight: 3 },
    ]);

    // Skill 1 must be weapon (Attack), Peak only as later innate ≤ Lv2.
    expect(charm.skills[0]).toEqual({ skillId: 72, level: 3 });
    expect(charm.skills[1]).toEqual({ skillId: 41, level: 2 });
  });

  it("ideal optimize uses synthetic charm skills in the build", () => {
    const targets = [
      { skillId: 72, weight: 3 },
      { skillId: 3, weight: 2 },
    ];
    const charm = idealCharmFromTargets(catalog, targets);
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      mode: "ideal",
      targets,
      beamPerSlot: 2,
      topN: 1,
      pins: { charm },
      gogmaFocus: "element",
    });
    const build = result.builds[0]?.build;
    expect(build?.pins?.charm?.skills).toEqual(charm.skills);
    expect(build?.pins?.charm?.slots).toEqual(charm.slots);
    const skills = result.builds[0]?.skills ?? [];
    expect(skills.some((s) => s.skillId === 72 && s.level > 0)).toBe(true);
  });
});
