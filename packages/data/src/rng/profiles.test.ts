import { describe, expect, it } from "vitest";
import {
  CHARM_RNG_PROFILE,
  GOGMA_RNG_PROFILE,
  TRANSCENDENCE_PROFILE,
} from "./profiles.js";

describe("RNG profiles", () => {
  it("charm tiers sum to ~1", () => {
    const sum = CHARM_RNG_PROFILE.tiers.reduce((n, t) => n + t.probability, 0);
    expect(sum).toBeCloseTo(1, 5);
    expect(CHARM_RNG_PROFILE.attribution.tag).toBe("NO_VERIFICADO");
  });

  it("gogma exact-pair odds from pool sizes", () => {
    expect(GOGMA_RNG_PROFILE.setPoolSize).toBe(21);
    expect(GOGMA_RNG_PROFILE.groupPoolSize).toBe(15);
    const p =
      1 / (GOGMA_RNG_PROFILE.setPoolSize * GOGMA_RNG_PROFILE.groupPoolSize);
    expect(p).toBeCloseTo(1 / 315, 10);
    const names = GOGMA_RNG_PROFILE.skillPreferences.map((s) => s.skillName);
    expect(names).toContain("Gore Magala's Tyranny");
    expect(names).toContain("Gogmapocalypse");
    expect(names).toContain("Lord's Soul");
  });

  it("transcendence slot rule is available (community, unverified)", () => {
    expect(TRANSCENDENCE_PROFILE.available).toBe(true);
    expect(TRANSCENDENCE_PROFILE.slotUpgradeRule).toEqual({
      rarity5Positions: 3,
      rarity6Positions: 2,
      maxSlotLevel: 3,
    });
  });
});
