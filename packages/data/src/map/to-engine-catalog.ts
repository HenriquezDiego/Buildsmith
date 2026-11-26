import {
  catalogFromSnapshot,
  type EquipmentCatalog,
  type MhdbSnapshotLike,
} from "@buildsmith/engine";
import type { GameSnapshot } from "../schemas/snapshot.js";

/** Bridge: validated mhdb snapshot → engine catalog. */
export function toEngineCatalog(snapshot: GameSnapshot): EquipmentCatalog {
  // Zod passthrough + exactOptionalPropertyTypes make structural assignability noisy;
  // runtime shape matches MhdbSnapshotLike (validated by GameSnapshotSchema).
  return catalogFromSnapshot(snapshot as unknown as MhdbSnapshotLike);
}
