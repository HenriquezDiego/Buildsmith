import { describe, expect, it } from "vitest";
import {
  WEAPON_SKILL_PRIORITIES,
  targetsFromWeaponPriority,
  weaponSkillPriorityFor,
} from "./weapon-priorities.js";

describe("WEAPON_SKILL_PRIORITIES", () => {
  it("covers bow, LBG, and HBG with NO_VERIFICADO attribution", () => {
    expect(weaponSkillPriorityFor("bow")).toBeDefined();
    expect(weaponSkillPriorityFor("light-bowgun")).toBeDefined();
    expect(weaponSkillPriorityFor("heavy-bowgun")).toBeDefined();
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

  it("puts Constitution near the top for Bow", () => {
    const bow = weaponSkillPriorityFor("bow")!;
    const constitution = bow.priorities.find((x) => x.skillName === "Constitution");
    expect(constitution?.rank).toBe(1);
  });

  it("prioritizes Ballistics, Opening Shot, and Rapid Fire Up on LBG", () => {
    const lbg = weaponSkillPriorityFor("light-bowgun")!;
    const ballistics = lbg.priorities.find((x) => x.skillName === "Ballistics")!;
    const opening = lbg.priorities.find((x) => x.skillName === "Opening Shot")!;
    const rfUp = lbg.priorities.find((x) => x.skillName === "Rapid Fire Up")!;
    const attack = lbg.priorities.find((x) => x.skillName === "Attack Boost")!;
    const antivirus = lbg.priorities.find((x) => x.skillName === "Antivirus")!;
    expect(ballistics.rank).toBeLessThan(attack.rank);
    expect(opening.rank).toBeLessThan(attack.rank);
    expect(rfUp.rank).toBeLessThan(attack.rank);
    expect(antivirus.weight).toBeGreaterThan(attack.weight);
  });

  it("exports optimizer targets sorted by rank", () => {
    const bow = weaponSkillPriorityFor("bow")!;
    const targets = targetsFromWeaponPriority(bow);
    expect(targets[0]?.skillName).toBe("Constitution");
    expect(targets.at(-1)?.skillName).toBe("Attack Boost");
  });
});
