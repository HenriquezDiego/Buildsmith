import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { idealCharmFromTargets, IDEAL_CHARM_SLOTS } from "./ideal-charm.js";
import { optimizeBuild } from "./optimize.js";

describe("idealCharmFromTargets", () => {
  const catalog = makeTestCatalog();

  it("picks top weighted non-set skills and assumed slots", () => {
    const charm = idealCharmFromTargets(catalog, [
      { skillId: 72, weight: 3 },
      { skillId: 3, weight: 2.5 },
      { skillId: 100, weight: 9 },
    ]);
    expect(charm.slots).toEqual(
      IDEAL_CHARM_SLOTS.map((size) => ({ size, kind: "armor" as const })),
    );
    expect(charm.skills).toHaveLength(2);
    expect(charm.skills.map((g) => g.skillId)).toEqual([72, 3]);
    expect(charm.skills.every((g) => g.level >= 1)).toBe(true);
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
