import { describe, expect, it } from "vitest";
import { DAMAGE_SCORE_ENABLED } from "@buildsmith/engine";

describe("web smoke", () => {
  it("imports engine flag", () => {
    expect(DAMAGE_SCORE_ENABLED).toBe(false);
  });
});
