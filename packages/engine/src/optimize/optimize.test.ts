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

  it("ideal Artian picks activatable Gogma pair and matching armor pieces", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 3,
      mode: "ideal",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 1,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: {
          tag: "NO_VERIFICADO",
          source: "test",
        },
      },
    });
    const build = result.builds[0]?.build;
    expect(build?.weaponId).toBe(3);
    // Prefer set/group that armor can complete (100/200), not orphan 101/201.
    expect(build?.pins?.gogma).toEqual({
      setSkillId: 100,
      groupSkillId: 200,
    });
    // Weapon + matching armor unlocks set 100 (Lv1 at 2pcs, Lv2 at 4pcs).
    expect(
      result.builds[0]?.skills.find((s) => s.skillId === 100)?.level ?? 0,
    ).toBeGreaterThanOrEqual(1);
    const armorIds = Object.values(build?.armor ?? {});
    const matchingSetPieces = armorIds.filter((id) =>
      catalog.armor.get(id!)?.skills.some((g) => g.skillId === 100),
    );
    expect(matchingSetPieces.length).toBeGreaterThanOrEqual(1);
  });

  it("ideal mode does not use early-rarity Artian candidates", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      mode: "ideal",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 5,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds.every((b) => b.build.weaponId !== 2)).toBe(true);
  });

  it("pinned mode keeps user Gogma pins and does not re-roll", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 3,
      mode: "pinned",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 1,
      pins: {
        gogma: { setSkillId: 100, groupSkillId: 200 },
      },
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds[0]?.build.pins?.gogma).toEqual({
      setSkillId: 100,
      groupSkillId: 200,
    });
  });

  it("ideal mode prefers Gogma finals over base Artian R8", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      mode: "ideal",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 5,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    const ids = result.builds.map((b) => b.build.weaponId);
    expect(ids.every((id) => id !== 4)).toBe(true);
    expect(ids.some((id) => id === 3)).toBe(true);
  });

  it("ideal mode respects gogmaFocus filter (attack → close-range row)", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      mode: "ideal",
      gogmaFocus: "attack",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 3,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    const ids = result.builds.map((b) => b.build.weaponId);
    expect(ids.every((id) => id === 5 || id === 1)).toBe(true);
    expect(ids).toContain(5);
  });

  it("attaches ideal reinforcements on Gogma weapons", () => {
    const reinforcements = [
      { kind: "attack" as const, tier: "EX" as const },
      { kind: "attack" as const, tier: "EX" as const },
      { kind: "attack" as const, tier: "III" as const },
      { kind: "element" as const, tier: "EX" as const },
      { kind: "element" as const, tier: "EX" as const },
    ];
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 3,
      mode: "ideal",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 2,
      topN: 1,
      idealReinforcements: reinforcements,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds[0]?.build.pins?.reinforcements).toEqual(
      reinforcements,
    );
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
        {
          id: 2,
          name: "Angelbein",
          kind: "bow",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: 5,
        },
        {
          id: 3,
          name: "Calamitous Angel",
          kind: "bow",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: -10,
          coatings: ["close-range"],
        },
        {
          id: 4,
          name: "Calamitous Angel",
          kind: "bow",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: 15,
          coatings: ["power"],
        },
        {
          id: 5,
          name: "Calamitous Angel",
          kind: "bow",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: 0,
          coatings: ["pierce"],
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
    expect(catalog.weapons.get(2)?.isArtian).toBe(true);
    expect(catalog.weapons.get(2)?.isGogma).toBeUndefined();
    expect(catalog.weapons.get(3)?.isGogma).toBe(true);
    expect(catalog.weapons.get(3)?.gogmaFocus).toBe("attack");
    expect(catalog.weapons.get(3)?.coatings).toEqual(["close-range"]);
    expect(catalog.weapons.get(4)?.gogmaFocus).toBe("affinity");
    expect(catalog.weapons.get(5)?.gogmaFocus).toBe("element");
    expect(catalog.weapons.get(5)?.coatings).toEqual(["pierce"]);
  });
});
