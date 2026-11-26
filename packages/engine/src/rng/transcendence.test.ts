import { describe, expect, it } from "vitest";
import { makeTestCatalog } from "../__fixtures__/catalog.js";
import {
  applyTranscendence,
  DEFAULT_TRANSCENDENCE_SLOT_RULE,
  predictTranscendenceSlots,
} from "./transcendence.js";

describe("predictTranscendenceSlots", () => {
  const rule = DEFAULT_TRANSCENDENCE_SLOT_RULE;

  it("upgrades rarity 5 across three positions (cap 3)", () => {
    expect(predictTranscendenceSlots([2, 1], 5, rule)).toEqual([3, 2, 1]);
    expect(predictTranscendenceSlots([1], 5, rule)).toEqual([2, 1, 1]);
  });

  it("upgrades rarity 6 first two positions; keeps existing Lv3", () => {
    expect(predictTranscendenceSlots([3], 6, rule)).toEqual([3, 1]);
    expect(predictTranscendenceSlots([2, 1], 6, rule)).toEqual([3, 2]);
  });

  it("leaves rarity 7/8 unchanged", () => {
    expect(predictTranscendenceSlots([3, 2, 1], 8, rule)).toEqual([3, 2, 1]);
    expect(predictTranscendenceSlots([2], 7, rule)).toEqual([2]);
  });
});

describe("applyTranscendence with slot rule", () => {
  it("does not invent slots when entries and rule are absent", () => {
    const catalog = makeTestCatalog();
    const { applied, catalog: next } = applyTranscendence(catalog, []);
    expect(applied).toBe(false);
    expect(next.armor.get(10)?.slots).toEqual(catalog.armor.get(10)?.slots);
  });

  it("applies community R5/R6 rule when provided", () => {
    const catalog = makeTestCatalog();
    const { applied, matched, catalog: next } = applyTranscendence(
      catalog,
      [],
      DEFAULT_TRANSCENDENCE_SLOT_RULE,
    );
    expect(applied).toBe(true);
    expect(matched).toBeGreaterThanOrEqual(1);
    // Helm A rarity 5 slots [1] → [2,1,1]; Chest A rarity 6 [2] → [3,1]
    expect(next.armor.get(10)?.slots).toEqual([2, 1, 1]);
    expect(next.armor.get(11)?.slots).toEqual([3, 1]);
    // Arms A rarity 8 unchanged
    expect(next.armor.get(12)?.slots).toEqual([]);
  });
});
