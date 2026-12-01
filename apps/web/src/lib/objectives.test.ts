import { describe, expect, it } from "vitest";
import { wantsElementSkills } from "./objectives";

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
