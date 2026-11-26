import { describe, expect, it } from "vitest";
import { miniSnapshot } from "../__fixtures__/mini-snapshot.js";
import { parseGameSnapshot } from "../ingest/parse-snapshot.js";
import { validateSnapshotIntegrity } from "./validate-snapshot.js";
import type { GameSnapshot } from "../schemas/snapshot.js";

describe("validateSnapshotIntegrity", () => {
  it("accepts the mini fixture", () => {
    const report = validateSnapshotIntegrity(miniSnapshot);
    expect(report.issues).toEqual([]);
    expect(report.ok).toBe(true);
  });

  it("flags unknown skill references", () => {
    const broken: GameSnapshot = structuredClone(miniSnapshot);
    const firstSkill = broken.armor[0]?.skills[0];
    if (!firstSkill) throw new Error("fixture missing armor skill");
    firstSkill.skill.id = 99999;
    const report = validateSnapshotIntegrity(broken);
    expect(report.ok).toBe(false);
    expect(report.issues.some((i) => i.code === "missing-skill")).toBe(true);
  });

  it("flags manifest count mismatches", () => {
    const broken: GameSnapshot = structuredClone(miniSnapshot);
    broken.manifest.counts.skills = 99;
    const report = validateSnapshotIntegrity(broken);
    expect(report.ok).toBe(false);
    expect(report.issues.some((i) => i.code === "count-mismatch")).toBe(true);
  });
});

describe("parseGameSnapshot", () => {
  it("round-trips fixture-shaped raw data", () => {
    const parsed = parseGameSnapshot({
      manifest: miniSnapshot.manifest,
      skills: miniSnapshot.skills,
      weapons: miniSnapshot.weapons,
      armor: miniSnapshot.armor,
      decorations: miniSnapshot.decorations,
      charms: miniSnapshot.charms,
      monsters: miniSnapshot.monsters,
    });
    expect(parsed.manifest.counts.monsters).toBe(1);
    expect(parsed.monsters[0]?.parts[0]?.multipliers.slash).toBe(0.6);
  });
});
