import { describe, expect, it } from "vitest";
import { META_PROFILES, metaProfilesForWeapon } from "./profiles.js";
import { weaponSkillPriorityFor } from "./weapon-priorities.js";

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

  it("reuses weapon baseline weights (Agitator > Attack Boost)", () => {
    for (const p of META_PROFILES) {
      const agitator = p.targets.find((t) => t.skillName === "Agitator");
      const attack = p.targets.find((t) => t.skillName === "Attack Boost");
      expect(agitator).toBeDefined();
      expect(attack).toBeDefined();
      expect(agitator!.weight).toBeGreaterThan(attack!.weight);

      const base = weaponSkillPriorityFor(p.weaponKind)!;
      const baseAgitator = base.priorities.find((x) => x.skillName === "Agitator")!;
      expect(agitator!.weight).toBe(baseAgitator.weight);
    }
  });

  it("bow-raw-crit drops element-role skills", () => {
    const raw = META_PROFILES.find((p) => p.id === "bow-raw-crit")!;
    const names = raw.targets.map((t) => t.skillName);
    expect(names).not.toContain("Charge Master");
    expect(names).not.toContain("Critical Element");
    expect(names).not.toContain("Coalescence");
    expect(names).toContain("Spread/Power Shots");
  });

  it("bow-comfort raises Constitution soft-cap to 5", () => {
    const comfort = META_PROFILES.find((p) => p.id === "bow-comfort")!;
    expect(
      comfort.targets.find((t) => t.skillName === "Constitution")?.usefulLevel,
    ).toBe(5);
    expect(
      comfort.targets.find((t) => t.skillName === "Stamina Surge")?.usefulLevel,
    ).toBe(3);
    expect(comfort.targets.some((t) => t.skillName === "Charge Master")).toBe(
      true,
    );
    const w = (n: string) =>
      comfort.targets.find((t) => t.skillName === n)!.weight;
    expect(w("Constitution")).toBeGreaterThan(w("Spread/Power Shots"));
    expect(w("Stamina Surge")).toBeGreaterThan(w("Ballistics"));
    expect(w("Weakness Exploit")).toBeGreaterThan(w("Constitution"));
  });

  it("dual-blades-comfort lifts Demon Gauge comfort above Crit Element and adds Evade Window", () => {
    const comfort = META_PROFILES.find((p) => p.id === "dual-blades-comfort")!;
    const w = (n: string) =>
      comfort.targets.find((t) => t.skillName === n)?.weight ?? 0;
    expect(w("Power Prolonger")).toBeGreaterThan(w("Critical Element"));
    expect(w("Evade Window")).toBeGreaterThan(0);
    expect(comfort.targets.some((t) => t.skillName === "Evade Extender")).toBe(false);
    expect(w("Critical Boost")).toBeGreaterThan(w("Power Prolonger"));
  });

  it("sword-shield-element-fire keeps Fire Attack at 1 below Offensive Guard", () => {
    const ele = META_PROFILES.find((p) => p.id === "sword-shield-element-fire")!;
    const row = (n: string) => ele.targets.find((t) => t.skillName === n);
    expect(row("Fire Attack")?.usefulLevel).toBe(1);
    expect(row("Fire Attack")!.weight).toBeLessThan(row("Offensive Guard")!.weight);
    expect(row("Critical Element")).toBeUndefined();
  });

  it("gunlance-comfort adds Guard Up and caps Guard/Earplugs at 3", () => {
    const comfort = META_PROFILES.find((p) => p.id === "gunlance-comfort")!;
    const level = (n: string) =>
      comfort.targets.find((t) => t.skillName === n)?.usefulLevel;
    expect(level("Guard")).toBe(3);
    expect(level("Guard Up")).toBe(3);
    expect(level("Earplugs")).toBe(3);
    expect(comfort.targets[0]?.skillName).toBe("Artillery");
  });

  it("gunlance-raw keeps Artillery and drops Crit Element", () => {
    const raw = META_PROFILES.find((p) => p.id === "gunlance-raw")!;
    const names = raw.targets.map((t) => t.skillName);
    expect(names[0]).toBe("Artillery");
    expect(names).toContain("Load Shells");
    expect(names).not.toContain("Critical Element");
    expect(names).not.toContain("Coalescence");
    expect(metaProfilesForWeapon("gunlance").every((p) => p.id !== "gunlance-element-dragon")).toBe(
      true,
    );
    expect(metaProfilesForWeapon("gunlance").length).toBeGreaterThanOrEqual(2);
  });

  it("long-sword-raw keeps Crit Boost and drops Crit Element", () => {
    const raw = META_PROFILES.find((p) => p.id === "long-sword-raw")!;
    const names = raw.targets.map((t) => t.skillName);
    expect(names[0]).toBe("Critical Boost");
    expect(names).toContain("Quick Sheathe");
    expect(names).toContain("Master's Touch");
    expect(names).not.toContain("Critical Element");
    expect(names).not.toContain("Coalescence");
    expect(metaProfilesForWeapon("long-sword").length).toBeGreaterThanOrEqual(2);
  });

  it("dual-blades-element-fire leads with Fire Attack and keeps Burst", () => {
    const ele = META_PROFILES.find((p) => p.id === "dual-blades-element-fire")!;
    const names = ele.targets.map((t) => t.skillName);
    expect(names[0]).toBe("Fire Attack");
    expect(names).toContain("Burst");
    expect(names).toContain("Master's Touch");
    expect(names).toContain("Power Prolonger");
    expect(metaProfilesForWeapon("dual-blades").length).toBeGreaterThanOrEqual(2);
  });

  it("sword-shield-raw keeps Offensive Guard and drops Crit Element", () => {
    const raw = META_PROFILES.find((p) => p.id === "sword-shield-raw")!;
    const names = raw.targets.map((t) => t.skillName);
    expect(names[0]).toBe("Critical Boost");
    expect(names).toContain("Offensive Guard");
    expect(names).toContain("Master's Touch");
    expect(names).not.toContain("Critical Element");
    expect(names).not.toContain("Coalescence");
    expect(metaProfilesForWeapon("sword-shield").length).toBeGreaterThanOrEqual(2);
  });
});
