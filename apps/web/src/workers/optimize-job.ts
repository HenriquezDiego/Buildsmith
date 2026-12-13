import type { GameSnapshot } from "@buildsmith/data";
import {
  idealCharmFromTargets,
  optimizeBuild,
  type EquipmentCatalog,
  type OptimizeRequest,
  type OptimizeResult,
} from "@buildsmith/engine";
import { reachableCatalog } from "../lib/objectives";

/** UI build case; Worker maps reachable → engine mode "ideal" on a filtered catalog. */
export type OptimizeJobMode = "ideal" | "reachable" | "pinned";

export type OptimizeJobInput = {
  mode: OptimizeJobMode;
  request: OptimizeRequest;
};

/**
 * Pure catalog prep + optimizeBuild (ADR 0006 beam). Used by the Worker and tests.
 */
export function runOptimizeJob(
  catalog: EquipmentCatalog,
  snapshot: GameSnapshot,
  input: OptimizeJobInput,
): OptimizeResult {
  const { mode, request } = input;

  if (mode === "ideal") {
    const idealCharm = idealCharmFromTargets(catalog, request.targets);
    return optimizeBuild(catalog, {
      ...request,
      mode: "ideal",
      pins: { charm: idealCharm },
      fillLeftoverWithComfort: true,
    });
  }

  if (mode === "reachable") {
    const reachCat = reachableCatalog(catalog, snapshot);
    return optimizeBuild(reachCat, {
      ...request,
      mode: "ideal",
      reserveComfortSlots: 3,
      // Holes DPS/filler could not use still get swappable comfort jewels.
      fillLeftoverWithComfort: true,
    });
  }

  return optimizeBuild(catalog, {
    ...request,
    mode: "pinned",
    fillLeftoverWithComfort: true,
  });
}
