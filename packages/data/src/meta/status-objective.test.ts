import { describe, expect, it } from "vitest";
import {
  isStatusKey,
  statusExtraDroppedSkills,
  STATUS_FUNCTIONALITY_SKILL,
  STATUS_ATTACK_SKILL,
  STATUS_KEYS,
  statusSkillOverlay,
} from "./status-objective.js";

describe("status objective", () => {
  it("covers exactly the four mhdb statuses", () => {
    expect([...STATUS_KEYS]).toEqual(["poison", "paralysis", "sleep", "blast"]);
    expect(isStatusKey("sleep")).toBe(true);
    expect(isStatusKey("fire")).toBe(false);
    expect(isStatusKey("raw")).toBe(false);
  });

  it("targets the matching Attack skill plus Critical Status at level 3", () => {
    for (const status of STATUS_KEYS) {
      const overlay = statusSkillOverlay(status);
      const names = overlay.map((t) => t.skillName);
      expect(names).toEqual(["Critical Status", STATUS_ATTACK_SKILL[status]]);
      expect(overlay.every((t) => t.usefulLevel === 3)).toBe(true);
    }
  });

  it("keeps status below the damage cores and weights Dual Blades highest", () => {
    const w = (kind: Parameters<typeof statusSkillOverlay>[1]) =>
      statusSkillOverlay("paralysis", kind).find(
        (t) => t.skillName === "Critical Status",
      )!.weight;
    expect(w("dual-blades")).toBeGreaterThan(w("sword-shield"));
    expect(w("sword-shield")).toBeGreaterThan(w("heavy-bowgun"));
    expect(w("bow")).toBeLessThan(w("light-bowgun"));
  });

  it("adds the coating Functionality jewel only on Bow", () => {
    const bow = statusSkillOverlay("paralysis", "bow").map((t) => t.skillName);
    expect(bow).toContain(STATUS_FUNCTIONALITY_SKILL.paralysis);
    expect(
      statusSkillOverlay("paralysis", "dual-blades").map((t) => t.skillName),
    ).not.toContain(STATUS_FUNCTIONALITY_SKILL.paralysis);
    expect(STATUS_FUNCTIONALITY_SKILL.paralysis).toBe("Para Functionality");
  });

  it("drops Burst for Dual Blades only, and never recommends Foray", () => {
    expect(statusExtraDroppedSkills("dual-blades")).toContain("Burst");
    expect(statusExtraDroppedSkills("long-sword")).not.toContain("Burst");
    for (const kind of ["dual-blades", "sword-shield", "bow"] as const) {
      expect(
        statusSkillOverlay("poison", kind).map((t) => t.skillName),
      ).not.toContain("Foray");
    }
  });
});
