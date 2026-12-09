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
        { owner: "weapon", size: 3, kind: "weapon" },
        { owner: "weapon", size: 3, kind: "weapon" },
        { owner: "weapon", size: 3, kind: "weapon" },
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
      [{ owner: "head", size: 1, kind: "armor" }],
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
      [{ owner: "head", size: 1, kind: "armor" }],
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
        { owner: "weapon", size: 3, kind: "weapon" },
        { owner: "weapon", size: 3, kind: "weapon" },
        { owner: "weapon", size: 3, kind: "weapon" },
      ],
      levels,
      catalog,
      [{ skillId: 72, weight: 2.4, usefulLevel: 3 }],
    );
    expect(packed.weaponDecorationIds).toEqual([]);
    expect(levels.get(72)).toBe(3);
  });

  it("leaves leftover holes empty when combat soft-fill is exhausted", () => {
    // All whitelist combat skills in the fixture are capped — do not stuff QoL
    // unless fillLeftoverWithComfort is on (fixture has no comfort jewel).
    const levels = baseSkillLevels(
      [
        { skillId: 72, level: 5 },
        { skillId: 3, level: 5 },
      ],
      catalog,
    );
    const packed = packDecorationsForBuild(
      [{ owner: "head", size: 1, kind: "armor" }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.armorDecorationIds.head).toEqual([]);
    expect(packed.comfortDecorationIds).toEqual([]);
  });

  it("marks leftover holes as comfort when fillLeftoverWithComfort is set", () => {
    const levels = baseSkillLevels(
      [
        { skillId: 72, level: 5 },
        { skillId: 3, level: 5 },
      ],
      catalog,
    );
    const packed = packDecorationsForBuild(
      [{ owner: "head", size: 1, kind: "armor" }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
      { fillLeftoverWithComfort: true },
    );
    expect(packed.armorDecorationIds.head).toEqual([61]);
    expect(packed.comfortDecorationIds).toEqual([61]);
    expect(levels.get(40)).toBe(1);
  });

  it("reserves armor holes for comfort instead of stuffing DPS targets", () => {
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "weapon", size: 1, kind: "weapon" },
        { owner: "head", size: 1, kind: "armor" },
      ],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
      { reserveComfortSlots: 1 },
    );
    // Head reserved → Earplugs comfort jewel (not Tenderizer DPS soft-fill).
    expect(packed.armorDecorationIds.head).toEqual([61]);
    expect(packed.comfortDecorationIds).toEqual([61]);
    // Weapon still packs Attack jewel for the target.
    expect(packed.weaponDecorationIds.length).toBeGreaterThan(0);
  });

  it("packs weapon jewels into charm weapon holes and armor into armor holes", () => {
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "charm", size: 1, kind: "weapon" },
        { owner: "charm", size: 1, kind: "armor" },
      ],
      levels,
      catalog,
      [
        { skillId: 72, weight: 2 },
        { skillId: 3, weight: 1.5 },
      ],
    );
    expect(packed.charmDecorationIds).toHaveLength(2);
    const kinds = packed.charmDecorationIds.map(
      (id) => catalog.decorations.get(id)?.kind,
    );
    expect(kinds).toContain("weapon");
    expect(kinds).toContain("armor");
  });

  it("puts a ① jewel in a ① hole instead of wasting a ② hole", () => {
    // Tenderizer [1] → Crit Eye. Prefer head① over chest②.
    // usefulLevel 1 so soft-fill does not stack a second ① into the ②.
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [
        { owner: "chest", size: 2, kind: "armor" },
        { owner: "head", size: 1, kind: "armor" },
      ],
      levels,
      catalog,
      [{ skillId: 3, weight: 2, usefulLevel: 1 }],
    );
    expect(packed.armorDecorationIds.head).toEqual([60]);
    expect(packed.armorDecorationIds.chest ?? []).not.toContain(60);
  });

  it("prefers an exact-fit ② jewel over a ① in a ② hole when scores tie-break", () => {
    // Attack Jewel [2] and [1] both raise Attack Boost; ② hole should take [2].
    const levels = baseSkillLevels([], catalog);
    const packed = packDecorationsForBuild(
      [{ owner: "weapon", size: 2, kind: "weapon" }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.weaponDecorationIds).toEqual([51]);
  });

  it("prefers any exact-fit jewel over a higher-scoring underfill in a ② hole", () => {
    // Crit Eye only has Tenderizer① (high weight). Attack gets an armor ② jewel (low weight).
    // Charm ② must take the exact ② — not waste the hole on Tenderizer①.
    catalog.decorations.set(90, {
      id: 90,
      name: "Attack Armor Jewel [2]",
      slot: 2,
      kind: "armor",
      skills: [{ skillId: 72, level: 1 }],
    });
    const packed = packDecorationsForBuild(
      [{ owner: "charm", size: 2, kind: "armor" }],
      baseSkillLevels([], catalog),
      catalog,
      [
        { skillId: 3, weight: 9 },
        { skillId: 72, weight: 1 },
      ],
    );
    expect(packed.charmDecorationIds).toEqual([90]);
  });

  it("does not soft-fill Constitution into leftover holes", () => {
    catalog.skills.set(42, {
      id: 42,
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
    catalog.decorations.set(91, {
      id: 91,
      name: "Physiology Jewel [1]",
      slot: 1,
      kind: "armor",
      skills: [{ skillId: 42, level: 1 }],
    });
    const levels = baseSkillLevels(
      [
        { skillId: 72, level: 5 },
        { skillId: 3, level: 5 },
      ],
      catalog,
    );
    const packed = packDecorationsForBuild(
      [{ owner: "charm", size: 2, kind: "armor" }],
      levels,
      catalog,
      [{ skillId: 72, weight: 2 }],
    );
    expect(packed.charmDecorationIds).not.toContain(91);
    expect(levels.get(42) ?? 0).toBe(0);
  });
});
