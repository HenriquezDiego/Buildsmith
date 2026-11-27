import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import {
  baseSkillLevels,
  greedyFillDecorations,
  packDecorationsForBuild,
} from "./decorations.js";

describe("greedyFillDecorations", () => {
  const catalog = makeTestCatalog();

  it("only places jewels with positive objective score", () => {
    const filled = greedyFillDecorations(
      [3, 2, 1],
      catalog,
      "weapon",
      (id) => (id === 50 || id === 51 ? 2 : 0),
    );
    expect(filled.length).toBeGreaterThan(0);
    expect(filled.every((id) => id === 50 || id === 51)).toBe(true);
  });

  it("leaves slots empty in legacy helper when score is always 0", () => {
    const filled = greedyFillDecorations([2, 1], catalog, "armor", () => 0);
    expect(filled).toEqual([]);
  });
});

describe("packDecorationsForBuild", () => {
  const catalog = makeTestCatalog();

  it("does not overcap a target skill", () => {
    const levels = baseSkillLevels([{ skillId: 72, level: 4 }], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "weapon", size: 3 },
        { owner: "weapon", size: 3 },
        { owner: "weapon", size: 3 },
      ],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.weaponDecorationIds.length).toBe(1);
    expect(levels.get(72)).toBe(5);
  });

  it("soft-fills armor holes when targets are weapon-only", () => {
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [{ owner: "head", size: 1 }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.armorDecorationIds.head).toEqual([60]);
    expect(levels.get(3)).toBe(1);
  });

  it("does not soft-fill armor when the only armor skill is already capped", () => {
    const levels = baseSkillLevels([{ skillId: 3, level: 5 }], catalog);
    const packed = packDecorationsForBuild(
      [{ owner: "head", size: 1 }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.armorDecorationIds.head).toEqual([]);
  });

  it("does not gem past usefulLevel soft-cap (e.g. Con 3)", () => {
    // Attack Boost (72) stands in: already at soft-cap 3, jewels must not push to 5.
    const levels = baseSkillLevels([{ skillId: 72, level: 3 }], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "weapon", size: 3 },
        { owner: "weapon", size: 3 },
        { owner: "weapon", size: 3 },
      ],
      levels,
      catalog,
      [{ skillId: 72, weight: 2.4, usefulLevel: 3 }],
    );
    expect(packed.weaponDecorationIds).toEqual([]);
    expect(levels.get(72)).toBe(3);
  });

  it("reserves armor holes for comfort instead of stuffing DPS targets", () => {
    // Only armor deco in fixture is Tenderizer (skill 3). With reserve=1 and
    // no comfort decos in the mini catalog, the reserved hole stays empty.
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "weapon", size: 1 },
        { owner: "head", size: 1 },
      ],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
      { reserveComfortSlots: 1 },
    );
    // Head reserved for comfort — fixture has no comfort jewel, so empty.
    expect(packed.armorDecorationIds.head).toEqual([]);
    // Weapon still packs Attack jewel for the target.
    expect(packed.weaponDecorationIds.length).toBeGreaterThan(0);
  });
});
