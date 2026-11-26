import { describe, expect, it } from "vitest";
import { scoreExpectedDamage } from "./expected.js";
import { DAMAGE_SCORE_ENABLED } from "../domain/flags.js";

describe("scoreExpectedDamage", () => {
  it("is unavailable while ADR 0003 holds", () => {
    expect(DAMAGE_SCORE_ENABLED).toBe(false);
    const result = scoreExpectedDamage({});
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.code).toBe("DAMAGE_SCORE_DISABLED");
    }
  });
});
