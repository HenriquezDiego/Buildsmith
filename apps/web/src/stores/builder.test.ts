import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import { __resetOptimizeClientForTests } from "../workers/optimize-client";
import { useBuilderStore } from "./builder";

vi.mock("./catalog", () => ({
  useCatalogStore: () => ({
    catalog: null,
    snapshot: null,
    ready: false,
  }),
}));

beforeEach(() => {
  setActivePinia(createPinia());
  __resetOptimizeClientForTests();
});

describe("builder store stale clear", () => {
  it("clears result when weaponKind changes", async () => {
    const builder = useBuilderStore();
    builder.result = {
      mode: "ideal",
      objective: "weighted-skills",
      builds: [],
    };
    builder.runError = "previous";

    builder.weaponKind = "sword-shield";
    await nextTick();

    expect(builder.result).toBeNull();
    expect(builder.runError).toBeNull();
  });

  it("clears result when gogmaFocus changes", async () => {
    const builder = useBuilderStore();
    builder.result = {
      mode: "ideal",
      objective: "weighted-skills",
      builds: [],
    };

    builder.gogmaFocus = "attack";
    await nextTick();

    expect(builder.result).toBeNull();
  });

  it("applies a shared build without keeping the previous pins", async () => {
    const builder = useBuilderStore();
    builder.weaponKind = "bow";
    builder.pinGogmaSetId = 99;
    builder.pinCharmSkills = [
      { skillId: 7, level: 1 },
      { skillId: null, level: 1 },
      { skillId: null, level: 1 },
    ];
    builder.result = {
      mode: "ideal",
      objective: "weighted-skills",
      builds: [],
    };

    await builder.applySharedBuild({
      weapon: "gunlance",
      element: "raw",
      focus: "attack",
      hbg: "wyvernheart",
      mode: "pinned",
      charmSkills: [{ index: 2, skillId: 12, level: 2 }],
      charmSlots: [{ index: 0, size: 3, kind: "weapon" }],
      gogmaSetId: 4,
      gogmaGroupId: null,
    });

    expect(builder.weaponKind).toBe("gunlance");
    expect(builder.element).toBe("raw");
    expect(builder.hbgSpecialAmmo).toBe("wyvernheart");
    expect(builder.buildMode).toBe("pinned");
    expect(builder.pinCharmSkills[0]?.skillId).toBeNull();
    expect(builder.pinCharmSkills[2]).toEqual({ skillId: 12, level: 2 });
    expect(builder.pinCharmSlots[0]).toEqual({ size: 3, kind: "weapon" });
    expect(builder.pinGogmaSetId).toBe(4);
    expect(builder.pinGogmaGroupId).toBeNull();
    expect(builder.result).toBeNull();
    expect(builder.shareSnapshot("2026-04-15T01:28:18+00:00")).toMatchObject({
      weapon: "gunlance",
      element: "raw",
      mode: "pinned",
      charmSkills: [{ index: 2, skillId: 12, level: 2 }],
      gogmaSetId: 4,
      gogmaGroupId: null,
      dataVersion: "2026-04-15T01:28:18+00:00",
    });
  });

  it("clears result when buildMode changes", async () => {
    const builder = useBuilderStore();
    builder.result = {
      mode: "ideal",
      objective: "weighted-skills",
      builds: [],
    };

    builder.buildMode = "reachable";
    await nextTick();

    expect(builder.result).toBeNull();
  });
});
