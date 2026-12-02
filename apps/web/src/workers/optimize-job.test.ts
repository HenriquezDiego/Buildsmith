import { describe, expect, it } from "vitest";
import type { GameSnapshot } from "@buildsmith/data";
import { makeTestCatalog } from "../../../../packages/engine/src/__fixtures__/catalog.js";
import { runOptimizeJob } from "./optimize-job";

/** reachableCatalog ignores snapshot contents today; stub for the job API. */
const emptySnapshot = { manifest: { mhdbVersion: "test" } } as GameSnapshot;

describe("runOptimizeJob", () => {
  it("returns weighted-skills builds for ideal mode", () => {
    const catalog = makeTestCatalog();
    const skillId = [...catalog.skills.keys()][0]!;
    const result = runOptimizeJob(catalog, emptySnapshot, {
      mode: "ideal",
      request: {
        weaponKind: "bow",
        mode: "ideal",
        targets: [{ skillId, weight: 1 }],
        beamPerSlot: 2,
        topN: 1,
      },
    });
    expect(result.objective).toBe("weighted-skills");
    expect(result.mode).toBe("ideal");
    expect(Array.isArray(result.builds)).toBe(true);
  });

  it("runs reachable mode against craftable charms only", () => {
    const catalog = makeTestCatalog();
    const skillId = [...catalog.skills.keys()][0]!;
    const result = runOptimizeJob(catalog, emptySnapshot, {
      mode: "reachable",
      request: {
        weaponKind: "bow",
        mode: "ideal",
        targets: [{ skillId, weight: 1 }],
        beamPerSlot: 2,
        topN: 1,
      },
    });
    expect(result.objective).toBe("weighted-skills");
    expect(result.mode).toBe("ideal");
  });
});
