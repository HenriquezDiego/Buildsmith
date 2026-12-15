import { describe, expect, it } from "vitest";
import { weaponExpertPackFor } from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { LONG_SWORD } from "./long-sword.js";

/** Long Sword expectations (Wilds Longsword Guide by timmy & Mikalya, §2.1 / §3). */

const priority = () => weaponSkillPriorityFor("long-sword")!;
const pack = () => weaponExpertPackFor("long-sword")!;
const by = (name: string) =>
  priority().priorities.find((x) => x.skillName === name)!;

describe("long sword lives in its own file", () => {
  it("is served by the public lookups", () => {
    expect(priority()).toBe(LONG_SWORD.priority);
    expect(pack()).toBe(LONG_SWORD.pack);
    expect(priority().attribution.source).toMatch(
      /Longsword Guide|1tt7GZ6XtPe68GvlafxTriKUVt8LeLFVAUNkWb6FMnQM/,
    );
  });
});

describe("long sword baseline priorities", () => {
  it("prioritizes Crit Boost, Quick Sheathe, Master's Touch, and Counterstrike", () => {
    expect(by("Critical Boost").rank).toBe(1);
    expect(by("Weakness Exploit").weight).toBeGreaterThan(by("Burst").weight);
    expect(by("Quick Sheathe").usefulLevel).toBe(3);
    expect(by("Master's Touch").usefulLevel).toBe(1);
    expect(by("Counterstrike").usefulLevel).toBe(3);
    expect(by("Burst").usefulLevel).toBe(1);
    expect(by("Critical Boost").weight).toBeGreaterThan(by("Attack Boost").weight);
  });

  it("keeps Flayer a 1-point filler below Adrenaline Rush, Latent Power above it", () => {
    const flayer = by("Flayer");
    expect(flayer.usefulLevel).toBe(1);
    expect(flayer.weight).toBeLessThan(by("Adrenaline Rush").weight);
    expect(by("Latent Power").weight).toBeGreaterThan(flayer.weight);
  });

  it("keeps the full-element skills as element-role rows", () => {
    expect(by("Coalescence").role).toBe("element");
    expect(by("Critical Element").role).toBe("element");
  });

  it("documents its sources in the notes", () => {
    const attribution = priority().attribution;
    expect(attribution.tag).toBe("NO_VERIFICADO");
    if (attribution.tag === "NO_VERIFICADO") {
      expect(attribution.notes).toMatch(/Quick Sheathe|Headsman|Gore/);
    }
  });
});

describe("long sword expert pack (timmy/Mikalya guide)", () => {
  it("prefers Attack Focus with Gore over Lord's Soul on weapon", () => {
    const p = pack();
    expect(p.preferredFocus).toBe("attack");
    expect(p.softCaps["Quick Sheathe"]).toBe(3);
    expect(p.softCaps.Burst).toBe(1);
    expect(p.softCaps.Counterstrike).toBe(3);
    expect(p.gogmaSkillPreferences["Gore Magala's Tyranny"]!).toBeGreaterThan(
      p.gogmaSkillPreferences["Lord's Soul"]!,
    );
  });

  it("bans Focus / Power Prolonger from DPS; Flayer is a 1-point filler post-TU4", () => {
    for (const name of ["Focus", "Power Prolonger"]) {
      expect(pack().dpsNeverSkills).toContain(name);
    }
    expect(pack().dpsNeverSkills).not.toContain("Flayer");
    expect(pack().softCaps.Flayer).toBe(1);
  });
});
