import { describe, expect, it } from "vitest";
import {
  WEAPON_SKILL_PRIORITIES,
  weaponSkillPriorityFor,
} from "./weapon-priorities.js";

describe("WEAPON_SKILL_PRIORITIES", () => {
  it("covers bow, LBG, HBG, Gunlance, LS, DB, and SnS with NO_VERIFICADO attribution", () => {
    expect(weaponSkillPriorityFor("bow")).toBeDefined();
    expect(weaponSkillPriorityFor("light-bowgun")).toBeDefined();
    expect(weaponSkillPriorityFor("heavy-bowgun")).toBeDefined();
    expect(weaponSkillPriorityFor("gunlance")).toBeDefined();
    expect(weaponSkillPriorityFor("long-sword")).toBeDefined();
    expect(weaponSkillPriorityFor("dual-blades")).toBeDefined();
    expect(weaponSkillPriorityFor("sword-shield")).toBeDefined();
    for (const p of WEAPON_SKILL_PRIORITIES) {
      expect(p.attribution.tag).toBe("NO_VERIFICADO");
      expect(p.attribution.source.length).toBeGreaterThan(8);
      expect(p.attribution.patch).toMatch(/^TU4/);
    }
  });

  it("ranks Agitator above Attack Boost on every profile", () => {
    for (const p of WEAPON_SKILL_PRIORITIES) {
      const agitator = p.priorities.find((x) => x.skillName === "Agitator");
      const attack = p.priorities.find((x) => x.skillName === "Attack Boost");
      expect(agitator).toBeDefined();
      expect(attack).toBeDefined();
      expect(agitator!.rank).toBeLessThan(attack!.rank);
      expect(agitator!.weight).toBeGreaterThan(attack!.weight);
    }
  });
});
