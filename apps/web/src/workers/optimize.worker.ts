/// <reference lib="webworker" />

import type { GameSnapshot } from "@buildsmith/data";
import type { EquipmentCatalog } from "@buildsmith/engine";
import { runOptimizeJob } from "./optimize-job";
import type {
  OptimizeWorkerInMessage,
  OptimizeWorkerOutMessage,
} from "./optimize-protocol";

let catalog: EquipmentCatalog | null = null;
let snapshot: GameSnapshot | null = null;

function post(msg: OptimizeWorkerOutMessage): void {
  self.postMessage(msg);
}

self.onmessage = (event: MessageEvent<OptimizeWorkerInMessage>) => {
  const data = event.data;
  if (data.type === "init") {
    catalog = data.catalog;
    snapshot = data.snapshot;
    post({ type: "ready", initId: data.initId });
    return;
  }

  if (data.type === "optimize") {
    if (!catalog || !snapshot) {
      post({
        type: "result",
        id: data.id,
        ok: false,
        error: "Optimize worker not initialized with catalog.",
      });
      return;
    }
    try {
      const result = runOptimizeJob(catalog, snapshot, {
        mode: data.mode,
        request: data.request,
      });
      post({ type: "result", id: data.id, ok: true, result });
    } catch (e) {
      post({
        type: "result",
        id: data.id,
        ok: false,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
};
