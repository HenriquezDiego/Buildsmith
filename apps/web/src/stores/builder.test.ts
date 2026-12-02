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
