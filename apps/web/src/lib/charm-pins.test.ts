import { describe, expect, it } from "vitest";
import type { EquipmentCatalog } from "@buildsmith/engine";
import {
  CHARM_PIN_MAX_SKILLS,
  CHARM_PIN_MAX_SLOTS,
  CHARM_PIN_OTHER_MAX_LEVEL,
  CHARM_PIN_SKILL1_MAX_LEVEL,
  charmLevelOptions,
  charmSkillMaxLevel,
  clampCharmSkillLevel,
  clampCharmSlotSize,
  clampPinnedCharmSkillLevel,
  emptyCharmSkillPins,
  emptyCharmSlots,
  normalizeCharmSlotPin,
  pinnedCharmSkillMaxLevel,
} from "./charm-pins";

function miniCatalog(): EquipmentCatalog {
  return {
    skills: new Map([
      [
        1,
        {
          id: 1,
          name: "Critical Boost",
          kind: "weapon",
          ranks: [{ level: 1 }, { level: 2 }, { level: 3 }],
        },
      ],
      [
        2,
        {
          id: 2,
          name: "Constitution",
          kind: "armor",
          ranks: [
            { level: 1 },
            { level: 2 },
            { level: 3 },
            { level: 4 },
            { level: 5 },
          ],
        },
      ],
    ]),
    weapons: new Map(),
    armor: new Map(),
    decorations: new Map([
      [
        10,
        {
          id: 10,
          name: "Critical Jewel 3",
          slot: 3,
          kind: "weapon",
          skills: [{ skillId: 1, level: 1 }],
        },
      ],
      [
        20,
        {
          id: 20,
          name: "Physique Jewel 1",
          slot: 1,
          kind: "armor",
          skills: [{ skillId: 2, level: 1 }],
        },
      ],
    ]),
    charms: new Map(),
  };
}

describe("charm-pins", () => {
  it("caps at 3 skills and 3 slots", () => {
    expect(emptyCharmSkillPins()).toHaveLength(CHARM_PIN_MAX_SKILLS);
    expect(emptyCharmSlots()).toHaveLength(CHARM_PIN_MAX_SLOTS);
    expect(CHARM_PIN_MAX_SKILLS).toBe(3);
    expect(CHARM_PIN_MAX_SLOTS).toBe(3);
    expect(emptyCharmSlots()[0]).toEqual({ size: 0, kind: "armor" });
  });

  it("limits first skill to Lv3 and later skills to Lv4 without catalog", () => {
    expect(charmSkillMaxLevel(0)).toBe(CHARM_PIN_SKILL1_MAX_LEVEL);
    expect(charmSkillMaxLevel(1)).toBe(CHARM_PIN_OTHER_MAX_LEVEL);
    expect(clampCharmSkillLevel(0, 5)).toBe(3);
    expect(clampCharmSkillLevel(1, 5)).toBe(4);
    expect(clampCharmSkillLevel(0, 0)).toBe(1);
  });

  it("uses deco/skill rules for pinned max levels", () => {
    const cat = miniCatalog();
    // Critical Boost via ③ jewel → innate max Lv1 on skill 1.
    expect(pinnedCharmSkillMaxLevel(cat, 1, 0)).toBe(1);
    expect(clampPinnedCharmSkillLevel(cat, 1, 0, 3)).toBe(1);
    // Constitution via ① armor jewel → up to Lv4 on skill 2/3.
    expect(pinnedCharmSkillMaxLevel(cat, 2, 1)).toBe(4);
    expect(clampPinnedCharmSkillLevel(cat, 2, 1, 5)).toBe(4);
    expect(charmLevelOptions(3)).toEqual([1, 2, 3]);
  });

  it("clamps decoration slot sizes to 0–3", () => {
    expect(clampCharmSlotSize(0)).toBe(0);
    expect(clampCharmSlotSize(2)).toBe(2);
    expect(clampCharmSlotSize(9)).toBe(3);
    expect(clampCharmSlotSize(-1)).toBe(0);
  });

  it("migrates legacy numeric slots to armor-typed holes", () => {
    expect(normalizeCharmSlotPin(3)).toEqual({ size: 3, kind: "armor" });
    expect(normalizeCharmSlotPin({ size: 1, kind: "weapon" })).toEqual({
      size: 1,
      kind: "weapon",
    });
    expect(normalizeCharmSlotPin({ size: 2 })).toEqual({
      size: 2,
      kind: "armor",
    });
  });
});
