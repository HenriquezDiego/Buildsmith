import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { catalogFromSnapshot } from "../catalog/from-snapshot.js";
import { optimizeBuild } from "./optimize.js";

describe("optimizeBuild", () => {
  const catalog = makeTestCatalog();

  it("returns skill-weighted builds for bow (not damage)", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "ideal",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 4,
      topN: 3,
    });
    expect(result.objective).toBe("weighted-skills");
    expect(result.builds.length).toBeGreaterThan(0);
    expect(result.builds[0]?.score).toBeGreaterThan(0);
  });

  it("respects pinned charm and reports marginal gain", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "pinned",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 4,
      topN: 1,
      pins: {
        charm: {
          skills: [{ skillId: 72, level: 1 }],
          slots: [],
        },
      },
    });
    expect(result.builds[0]?.build.pins?.charm).toBeDefined();
    expect(result.marginal?.some((m) => m.pin === "charm")).toBe(true);
  });
});

describe("catalogFromSnapshot", () => {
  it("maps mhdb-shaped payload into engine catalog", () => {
    const catalog = catalogFromSnapshot({
      skills: [
        {
          id: 72,
          name: "Attack Boost",
          kind: "weapon",
          ranks: [{ level: 1 }, { level: 2 }],
        },
      ],
      weapons: [
        {
          id: 1,
          name: "Bow",
          kind: "bow",
          slots: [1],
          skills: [],
          series: { id: 1 },
        },
      ],
      armor: [
        {
          id: 10,
          name: "Helm",
          kind: "head",
          slots: [],
          skills: [{ level: 1, skill: { id: 72 } }],
          armorSet: { id: 1 },
        },
      ],
      decorations: [
        {
          id: 50,
          name: "Jewel",
          slot: 1,
          kind: "weapon",
          skills: [{ level: 1, skill: { id: 72 } }],
        },
      ],
      charms: [
        {
          id: 70,
          ranks: [
            {
              name: "Attack Charm",
              level: 1,
              skills: [{ level: 1, skill: { id: 72 } }],
            },
          ],
        },
      ],
    });
    expect(catalog.skills.get(72)?.name).toBe("Attack Boost");
    expect(catalog.armor.get(10)?.skills[0]?.skillId).toBe(72);
  });
});
