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

  it("prioritizes Crit Boost, Offensive Guard, and Burst1 on Sword & Shield", () => {
    const sns = weaponSkillPriorityFor("sword-shield")!;
    const by = (name: string) =>
      sns.priorities.find((x) => x.skillName === name)!;
    const crit = by("Critical Boost");
    const wex = by("Weakness Exploit");
    const maxMight = by("Maximum Might");
    const antivirus = by("Antivirus");
    const og = by("Offensive Guard");
    const burst = by("Burst");
    const touch = by("Master's Touch");
    const attack = by("Attack Boost");
    const latent = by("Latent Power");
    const critEle = by("Critical Element");
    const coal = by("Coalescence");
    expect(crit.rank).toBe(1);
    expect(wex.weight).toBeGreaterThan(og.weight);
    expect(maxMight.usefulLevel).toBe(3);
    expect(antivirus.usefulLevel).toBe(3);
    expect(og.usefulLevel).toBe(3);
    expect(burst.usefulLevel).toBe(1);
    expect(touch.usefulLevel).toBe(1);
    expect(attack.usefulLevel).toBe(3);
    expect(crit.weight).toBeGreaterThan(attack.weight);
    expect(latent.weight).toBeGreaterThan(critEle.weight);
    expect(critEle.weight).toBeLessThan(1);
    expect(coal.weight).toBeLessThan(1);
    expect(sns.attribution.source).toMatch(
      /Sword and Shield|Kyrie Verd|1AUrozQQ77v71PAN/,
    );
    expect(sns.attribution.tag).toBe("NO_VERIFICADO");
    if (sns.attribution.tag === "NO_VERIFICADO") {
      expect(sns.attribution.notes).toMatch(/Lord'?s Soul|Gore|Burst/);
    }
  });
});
