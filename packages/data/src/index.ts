/** Browser-safe public API. Node-only ingest/cache live under ./ingest and are not re-exported. */

export { MhdbClient, MHDB_BASE_URL } from "./ingest/mhdb-client.js";
export type { MhdbLocale } from "./ingest/mhdb-client.js";
export { parseGameSnapshot } from "./ingest/parse-snapshot.js";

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
export { META_PROFILES, metaProfilesForWeapon } from "./meta/profiles.js";
export {
  WEAPON_SKILL_PRIORITIES,
  targetsFromWeaponPriority,
  weaponSkillPriorityFor,
} from "./meta/weapon-priorities.js";
export {
  WEAPON_EXPERT_ORDER,
  allWeaponExpertPacks,
  gogmaExcludeNameSubstringsFor,
  mergeGogmaSkillPreferences,
  weaponExpertPackFor,
} from "./meta/weapon-expert-packs.js";
export type {
  EnabledExpertWeapon,
  ReferenceBuildCheck,
  WeaponExpertPack,
} from "./meta/weapon-expert-packs.js";
export {
  ammoSkillOverlayForGogmaFocus,
  BASELINE_AMMO_SKILL_NAMES,
  gogmaFocusLabel,
  gogmaFocusMechanicSummary,
  gunlanceShellForFocus,
} from "./meta/gogma-focus.js";
export {
  HBG_SPECIAL_AMMO_OPTIONS,
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoLabel,
  hbgSpecialAmmoOverlay,
} from "./meta/hbg-special-ammo.js";
export type { HbgSpecialAmmo } from "./meta/hbg-special-ammo.js";
export {
  isStatusKey,
  STATUS_ATTACK_SKILL,
  STATUS_ATTRIBUTION,
  STATUS_DROPPED_SKILL_NAMES,
  STATUS_FUNCTIONALITY_SKILL,
  STATUS_KEYS,
  statusExtraDroppedSkills,
  statusSkillOverlay,
} from "./meta/status-objective.js";
export type {
  StatusKey,
  StatusSkillTarget,
} from "./meta/status-objective.js";
export { rangedCustomizationPicks } from "./meta/ranged-customization.js";
export type {
  RangedCustomizationPick,
  RangedCustomizationWeapon,
} from "./meta/ranged-customization.js";
export {
  BOWGUN_CUSTOMIZATION_POOLS,
  bowgunCustomizationPoolFor,
} from "./meta/bowgun-customization-pools.js";
export type {
  BowgunCustomizationPool,
  BowgunModId,
  BowgunSpecialId,
} from "./meta/bowgun-customization-pools.js";
export {
  GOGMA_PIN_SYNERGIES,
  augmentTargetsWithPins,
} from "./meta/pin-synergies.js";
export type {
  PinSynergyEntry,
  PinTargetAugment,
} from "./meta/pin-synergies.js";
export {
  MetaProfileSchema,
  WeaponSkillPrioritySchema,
} from "./meta/schema.js";
export type {
  MetaProfile,
  WeaponSkillPriority,
  WeaponSkillPriorityEntry,
} from "./meta/schema.js";

export {
  ARTIAN_REINFORCEMENT_PROFILE,
  CHARM_RNG_PROFILE,
  GOGMA_RNG_PROFILE,
  TRANSCENDENCE_PROFILE,
  idealReinforcementsFor,
  reinforcementLabel,
  reinforcementValue,
} from "./rng/profiles.js";
export type {
  ArtianReinforcementProfile,
  CharmRngProfile,
  GogmaRngProfile,
  ReinforcementBonus,
  TranscendenceProfile,
} from "./rng/schema.js";
