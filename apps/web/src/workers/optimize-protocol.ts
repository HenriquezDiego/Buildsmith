import type { GameSnapshot } from "@buildsmith/data";
import type {
  EquipmentCatalog,
  OptimizeRequest,
  OptimizeResult,
} from "@buildsmith/engine";
import type { OptimizeJobMode } from "./optimize-job";

export type OptimizeWorkerInitMessage = {
  type: "init";
  initId: number;
  catalog: EquipmentCatalog;
  snapshot: GameSnapshot;
};

export type OptimizeWorkerOptimizeMessage = {
  type: "optimize";
  id: number;
  mode: OptimizeJobMode;
  request: OptimizeRequest;
};

export type OptimizeWorkerInMessage =
  | OptimizeWorkerInitMessage
  | OptimizeWorkerOptimizeMessage;

export type OptimizeWorkerOkMessage = {
  type: "result";
  id: number;
  ok: true;
  result: OptimizeResult;
};

export type OptimizeWorkerErrMessage = {
  type: "result";
  id: number;
  ok: false;
  error: string;
};

export type OptimizeWorkerReadyMessage = {
  type: "ready";
  initId: number;
};

export type OptimizeWorkerOutMessage =
  | OptimizeWorkerReadyMessage
  | OptimizeWorkerOkMessage
  | OptimizeWorkerErrMessage;
