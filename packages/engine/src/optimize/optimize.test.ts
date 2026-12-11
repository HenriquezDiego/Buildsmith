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

  it("prefers a higher-WEX head even when it carries untargeted set/group tags", () => {
    // Mirrors Analytic E.Y.E. (WEX2, clean) vs Arkvulcan γ (WEX3 + Hunger/Soul).
    // Untargeted set baggage must not make the worse WEX piece win.
    const cat = makeTestCatalog();
    const WEX = 57;
    const HUNGER = 901;
    const SOUL = 902;
    cat.skills.set(WEX, {
      id: WEX,
      name: "Weakness Exploit",
      kind: "armor",
      ranks: [
        { level: 1 },
        { level: 2 },
        { level: 3 },
        { level: 4 },
        { level: 5 },
      ],
    });
    cat.skills.set(HUNGER, {
      id: HUNGER,
      name: "Arkveld's Hunger",
      kind: "set",
      ranks: [{ level: 1, setPiecesRequired: 2 }],
    });
    cat.skills.set(SOUL, {
      id: SOUL,
      name: "Lord's Soul",
      kind: "group",
      ranks: [{ level: 1, setPiecesRequired: 3 }],
    });
    cat.armor.clear();
    // Same slots so the decision is WEX3 (+set tags) vs WEX2 (clean).
    cat.armor.set(687, {
      id: 687,
      name: "Analytic E.Y.E. α",
      kind: "head",
      slots: [2, 1],
      skills: [{ skillId: WEX, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(705, {
      id: 705,
      name: "Arkvulcan Helm γ",
      kind: "head",
      slots: [2, 1],
      skills: [
        { skillId: HUNGER, level: 1 },
        { skillId: WEX, level: 3 },
        { skillId: SOUL, level: 1 },
      ],
      armorSetId: null,
      rarity: 8,
    });
    // Fill other slots so optimize can complete a build.
    for (const [id, kind] of [
      [801, "chest"],
      [802, "arms"],
      [803, "waist"],
      [804, "legs"],
    ] as const) {
      cat.armor.set(id, {
        id,
        name: `${kind} filler`,
        kind,
        slots: [1],
        skills: [{ skillId: 72, level: 1 }],
        armorSetId: null,
        rarity: 8,
      });
    }

    const result = optimizeBuild(cat, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "ideal",
      targets: [
        { skillId: WEX, weight: 3.35, usefulLevel: 5 },
        { skillId: 72, weight: 1 },
      ],
      beamPerSlot: 4,
      topN: 1,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        skillPreferences: {
          "Arkveld's Hunger": 4,
          "Lord's Soul": 12,
        },
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds[0]?.build.armor.head).toBe(705);
  });

  it("prefers equal slots+skills without a useless group over Gala+Festival Spirit", () => {
    // Same Coalescence 2 + ②②①: Flex Blast Chest (32) beats Gala (30) because
    // Festival Spirit is excluded junk baggage — scored by group, not a name ban.
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "ideal",
      targets: [
        { skillId: 88, weight: 3 },
        { skillId: 72, weight: 1 },
      ],
      beamPerSlot: 4,
      topN: 3,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds.length).toBeGreaterThan(0);
    expect(result.builds[0]?.build.armor.chest).toBe(32);
    const gala = result.builds.find((r) => r.build.armor.chest === 30);
    if (gala) {
      expect(result.builds[0]!.score).toBeGreaterThan(gala.score);
    }
  });

  it("can still pick Gala when Festival Spirit is an explicit target", () => {
    const cat = makeTestCatalog();
    // Need 3 Festival Spirit pieces to unlock — prove the group is scored, not banned.
    for (const [id, kind] of [
      [33, "arms"],
      [34, "waist"],
    ] as const) {
      cat.armor.set(id, {
        id,
        name: `Festival ${kind}`,
        kind,
        slots: [],
        skills: [
          { skillId: 74, level: 1 },
          { skillId: 88, level: 1 },
        ],
        armorSetId: null,
        rarity: 8,
      });
    }
    const result = optimizeBuild(cat, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "ideal",
      targets: [
        { skillId: 74, weight: 5 },
        { skillId: 88, weight: 2 },
      ],
      beamPerSlot: 5,
      topN: 1,
    });
    expect(result.builds[0]?.build.armor.chest).toBe(30);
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

  it("does not stack Constitution armor when the pin already covers the soft-cap", () => {
    // Charm Con4 + usefulLevel 5 → only +1 needed. Overkill Con4/Con2 pieces
    // must lose to a light Con1 + offense piece.
    const cat = makeTestCatalog();
    const CON = 42;
    cat.skills.set(CON, {
      id: CON,
      name: "Constitution",
      kind: "armor",
      ranks: [
        { level: 1 },
        { level: 2 },
        { level: 3 },
        { level: 4 },
        { level: 5 },
      ],
    });
    // Empty the default armor so the beam only sees this controlled set.
    cat.armor.clear();
    cat.armor.set(201, {
      id: 201,
      name: "Con Overkill Head",
      kind: "head",
      slots: [],
      skills: [{ skillId: CON, level: 4 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(211, {
      id: 211,
      name: "Attack Head",
      kind: "head",
      slots: [2],
      skills: [{ skillId: 72, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(202, {
      id: 202,
      name: "Con Overkill Chest",
      kind: "chest",
      slots: [],
      skills: [{ skillId: CON, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(212, {
      id: 212,
      name: "Attack Chest",
      kind: "chest",
      slots: [2],
      skills: [{ skillId: 72, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(203, {
      id: 203,
      name: "Con Finish Arms",
      kind: "arms",
      slots: [],
      skills: [{ skillId: CON, level: 1 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(213, {
      id: 213,
      name: "Attack Arms",
      kind: "arms",
      slots: [2],
      skills: [{ skillId: 72, level: 1 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(204, {
      id: 204,
      name: "Attack Waist",
      kind: "waist",
      slots: [3, 2],
      skills: [{ skillId: 72, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });
    cat.armor.set(205, {
      id: 205,
      name: "Attack Legs",
      kind: "legs",
      slots: [3, 2],
      skills: [{ skillId: 72, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });

    const result = optimizeBuild(cat, {
      weaponKind: "bow",
      weaponId: 1,
      mode: "pinned",
      targets: [
        { skillId: CON, weight: 2.55, usefulLevel: 5 },
        { skillId: 72, weight: 3 },
      ],
      beamPerSlot: 5,
      topN: 1,
      pins: {
        charm: {
          skills: [{ skillId: CON, level: 4 }],
          slots: [],
        },
      },
    });

    const build = result.builds[0]?.build;
    expect(build).toBeDefined();
    expect(build?.armor.head).not.toBe(201);
    expect(build?.armor.chest).not.toBe(202);
    // Prefer finishing Con (+1) and Attack pieces over dumping Con4+Con2.
    expect(build?.armor.arms).toBe(203);
    const conLevel =
      result.builds[0]?.skills.find((s) => s.skillId === CON)?.level ?? 0;
    expect(conLevel).toBeLessThanOrEqual(5);
    // Armor should not contribute more than ~1 Con beyond the pin.
    const armorCon = [build?.armor.head, build?.armor.chest, build?.armor.arms]
      .map((id) =>
        id === undefined
          ? 0
          : (cat.armor
              .get(id)
              ?.skills.find((g) => g.skillId === CON)?.level ?? 0),
      )
      .reduce((a, b) => a + b, 0);
    expect(armorCon).toBeLessThanOrEqual(1);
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

  it("pinned Gogma mixes set pieces with flex armor (not mono-set)", () => {
    const antivirusId = 999;
    const catalog2 = makeTestCatalog();
    catalog2.skills.set(antivirusId, {
      id: antivirusId,
      name: "Antivirus",
      kind: "armor",
      ranks: [{ level: 1 }, { level: 2 }, { level: 3 }],
    });
    // Flex pieces: strong skills/slots, no set/group — should beat mono-set fillers.
    catalog2.armor.set(15, {
      id: 15,
      name: "Flex Helm",
      kind: "head",
      slots: [3, 2],
      skills: [
        { skillId: 72, level: 2 },
        { skillId: antivirusId, level: 2 },
      ],
      armorSetId: null,
      rarity: 8,
    });
    catalog2.armor.set(16, {
      id: 16,
      name: "Flex Chest",
      kind: "chest",
      slots: [3, 1],
      skills: [
        { skillId: 72, level: 2 },
        { skillId: antivirusId, level: 1 },
      ],
      armorSetId: null,
      rarity: 8,
    });

    const result = optimizeBuild(catalog2, {
      weaponKind: "bow",
      mode: "pinned",
      gogmaFocus: "element",
      targets: [
        { skillId: 72, weight: 3 },
        { skillId: antivirusId, weight: 3.2 },
      ],
      beamPerSlot: 3,
      topN: 1,
      pins: {
        gogma: { setSkillId: 100, groupSkillId: 200 },
      },
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    const build = result.builds[0]?.build;
    expect(build?.pins?.gogma).toEqual({
      setSkillId: 100,
      groupSkillId: 200,
    });
    // Flex wins where it has better skills; set/group only where needed for thresholds.
    expect(build?.armor.head).toBe(15);
    expect(build?.armor.chest).toBe(16);
    const armorIds = Object.values(build?.armor ?? {}).filter(
      (id): id is number => id !== undefined,
    );
    const setPieces = armorIds.filter((id) =>
      catalog2.armor.get(id)?.skills.some((g) => g.skillId === 100),
    ).length;
    const groupPieces = armorIds.filter((id) =>
      catalog2.armor.get(id)?.skills.some((g) => g.skillId === 200),
    ).length;
    // Not mono-set: leave room for flex.
    expect(setPieces).toBeLessThan(armorIds.length);
    // Weapon +1 → need 1 set / 2 group armor pieces for first ranks.
    expect(setPieces).toBeGreaterThanOrEqual(1);
    expect(groupPieces).toBeGreaterThanOrEqual(2);
  });

  it("prefers flex-equivalent head over orphan incomplete set", () => {
    const catalog2 = makeTestCatalog();
    // Festival Set (102) needs 2 pieces — a lone carrier is an orphan.
    catalog2.armor.set(30, {
      id: 30,
      name: "Orphan Helm",
      kind: "head",
      slots: [1],
      skills: [
        { skillId: 72, level: 2 },
        { skillId: 102, level: 1 },
      ],
      armorSetId: 99,
      rarity: 8,
    });
    catalog2.armor.set(31, {
      id: 31,
      name: "Clean Flex Helm",
      kind: "head",
      slots: [1],
      skills: [{ skillId: 72, level: 2 }],
      armorSetId: null,
      rarity: 8,
    });

    const result = optimizeBuild(catalog2, {
      weaponKind: "bow",
      mode: "ideal",
      gogmaFocus: "element",
      targets: [{ skillId: 72, weight: 3 }],
      beamPerSlot: 4,
      topN: 1,
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds[0]?.build.armor.head).toBe(31);
  });

  it("pinned Gogma skills force a Gogma weapon (not craftable / base Artian)", () => {
    const result = optimizeBuild(catalog, {
      weaponKind: "bow",
      mode: "pinned",
      gogmaFocus: "element",
      targets: [{ skillId: 72, weight: 1 }],
      beamPerSlot: 3,
      topN: 3,
      pins: {
        gogma: { setSkillId: 100, groupSkillId: 200 },
      },
      gogmaRng: {
        setPoolSize: 21,
        groupPoolSize: 15,
        excludeNameSubstrings: ["festival"],
        attribution: { tag: "NO_VERIFICADO", source: "test" },
      },
    });
    expect(result.builds.length).toBeGreaterThan(0);
    for (const row of result.builds) {
      const weapon = catalog.weapons.get(row.build.weaponId);
      expect(weapon?.isGogma).toBe(true);
      expect(weapon?.gogmaFocus).toBe("element");
      expect(row.build.pins?.gogma).toEqual({
        setSkillId: 100,
        groupSkillId: 200,
      });
      // Must not pick craftable Test Bow (1) or base Artian (4).
      expect(row.build.weaponId).not.toBe(1);
      expect(row.build.weaponId).not.toBe(4);
    }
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
        {
          id: 6,
          name: "Auguring Omen",
          kind: "gunlance",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: -10,
          shell: "normal",
          shellLevel: 3,
        },
        {
          id: 7,
          name: "Auguring Omen",
          kind: "gunlance",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: 15,
          shell: "long",
          shellLevel: 3,
        },
        {
          id: 8,
          name: "Auguring Omen",
          kind: "gunlance",
          slots: [3, 3, 3],
          skills: [],
          series: null,
          rarity: 8,
          affinity: 0,
          shell: "wide",
          shellLevel: 3,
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
    expect(catalog.weapons.get(6)?.isGogma).toBe(true);
    expect(catalog.weapons.get(6)?.gogmaFocus).toBe("attack");
    expect(catalog.weapons.get(6)?.shell).toBe("normal");
    expect(catalog.weapons.get(6)?.shellLevel).toBe(3);
    expect(catalog.weapons.get(7)?.gogmaFocus).toBe("affinity");
    expect(catalog.weapons.get(7)?.shell).toBe("long");
    expect(catalog.weapons.get(8)?.gogmaFocus).toBe("element");
    expect(catalog.weapons.get(8)?.shell).toBe("wide");
  });
});
