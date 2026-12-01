import { describe, expect, it } from "vitest";
import { wikiSkillIconUrl } from "./wiki-icons";

describe("wikiSkillIconUrl", () => {
  it("resolves hyphenated skills via space-normalized names", () => {
    expect(wikiSkillIconUrl("Wide-Range")).toMatch(/Wide-range_skill/);
    expect(wikiSkillIconUrl("Self-Improvement")).toMatch(/Self-improvement_skill/);
  });

  it("resolves possessive set skills without double-s keys", () => {
    expect(wikiSkillIconUrl("Rathalos's Flare")).toMatch(/Rathalos_flare_skill/);
    expect(wikiSkillIconUrl("Gravios's Protection")).toMatch(
      /Gravioss_protection_skill/,
    );
  });

  it("resolves TU4 set/group skills that previously fell back to SVG", () => {
    expect(wikiSkillIconUrl("Lord's Soul")).toMatch(/Adrenaline_skill/);
    expect(wikiSkillIconUrl("Gogmapocalypse")).toMatch(/Mutual_hostility/);
    expect(wikiSkillIconUrl("Leviathan's Fury")).toMatch(/Mutual_hostility/);
    expect(wikiSkillIconUrl("Master's Touch")).toMatch(/Masters_touch_skill/);
  });
});
