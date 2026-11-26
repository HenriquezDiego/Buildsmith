import { describe, expect, it } from "vitest";
import { META_PROFILES, metaProfilesForWeapon } from "./profiles.js";

describe("META_PROFILES", () => {
  it("marks every profile NO_VERIFICADO for now", () => {
    expect(META_PROFILES.length).toBeGreaterThan(0);
    for (const p of META_PROFILES) {
      expect(p.attribution.tag).toBe("NO_VERIFICADO");
      expect(p.attribution.source.length).toBeGreaterThan(0);
    }
  });

  it("filters by weapon", () => {
    expect(metaProfilesForWeapon("bow").every((p) => p.weaponKind === "bow")).toBe(
      true,
    );
    expect(metaProfilesForWeapon("light-bowgun").length).toBeGreaterThan(0);
  });

  it("weights Agitator above Attack Boost (enrage uptime heuristic)", () => {
    for (const p of META_PROFILES) {
      const agitator = p.targets.find((t) => t.skillName === "Agitator");
      const attack = p.targets.find((t) => t.skillName === "Attack Boost");
      expect(agitator).toBeDefined();
      expect(attack).toBeDefined();
      expect(agitator!.weight).toBeGreaterThan(attack!.weight);
    }
  });
});

