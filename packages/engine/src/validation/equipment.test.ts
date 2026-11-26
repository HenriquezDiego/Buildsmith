import { describe, expect, it } from "vitest";
import { DAMAGE_SCORE_ENABLED } from "../domain/flags.js";
import { assertValidEquipmentSlots } from "./equipment.js";

describe("assertValidEquipmentSlots", () => {
  it("accepts decorations that fit", () => {
    const result = assertValidEquipmentSlots([3, 2, 1], [
      { requiredSlot: 3 },
      { requiredSlot: 1 },
    ]);
    expect(result).toEqual({ ok: true });
  });

  it("rejects when a decoration needs a larger slot", () => {
    const result = assertValidEquipmentSlots([1, 1], [{ requiredSlot: 2 }]);
    expect(result.ok).toBe(false);
  });
});

describe("DAMAGE_SCORE_ENABLED", () => {
  it("is false until verified MVs exist (ADR 0003)", () => {
    expect(DAMAGE_SCORE_ENABLED).toBe(false);
  });
});
