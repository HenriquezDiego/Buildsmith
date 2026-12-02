import { afterEach, describe, expect, it, vi } from "vitest";
import type { OptimizeResult } from "@buildsmith/engine";
import {
  __resetOptimizeClientForTests,
  __testHandleWorkerMessage,
  bumpOptimizeGeneration,
  currentOptimizeGeneration,
  optimizeInWorker,
} from "./optimize-client";

const emptyResult: OptimizeResult = {
  mode: "ideal",
  objective: "weighted-skills",
  builds: [],
};

afterEach(() => {
  __resetOptimizeClientForTests();
  vi.unstubAllGlobals();
});

describe("optimize-client generation", () => {
  it("bumpOptimizeGeneration increments and rejects in-flight work", async () => {
    const posts: unknown[] = [];
    class FakeWorker {
      onmessage: ((ev: MessageEvent) => void) | null = null;
      onerror: ((ev: ErrorEvent) => void) | null = null;
      postMessage(data: unknown) {
        posts.push(data);
      }
      terminate() {}
    }
    vi.stubGlobal(
      "Worker",
      vi.fn(function Worker() {
        return new FakeWorker();
      }),
    );

    const gen = bumpOptimizeGeneration();
    const promise = optimizeInWorker({
      mode: "ideal",
      generation: gen,
      request: {
        weaponKind: "bow",
        mode: "ideal",
        targets: [],
      },
    });

    expect(posts.some((p) => (p as { type: string }).type === "optimize")).toBe(
      true,
    );

    bumpOptimizeGeneration();
    await expect(promise).rejects.toThrow(/cancelled/i);
    expect(currentOptimizeGeneration()).toBeGreaterThan(gen);
  });

  it("resolves matching optimize results and ignores stale ids", async () => {
    class FakeWorker {
      onmessage: ((ev: MessageEvent) => void) | null = null;
      onerror: ((ev: ErrorEvent) => void) | null = null;
      postMessage(_data: unknown) {}
      terminate() {}
    }
    vi.stubGlobal(
      "Worker",
      vi.fn(function Worker() {
        return new FakeWorker();
      }),
    );

    const gen = bumpOptimizeGeneration();
    const promise = optimizeInWorker({
      mode: "ideal",
      generation: gen,
      request: {
        weaponKind: "bow",
        mode: "ideal",
        targets: [],
      },
    });

    // Stale id — no pending entry; should not throw.
    __testHandleWorkerMessage({
      type: "result",
      id: 999,
      ok: true,
      result: emptyResult,
    });

    __testHandleWorkerMessage({
      type: "result",
      id: 1,
      ok: true,
      result: emptyResult,
    });

    await expect(promise).resolves.toEqual(emptyResult);
  });
});
