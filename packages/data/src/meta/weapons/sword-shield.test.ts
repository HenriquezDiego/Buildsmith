import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { SWORD_SHIELD } from "./sword-shield.js";

/** Sword & Shield expectations (BK / Mopop SnS Guide v1.4.3, §2.1). */

const priority = () => weaponSkillPriorityFor("sword-shield")!;
const pack = () => weaponExpertPackFor("sword-shield")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;

describe("sword & shield lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(SWORD_SHIELD.priority);
    expect(pack()).toBe(SWORD_SHIELD.pack);
    expect(priority().attribution.source).toMatch(
      /Sword and Shield|Kyrie Verd|1AUrozQQ77v71PAN/,
    );
  });
});

describe("sword & shield baseline priorities", () => {
  it("prioritizes Crit Boost, Weakness Exploit and Offensive Guard", () => {
    expect(by("Critical Boost").rank).toBe(1);
    expect(by("Weakness Exploit").weight).toBeGreaterThan(by("Offensive Guard").weight);
    expect(by("Critical Boost").weight).toBeGreaterThan(by("Attack Boost").weight);
  });

  it("caps Max Might 3, Antivirus 3, OG 3, Burst 1, Master's Touch 1, Attack Boost 3", () => {
    expect(by("Maximum Might").usefulLevel).toBe(3);
    expect(by("Antivirus").usefulLevel).toBe(3);
    expect(by("Offensive Guard").usefulLevel).toBe(3);
    expect(by("Burst").usefulLevel).toBe(1);
    expect(by("Master's Touch").usefulLevel).toBe(1);
    expect(by("Attack Boost").usefulLevel).toBe(3);
  });

  it("keeps Latent Power above the near-worthless element skills", () => {
    expect(by("Latent Power").weight).toBeGreaterThan(by("Critical Element").weight);
    expect(by("Critical Element").weight).toBeLessThan(1);
    expect(by("Coalescence").weight).toBeLessThan(1);
  });

  it("documents its sources in the notes", () => {
    const attribution = priority().attribution;
    expect(attribution.tag).toBe("NO_VERIFICADO");
    if (attribution.tag === "NO_VERIFICADO") {
      expect(attribution.notes).toMatch(/Lord'?s Soul|Gore|Burst/);
    }
  });
});

describe("sword & shield expert pack (BK/Mopop guide)", () => {
  it("ranks Lord's Soul above Gore and keeps Burst soft-cap 1", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("element");
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps["Maximum Might"]).toBe(3);
    expect(p.softCaps.Antivirus).toBe(3);
    expect(p.gogmaSkillPreferences["Lord's Soul"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Gore Magala's Tyranny"]!,
    );
    expect(p.preferredGroups).toContain("Lord's Soul");
    expect(p.preferredSets).toContain("Gore Magala's Tyranny");
  });

  it("bans Counterstrike / Charge Master / Crit-Element traps from DPS", () => {
    for (const name of [
      "Counterstrike",
      "Charge Master",
      "Airborne",
      "Convert Element",
      "Elemental Absorption",
    ]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
    expect(by("Critical Element").role).toBe("filler");
  });

  it("gems Element Attack 1 as the OG3 // Ele 1 jewel", () => {
    expect(pack().elementAttack).toMatchObject({ usefulLevel: 1 });
  });
});
