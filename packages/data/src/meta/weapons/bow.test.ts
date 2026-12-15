import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import {
  targetsFromWeaponPriority,
  weaponSkillPriorityFor,
} from "../weapon-priorities.js";
import { BOW } from "./bow.js";

/** Bow-specific expectations (MHGH Bow Compendium TU4 + Mobalytics TU4). */

const priority = () => weaponSkillPriorityFor("bow")!;
const pack = () => weaponExpertPackFor("bow")!;
const row = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;

/** Skill → weight the optimizer sees, for an element or a raw objective. */
function effectiveWeights(opts: { element: boolean }): Map<string, number> {
  const map = new Map<string, number>();
  for (const p of priority().priorities) {
    if (!opts.element && p.role === "element") continue;
    map.set(p.skillName, p.weight);
  }
  if (!opts.element) {
    for (const r of pack().rawOverlay ?? []) map.set(r.skillName, r.weight);
  }
  return map;
}

describe("bow lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(BOW.priority);
    expect(pack()).toBe(BOW.pack);
    expect(priority().attribution.source).toMatch(
      /Bow Compendium|1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE/,
    );
  });
});

describe("bow baseline priorities", () => {
  it("soft-caps Constitution at 3 and Burst at 1 for Bow DPS", () => {
    expect(row("Constitution").usefulLevel).toBe(3);
    expect(row("Burst").usefulLevel).toBe(1);
    expect(row("Peak Performance").usefulLevel).toBe(5);
    expect(row("Weakness Exploit").rank).toBeLessThan(row("Constitution").rank);
    expect(row("Weakness Exploit").weight).toBeGreaterThan(
      row("Constitution").weight,
    );
  });

  it("prioritizes Spread weapon gems over Charge Master on Bow", () => {
    const chargeMaster = row("Charge Master");
    expect(chargeMaster.role).toBe("element");
    expect(chargeMaster.usefulLevel).toBe(3);
    expect(row("Spread/Power Shots").weight).toBeGreaterThan(
      row("Attack Boost").weight,
    );
    expect(row("Spread/Power Shots").weight).toBeGreaterThan(chargeMaster.weight);
    expect(row("Critical Element").weight).toBeGreaterThan(chargeMaster.weight);
    expect(row("Tetrad Shot").weight).toBeGreaterThan(chargeMaster.weight);
    expect(chargeMaster.weight).toBeGreaterThan(row("Critical Eye").weight);
    // The Pierce jewel only buffs Dragon Piercer / Thousand Dragons.
    expect(
      priority().priorities.find((x) => x.skillName === "Piercing Shots"),
    ).toBeUndefined();
  });

  it("exports optimizer targets sorted by rank with soft-caps", () => {
    const targets = targetsFromWeaponPriority(priority());
    expect(targets[0]?.skillName).toBe("Weakness Exploit");
    expect(targets.at(-1)?.skillName).toBe("Attack Boost");
    expect(
      targets.find((t) => t.skillName === "Constitution")?.usefulLevel,
    ).toBe(3);
    expect(targets.find((t) => t.skillName === "Burst")?.usefulLevel).toBe(1);
  });
});

describe("bow expert pack (MHGH Compendium)", () => {
  it("prefers Attack Focus with Gogmapocalypse first", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("attack");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Constitution).toBe(3);
    expect(p.softCaps["Critical Element"]).toBe(3);
    expect(p.softCaps["Charge Master"]).toBeUndefined();
    expect(p.gogmaSkillPreferences.Gogmapocalypse!).toBeGreaterThan(
      p.gogmaSkillPreferences["Gore Magala's Tyranny"]!,
    );
    expect(p.preferredSets).toContain("Gogmapocalypse");
  });

  it("bans Pierce jewel / carve / diversion from DPS", () => {
    for (const name of ["Piercing Shots", "Carving Master", "Diversion"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
  });

  it("raw Anti-Arkveld overlay: CB5 + Antivirus + CS3 + AB over Peak / Tetrad", () => {
    const raw = effectiveWeights({ element: false });
    expect(raw.get("Critical Boost")!).toBeGreaterThan(raw.get("Burst")!);
    expect(raw.get("Counterstrike")!).toBeGreaterThan(raw.get("Peak Performance")!);
    expect(raw.get("Attack Boost")!).toBeGreaterThan(raw.get("Tetrad Shot")!);
    const ele = effectiveWeights({ element: true });
    expect(ele.get("Peak Performance")!).toBeGreaterThan(ele.get("Counterstrike")!);
    expect(ele.get("Attack Boost")!).toBeLessThan(1);
  });
});
