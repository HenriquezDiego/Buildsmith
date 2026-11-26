import { describe, expect, it } from "vitest";
import {
  ARTIAN_REINFORCEMENT_PROFILE,
  idealReinforcementsFor,
  reinforcementLabel,
  reinforcementValue,
} from "./profiles.js";

describe("ARTIAN_REINFORCEMENT_PROFILE", () => {
  it("is NO_VERIFICADO with five-slot presets", () => {
    expect(ARTIAN_REINFORCEMENT_PROFILE.attribution.tag).toBe("NO_VERIFICADO");
    expect(ARTIAN_REINFORCEMENT_PROFILE.slotCount).toBe(5);
    for (const preset of ARTIAN_REINFORCEMENT_PROFILE.idealPresets) {
      expect(preset.bonuses).toHaveLength(5);
      const exByKind = new Map<string, number>();
      for (const b of preset.bonuses) {
        if (b.tier !== "EX") continue;
        exByKind.set(b.kind, (exByKind.get(b.kind) ?? 0) + 1);
      }
      for (const count of exByKind.values()) {
        expect(count).toBeLessThanOrEqual(
          ARTIAN_REINFORCEMENT_PROFILE.maxSameKindEx,
        );
      }
    }
  });

  it("resolves bow ideal as 3 Attack + 2 Element (2 EX + III + 2 Ele EX)", () => {
    const bonuses = idealReinforcementsFor("bow", "element");
    expect(bonuses).toHaveLength(5);
    const kinds = bonuses.map((b) => b.kind);
    expect(kinds.filter((k) => k === "attack")).toHaveLength(3);
    expect(kinds.filter((k) => k === "element")).toHaveLength(2);
    expect(bonuses.filter((b) => b.kind === "attack" && b.tier === "EX")).toHaveLength(
      2,
    );
    expect(bonuses.some((b) => b.kind === "attack" && b.tier === "III")).toBe(
      true,
    );
    expect(reinforcementLabel(bonuses[0]!)).toBe("Attack EX");
    const atk = reinforcementValue({ kind: "attack", tier: "EX" });
    expect(atk).toEqual({ value: 12, unit: "attack" });
  });
});
