import { describe, expect, it } from "vitest";
import {
  CHARM_PIN_MAX_SKILLS,
  CHARM_PIN_MAX_SLOTS,
  CHARM_PIN_OTHER_MAX_LEVEL,
  CHARM_PIN_SKILL1_MAX_LEVEL,
  charmSkillMaxLevel,
  clampCharmSkillLevel,
  clampCharmSlotSize,
  emptyCharmSkillPins,
  emptyCharmSlots,
  normalizeCharmSlotPin,
} from "./charm-pins";

describe("charm-pins", () => {
  it("caps at 3 skills and 3 slots", () => {
    expect(emptyCharmSkillPins()).toHaveLength(CHARM_PIN_MAX_SKILLS);
    expect(emptyCharmSlots()).toHaveLength(CHARM_PIN_MAX_SLOTS);
    expect(CHARM_PIN_MAX_SKILLS).toBe(3);
    expect(CHARM_PIN_MAX_SLOTS).toBe(3);
    expect(emptyCharmSlots()[0]).toEqual({ size: 0, kind: "armor" });
  });

  it("limits first skill to Lv3 and later skills to Lv4", () => {
    expect(charmSkillMaxLevel(0)).toBe(CHARM_PIN_SKILL1_MAX_LEVEL);
    expect(charmSkillMaxLevel(1)).toBe(CHARM_PIN_OTHER_MAX_LEVEL);
    expect(clampCharmSkillLevel(0, 5)).toBe(3);
    expect(clampCharmSkillLevel(1, 5)).toBe(4);
    expect(clampCharmSkillLevel(0, 0)).toBe(1);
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
