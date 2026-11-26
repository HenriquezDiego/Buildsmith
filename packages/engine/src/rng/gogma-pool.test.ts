import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import {
  listGogmaSkillPool,
  pickBestGogmaPair,
  scoreGogmaSkillActivability,
} from "./gogma-pool.js";

describe("gogma pool", () => {
  const catalog = makeTestCatalog();

  it("lists set/group skills and filters festival names", () => {
    const all = listGogmaSkillPool(catalog);
    expect(all.sets.some((s) => s.id === 102)).toBe(true);

    const filtered = listGogmaSkillPool(catalog, ["festival"]);
    expect(filtered.sets.some((s) => s.id === 102)).toBe(false);
    expect(filtered.sets.some((s) => s.id === 101)).toBe(true);
    expect(filtered.groups.some((s) => s.id === 201)).toBe(true);
  });

  it("prefers set/group rolls that armor can complete with +1 weapon piece", () => {
    // Skill 100 appears on many armor slots; 101 appears on none.
    const set100 = catalog.skills.get(100)!;
    const set101 = catalog.skills.get(101)!;
    expect(
      scoreGogmaSkillActivability(catalog, set100, []),
    ).toBeGreaterThan(scoreGogmaSkillActivability(catalog, set101, []));

    const pair = pickBestGogmaPair(catalog, [], ["festival"]);
    expect(pair?.setSkillId).toBe(100);
    expect(pair?.groupSkillId).toBe(200);
  });
});
