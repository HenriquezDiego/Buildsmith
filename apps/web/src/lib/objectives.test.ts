import { describe, expect, it } from "vitest";
import { effectivePriorityRows, wantsElementSkills } from "./objectives";

describe("effectivePriorityRows", () => {
  it("injects Artillery/SAB/Focus and demotes Crit Boost for Wyvernblast", () => {
    const rows = effectivePriorityRows(
      "heavy-bowgun",
      "raw",
      "attack",
      "wyvernblast",
    );
    const artillery = rows.find((r) => r.skillName === "Artillery");
    const sab = rows.find((r) => r.skillName === "Special Ammo Boost");
    const focus = rows.find((r) => r.skillName === "Focus");
    const critBoost = rows.find((r) => r.skillName === "Critical Boost");
    expect(artillery?.usefulLevel).toBe(3);
    expect(sab).toBeDefined();
    expect(focus).toBeDefined();
    expect(artillery!.weight).toBeGreaterThan(critBoost?.weight ?? 0);
    expect(sab!.weight).toBeGreaterThan(critBoost?.weight ?? 0);
    expect(artillery!.rank).toBeLessThan(critBoost?.rank ?? 999);
    // Special ammo does not crit — overlay must demote Crit Boost below 2.
    expect(critBoost!.weight).toBeLessThan(2);
  });

  it("omits Artillery when HBG special ammo is none", () => {
    const rows = effectivePriorityRows(
      "heavy-bowgun",
      "raw",
      "attack",
      "none",
    );
    expect(rows.find((r) => r.skillName === "Artillery")).toBeUndefined();
  });

  it("raises LS Burst to 5 only on Element Focus (full element)", () => {
    const burst = (focus: "attack" | "element") =>
      effectivePriorityRows("long-sword", "water", focus).find(
        (r) => r.skillName === "Burst",
      );
    expect(burst("element")?.usefulLevel).toBe(5);
    expect(burst("attack")?.usefulLevel).toBe(1);
  });
});

describe("wantsElementSkills", () => {
  it("is false for Raw objective", () => {
    expect(wantsElementSkills("raw", "bow", "element")).toBe(false);
  });

  it("is true for elemental Bow regardless of Focus (coatings still deal element)", () => {
    expect(wantsElementSkills("fire", "bow", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "bow", "element")).toBe(true);
  });

  it("is false for LBG/HBG Attack or Affinity Focus (Normal/Pierce physical tables)", () => {
    expect(wantsElementSkills("fire", "light-bowgun", "attack")).toBe(false);
    expect(wantsElementSkills("fire", "heavy-bowgun", "affinity")).toBe(false);
  });

  it("is true for LBG/HBG Element Focus with an element selected", () => {
    expect(wantsElementSkills("thunder", "light-bowgun", "element")).toBe(true);
  });

  it("is false for Gunlance even with an element selected (shelling is raw)", () => {
    expect(wantsElementSkills("dragon", "gunlance", "attack")).toBe(false);
    expect(wantsElementSkills("dragon", "gunlance", "element")).toBe(false);
    expect(wantsElementSkills("raw", "gunlance", "attack")).toBe(false);
  });

  it("is false for LS Attack/Affinity Focus (raw / element-flavored) and true for Element Focus", () => {
    expect(wantsElementSkills("fire", "long-sword", "attack")).toBe(false);
    expect(wantsElementSkills("fire", "long-sword", "affinity")).toBe(false);
    expect(wantsElementSkills("fire", "long-sword", "element")).toBe(true);
  });

  it("is true for Dual Blades with an element regardless of Focus (element-skewed weapon)", () => {
    expect(wantsElementSkills("fire", "dual-blades", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "dual-blades", "affinity")).toBe(true);
    expect(wantsElementSkills("fire", "dual-blades", "element")).toBe(true);
    expect(wantsElementSkills("raw", "dual-blades", "element")).toBe(false);
  });

  it("is true for Sword & Shield with an element regardless of Focus (element-matched Kyrie Verd)", () => {
    expect(wantsElementSkills("fire", "sword-shield", "attack")).toBe(true);
    expect(wantsElementSkills("fire", "sword-shield", "element")).toBe(true);
    expect(wantsElementSkills("raw", "sword-shield", "element")).toBe(false);
  });
});
