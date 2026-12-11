import { describe, expect, it } from "vitest";
import {
  WEAPON_SKILL_PRIORITIES,
  targetsFromWeaponPriority,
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

  it("soft-caps Constitution at 3 and Burst at 1 for Bow DPS", () => {
    const bow = weaponSkillPriorityFor("bow")!;
    const constitution = bow.priorities.find(
      (x) => x.skillName === "Constitution",
    )!;
    const burst = bow.priorities.find((x) => x.skillName === "Burst")!;
    const peak = bow.priorities.find((x) => x.skillName === "Peak Performance")!;
    const wex = bow.priorities.find((x) => x.skillName === "Weakness Exploit")!;
    expect(constitution.usefulLevel).toBe(3);
    expect(burst.usefulLevel).toBe(1);
    expect(peak.usefulLevel).toBe(5);
    expect(wex.rank).toBeLessThan(constitution.rank);
    expect(wex.weight).toBeGreaterThan(constitution.weight);
  });

  it("prioritizes Spread weapon gems over Charge Master on Bow", () => {
    const bow = weaponSkillPriorityFor("bow")!;
    const chargeMaster = bow.priorities.find(
      (x) => x.skillName === "Charge Master",
    )!;
    const spread = bow.priorities.find(
      (x) => x.skillName === "Spread/Power Shots",
    )!;
    const critElement = bow.priorities.find(
      (x) => x.skillName === "Critical Element",
    )!;
    const attack = bow.priorities.find((x) => x.skillName === "Attack Boost")!;
    const pierce = bow.priorities.find((x) => x.skillName === "Piercing Shots");
    expect(chargeMaster.role).toBe("element");
    expect(chargeMaster.usefulLevel).toBe(3);
    expect(spread.weight).toBeGreaterThan(attack.weight);
    expect(spread.weight).toBeGreaterThan(chargeMaster.weight);
    expect(critElement.weight).toBeGreaterThan(chargeMaster.weight);
    const by = (n: string) => bow.priorities.find((x) => x.skillName === n)!;
    expect(by("Tetrad Shot").weight).toBeGreaterThan(chargeMaster.weight);
    expect(chargeMaster.weight).toBeGreaterThan(by("Critical Eye").weight);
    expect(pierce).toBeUndefined();
    expect(bow.attribution.source).toMatch(
      /Bow Compendium|1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE/,
    );
  });

  it("prioritizes Coalescence/Crit Element package and RF loop skills on LBG", () => {
    const lbg = weaponSkillPriorityFor("light-bowgun")!;
    const by = (name: string) =>
      lbg.priorities.find((x) => x.skillName === name)!;
    const coal = by("Coalescence");
    const critEle = by("Critical Element");
    const agitator = by("Agitator");
    const maxMight = by("Maximum Might");
    const burst = by("Burst");
    const opening = by("Opening Shot");
    const focus = by("Focus");
    const ballistics = by("Ballistics");
    const tetrad = by("Tetrad Shot");
    const attack = by("Attack Boost");
    const counter = by("Counterstrike");
    expect(coal.role).toBe("element");
    expect(coal.usefulLevel).toBe(3);
    expect(critEle.usefulLevel).toBe(3);
    expect(coal.weight).toBeGreaterThan(agitator.weight);
    expect(maxMight.usefulLevel).toBe(3);
    expect(burst.usefulLevel).toBe(1);
    expect(opening.usefulLevel).toBe(3);
    expect(focus.usefulLevel).toBe(3);
    expect(ballistics.usefulLevel).toBe(3);
    expect(tetrad.usefulLevel).toBe(1);
    expect(opening.weight).toBeGreaterThan(attack.weight);
    expect(opening.weight).toBeGreaterThan(focus.weight);
    expect(tetrad.weight).toBeGreaterThan(focus.weight);
    expect(by("Peak Performance").weight).toBeGreaterThan(by("Weakness Exploit").weight);
    expect(by("Adrenaline Rush").usefulLevel).toBe(2);
    expect(counter.role).toBe("filler");
    expect(counter.weight).toBeLessThan(1);
    expect(lbg.attribution.source).toMatch(
      /Light Bowgun|1Mm7rOM0V7VLsOHlXW5zO8uD5ht5rhlVeVNLn3cdDXy8/,
    );
  });

  it("aligns HBG TU4 universal DPS (Agitator/Peak first; ignition only via overlay)", () => {
    const hbg = weaponSkillPriorityFor("heavy-bowgun")!;
    const by = (name: string) =>
      hbg.priorities.find((x) => x.skillName === name)!;
    const agitator = by("Agitator");
    const peak = by("Peak Performance");
    const burst = by("Burst");
    const ballistics = by("Ballistics");
    const tetrad = by("Tetrad Shot");
    const coal = by("Coalescence");
    const wex = by("Weakness Exploit");
    expect(
      hbg.priorities
        .filter((p) => p.role !== "element")
        .sort((a, b) => a.rank - b.rank)[0]?.skillName,
    ).toBe("Agitator");
    expect(coal.weight).toBeGreaterThan(agitator.weight);
    expect(peak.usefulLevel).toBe(5);
    expect(burst.usefulLevel).toBe(1);
    expect(ballistics.usefulLevel).toBe(3);
    expect(tetrad.usefulLevel).toBe(1);
    expect(coal.role).toBe("element");
    expect(agitator.weight).toBeGreaterThan(wex.weight);
    expect(hbg.priorities.find((x) => x.skillName === "Artillery")).toBeUndefined();
    expect(
      hbg.priorities.find((x) => x.skillName === "Special Ammo Boost"),
    ).toBeUndefined();
    expect(hbg.priorities.find((x) => x.skillName === "Focus")).toBeUndefined();
    expect(
      hbg.priorities.find((x) => x.skillName === "Constitution"),
    ).toBeUndefined();
    expect(hbg.attribution.source).toMatch(
      /Heavy Bowgun|17atnsKzYrQlEy_70Z2zzlEBJrN3OtiTYurKCHzMLIn8/,
    );
  });

  it("exports optimizer targets sorted by rank with soft-caps", () => {
    const bow = weaponSkillPriorityFor("bow")!;
    const targets = targetsFromWeaponPriority(bow);
    expect(targets[0]?.skillName).toBe("Weakness Exploit");
    expect(targets.at(-1)?.skillName).toBe("Attack Boost");
    expect(
      targets.find((t) => t.skillName === "Constitution")?.usefulLevel,
    ).toBe(3);
    expect(targets.find((t) => t.skillName === "Burst")?.usefulLevel).toBe(1);
  });

  it("prioritizes Artillery, Load Shells, and Offensive Guard on Gunlance", () => {
    const gl = weaponSkillPriorityFor("gunlance")!;
    const artillery = gl.priorities.find((x) => x.skillName === "Artillery")!;
    const load = gl.priorities.find((x) => x.skillName === "Load Shells")!;
    const og = gl.priorities.find((x) => x.skillName === "Offensive Guard")!;
    const attack = gl.priorities.find((x) => x.skillName === "Attack Boost")!;
    const burst = gl.priorities.find((x) => x.skillName === "Burst")!;
    expect(artillery.rank).toBe(1);
    expect(load.usefulLevel).toBe(2);
    expect(og.usefulLevel).toBe(3);
    expect(burst.usefulLevel).toBe(5);
    expect(artillery.weight).toBeGreaterThan(attack.weight);
    expect(gl.attribution.source).toMatch(/Priam|Gunlance Meta/);
  });

  it("prioritizes Crit Boost, Quick Sheathe, Master's Touch, and Counterstrike on Long Sword", () => {
    const ls = weaponSkillPriorityFor("long-sword")!;
    const by = (name: string) =>
      ls.priorities.find((x) => x.skillName === name)!;
    const crit = by("Critical Boost");
    const wex = by("Weakness Exploit");
    const qs = by("Quick Sheathe");
    const touch = by("Master's Touch");
    const counter = by("Counterstrike");
    const burst = by("Burst");
    const attack = by("Attack Boost");
    const flayer = ls.priorities.find((x) => x.skillName === "Flayer");
    expect(crit.rank).toBe(1);
    expect(wex.weight).toBeGreaterThan(burst.weight);
    expect(qs.usefulLevel).toBe(3);
    expect(touch.usefulLevel).toBe(1);
    expect(counter.usefulLevel).toBe(3);
    expect(burst.usefulLevel).toBe(1);
    expect(crit.weight).toBeGreaterThan(attack.weight);
    expect(flayer?.usefulLevel).toBe(1);
    expect(flayer!.weight).toBeLessThan(by("Adrenaline Rush").weight);
    expect(by("Latent Power").weight).toBeGreaterThan(flayer!.weight);
    expect(ls.attribution.source).toMatch(
      /Longsword Guide|1tt7GZ6XtPe68GvlafxTriKUVt8LeLFVAUNkWb6FMnQM/,
    );
    expect(ls.attribution.tag).toBe("NO_VERIFICADO");
    if (ls.attribution.tag === "NO_VERIFICADO") {
      expect(ls.attribution.notes).toMatch(/Quick Sheathe|Headsman|Gore/);
    }
  });

  it("prioritizes FAQ Burst/AR/WEX/CS order on Dual Blades", () => {
    const db = weaponSkillPriorityFor("dual-blades")!;
    const by = (name: string) =>
      db.priorities.find((x) => x.skillName === name)!;
    const crit = by("Critical Boost");
    const touch = by("Master's Touch");
    const burst = by("Burst");
    const ar = by("Adrenaline Rush");
    const wex = by("Weakness Exploit");
    const cs = by("Counterstrike");
    const agitator = by("Agitator");
    const pp = by("Power Prolonger");
    const focus = by("Focus");
    const coal = by("Coalescence");
    const attack = by("Attack Boost");
    expect(crit.rank).toBe(1);
    expect(touch.rank).toBe(2);
    expect(touch.usefulLevel).toBe(1);
    expect(burst.usefulLevel).toBe(5);
    expect(cs.usefulLevel).toBe(3);
    expect(pp.usefulLevel).toBe(3);
    expect(focus.usefulLevel).toBe(3);
    // §2.3: Crit Eye 3 talisman is meta; Focus / PP are comfort only.
    expect(by("Critical Eye").weight).toBeGreaterThan(by("Critical Element").weight);
    expect(by("Critical Element").weight).toBeGreaterThan(pp.weight);
    expect(pp.role).toBe("comfort");
    expect(focus.role).toBe("comfort");
    // FAQ: AR1 before WEX block; CS1 before finishing Burst/Agitator stack.
    expect(ar.weight).toBeGreaterThan(wex.weight);
    expect(wex.weight).toBeGreaterThan(cs.weight);
    expect(cs.weight).toBeGreaterThan(agitator.weight);
    expect(burst.weight).toBeGreaterThan(ar.weight);
    // §1.3: Coalescence near-worthless without Black Eclipse.
    expect(coal.weight).toBeLessThan(1.2);
    expect(crit.weight).toBeGreaterThan(attack.weight);
    expect(db.attribution.source).toMatch(/Dual Blades Guide|Eternal Cusp/);
    expect(db.attribution.tag).toBe("NO_VERIFICADO");
    if (db.attribution.tag === "NO_VERIFICADO") {
      expect(db.attribution.notes).toMatch(/Element Focus|Lord's Soul|Max Might/);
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
