import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import {
  gogmaThresholdBonus,
  listGogmaSkillPool,
  pickBestGogmaPair,
  pickTopGogmaPairs,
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
    const set100 = catalog.skills.get(100)!;
    const set101 = catalog.skills.get(101)!;
    expect(
      scoreGogmaSkillActivability(catalog, set100, []),
    ).toBeGreaterThan(scoreGogmaSkillActivability(catalog, set101, []));

    const pair = pickBestGogmaPair(catalog, [], ["festival"]);
    expect(pair?.setSkillId).toBe(100);
    expect(pair?.groupSkillId).toBe(200);
  });

  it("ranks curated meta preferences above equal activability", () => {
    const prefs = {
      "Target Set Bonus": 12,
      "Test Set Bonus": 1,
      "Target Group": 12,
      "Test Group": 1,
    };
    // 101/201 have no armor → unreachable; with prefs still low.
    // 100/200 are activable; bump 100 via renaming prefs to exact fixture names.
    const prefsActivatable = {
      "Test Set Bonus": 12,
      "Target Set Bonus": 8,
      "Test Group": 12,
      "Target Group": 5,
    };
    const pair = pickBestGogmaPair(
      catalog,
      [],
      ["festival"],
      prefsActivatable,
    );
    expect(pair).toEqual({ setSkillId: 100, groupSkillId: 200 });

    const top = pickTopGogmaPairs(catalog, [], ["festival"], 2, 2, prefs);
    expect(top.length).toBeGreaterThan(0);
    // Unreachable high-meta (101) should not outrank activable 100 without armor.
    expect(top[0]?.setSkillId).toBe(100);
  });

  it("rewards unlocking thresholds and penalizes mono-stacking past max", () => {
    const gogma = { setSkillId: 100, groupSkillId: 200 };
    // Weapon +1: 1 set armor → set rank1 (need 2); 2 group armor → group (need 3).
    const justEnough = gogmaThresholdBonus(catalog, gogma, 1, 2);
    const mono = gogmaThresholdBonus(catalog, gogma, 5, 5);
    expect(justEnough).toBeGreaterThan(0);
    expect(justEnough).toBeGreaterThan(mono);
  });
});
