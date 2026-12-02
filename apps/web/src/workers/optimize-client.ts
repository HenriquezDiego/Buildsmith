import type { GameSnapshot } from "@buildsmith/data";
import type {
  EquipmentCatalog,
  OptimizeRequest,
  OptimizeResult,
} from "@buildsmith/engine";
import type { OptimizeJobMode } from "./optimize-job";
import type {
  OptimizeWorkerInMessage,
  OptimizeWorkerOutMessage,
} from "./optimize-protocol";

type Pending = {
  generation: number;
  resolve: (result: OptimizeResult) => void;
  reject: (error: Error) => void;
};

let worker: Worker | null = null;
let nextId = 1;
let initToken = 0;
let readyToken = -1;
let readyWaiters: Array<{ token: number; resolve: () => void }> = [];
let lastCatalog: EquipmentCatalog | null = null;
let lastSnapshot: GameSnapshot | null = null;
let activeGeneration = 0;
const pending = new Map<number, Pending>();

function handleWorkerMessage(event: MessageEvent<OptimizeWorkerOutMessage>): void {
  const msg = event.data;
  if (msg.type === "ready") {
    if (msg.initId !== initToken) return;
    readyToken = msg.initId;
    const waiters = readyWaiters.filter((w) => w.token === msg.initId);
    readyWaiters = readyWaiters.filter((w) => w.token !== msg.initId);
    for (const w of waiters) w.resolve();
    return;
  }

  if (msg.type === "result") {
    const entry = pending.get(msg.id);
    if (!entry) return;
    pending.delete(msg.id);
    if (entry.generation !== activeGeneration) {
      entry.reject(new Error("Optimize cancelled"));
      return;
    }
    if (msg.ok) entry.resolve(msg.result);
    else entry.reject(new Error(msg.error));
  }
}

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./optimize.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = handleWorkerMessage;
  worker.onerror = (ev) => {
    const err = new Error(ev.message || "Optimize worker error");
    for (const [, p] of pending) p.reject(err);
    pending.clear();
  };
  return worker;
}

function post(msg: OptimizeWorkerInMessage): void {
  getWorker().postMessage(msg);
}

/**
 * Ensure the Worker has the current catalog/snapshot. Re-inits only when the
 * catalog or snapshot object identity changes (e.g. force refresh).
 */
export function ensureOptimizeWorkerReady(
  catalog: EquipmentCatalog,
  snapshot: GameSnapshot,
): Promise<void> {
  getWorker();
  if (
    catalog === lastCatalog &&
    snapshot === lastSnapshot &&
    readyToken === initToken &&
    initToken > 0
  ) {
    return Promise.resolve();
  }

  lastCatalog = catalog;
  lastSnapshot = snapshot;
  initToken += 1;
  const token = initToken;
  readyToken = -1;
  post({ type: "init", initId: token, catalog, snapshot });

  return new Promise((resolve) => {
    if (readyToken === token) {
      resolve();
      return;
    }
    readyWaiters.push({ token, resolve });
  });
}

/** Bump generation and reject in-flight Worker promises (stale objective). */
export function bumpOptimizeGeneration(): number {
  activeGeneration += 1;
  const err = new Error("Optimize cancelled");
  for (const [, p] of pending) p.reject(err);
  pending.clear();
  return activeGeneration;
}

export function currentOptimizeGeneration(): number {
  return activeGeneration;
}

export type OptimizeInWorkerInput = {
  mode: OptimizeJobMode;
  request: OptimizeRequest;
  generation: number;
};

export function optimizeInWorker(
  input: OptimizeInWorkerInput,
): Promise<OptimizeResult> {
  const { mode, request, generation } = input;
  if (generation !== activeGeneration) {
    return Promise.reject(new Error("Optimize cancelled"));
  }

  const id = nextId++;
  return new Promise<OptimizeResult>((resolve, reject) => {
    pending.set(id, { generation, resolve, reject });
    post({ type: "optimize", id, mode, request });
  });
}

/** Test helper: reset singleton state between tests. */
export function __resetOptimizeClientForTests(): void {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  nextId = 1;
  initToken = 0;
  readyToken = -1;
  readyWaiters = [];
  lastCatalog = null;
  lastSnapshot = null;
  pending.clear();
  activeGeneration = 0;
}

/** Test helper: feed a Worker out-message into the client handler. */
export function __testHandleWorkerMessage(
  msg: OptimizeWorkerOutMessage,
): void {
  handleWorkerMessage({ data: msg } as MessageEvent<OptimizeWorkerOutMessage>);
}
