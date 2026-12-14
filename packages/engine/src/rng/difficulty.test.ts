import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import { estimateBuildDifficulty, resolveGogmaPoolSizes } from "./difficulty.js";
import { applyTranscendence } from "./transcendence.js";

describe("estimateBuildDifficulty", () => {
  const catalog = makeTestCatalog();

  it("reports gogma exact-pair odds as NO_VERIFICADO profile math", () => {
    const base = makeTestCatalog();
    const weapons = new Map(base.weapons);
    weapons.set(99, {
      id: 99,
      name: "Gogma Test",
      kind: "bow",
      slots: [3, 3, 3],
      skills: [],
      isArtian: true,
      isGogma: true,
      seriesId: null,
    });
    const artianCatalog = { ...base, weapons };
    const diff = estimateBuildDifficulty(
      {
        weaponId: 99,
        armor: {},
        weaponDecorationIds: [],
        armorDecorationIds: {},
      },
      artianCatalog,
      {
        gogma: {
          setPoolSize: 21,
          groupPoolSize: 15,
          attribution: {
            tag: "NO_VERIFICADO",
            source: "test",
          },
        },
      },
    );
    expect(diff.usesUnpinnedArtian).toBe(true);
    expect(diff.gogma?.exactPairProbability).toBeCloseTo(1 / 315, 10);
    expect(diff.gogma?.attribution.tag).toBe("NO_VERIFICADO");
  });

  it("does not invent transcendence slots when entries and rule are absent", () => {
    const { applied, catalog: next } = applyTranscendence(catalog, []);
    expect(applied).toBe(false);
    expect(next.armor.get(10)?.slots).toEqual(catalog.armor.get(10)?.slots);
  });
});

describe("resolveGogmaPoolSizes", () => {
  it("prefers catalog set/group counts when present", () => {
    const catalog = makeTestCatalog();
    const pools = resolveGogmaPoolSizes(catalog, {
      setPoolSize: 21,
      groupPoolSize: 15,
      attribution: { tag: "NO_VERIFICADO", source: "x" },
    });
    expect(pools.setPoolSize).toBe(3);
    // Fixture groups: Target Group, Test Group, Festival Spirit.
    expect(pools.groupPoolSize).toBe(3);
  });
});
