export { MhdbClient, MHDB_BASE_URL } from "./ingest/mhdb-client.js";
export type { MhdbLocale } from "./ingest/mhdb-client.js";
export { parseGameSnapshot } from "./ingest/parse-snapshot.js";
export {
  writeSnapshotCache,
  readSnapshotCache,
  defaultCacheRoot,
  versionDirName,
} from "./ingest/cache.js";
export { runIngest } from "./ingest/run-ingest.js";
export type { IngestResult } from "./ingest/run-ingest.js";

export { validateSnapshotIntegrity } from "./integrity/validate-snapshot.js";
export type {
  IntegrityIssue,
  IntegrityReport,
} from "./integrity/validate-snapshot.js";

export { VerificationTag } from "./schemas/verification.js";
export type { VerifiedSource, UnverifiedSource } from "./schemas/verification.js";

export { GameSnapshotSchema, SnapshotManifestSchema } from "./schemas/snapshot.js";
export type { GameSnapshot, SnapshotManifest } from "./schemas/snapshot.js";
export { SkillSchema } from "./schemas/skill.js";
export { WeaponSchema } from "./schemas/weapon.js";
export { ArmorSchema } from "./schemas/armor.js";
export { DecorationSchema } from "./schemas/decoration.js";
export { CharmSchema } from "./schemas/charm.js";
export { MonsterSchema } from "./schemas/monster.js";
export { toEngineCatalog } from "./map/to-engine-catalog.js";
