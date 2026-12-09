export type {
  WeaponKind,
  ArmorSlot,
  SkillKind,
  BuildObjectiveKind,
  DecorationSlots,
  CharmDecorationSlot,
  SkillGrant,
  GogmaFocus,
  ArtianReinforcement,
  BowgunAmmoRow,
  RandomPins,
  BuildLoadout,
} from "./domain/types.js";
export { ARMOR_SLOTS } from "./domain/types.js";
export { DAMAGE_SCORE_ENABLED } from "./domain/flags.js";

export type {
  EquipmentCatalog,
  SkillDef,
  SkillIconKind,
  WeaponDef,
  ArmorDef,
  DecorationDef,
  CharmDef,
} from "./catalog/types.js";
export { maxSkillLevel } from "./catalog/types.js";
export {
  catalogFromSnapshot,
  gogmaFocusFromAffinity,
} from "./catalog/from-snapshot.js";
export type { MhdbSnapshotLike } from "./catalog/from-snapshot.js";

export { aggregateSkills } from "./skills/aggregate.js";
export type { AggregatedSkill } from "./skills/aggregate.js";

export { assertValidEquipmentSlots } from "./validation/equipment.js";
export type { DecorationPlacement } from "./validation/equipment.js";
export { validateBuild } from "./validation/build.js";
export type { BuildIssue, BuildValidationResult } from "./validation/build.js";

export { scoreExpectedDamage } from "./damage/expected.js";
export type { ExpectedDamageResult } from "./damage/expected.js";

export { optimizeBuild } from "./optimize/optimize.js";
export {
  idealCharmFromTargets,
  IDEAL_CHARM_SLOTS,
} from "./optimize/ideal-charm.js";
export {
  CHARM_SKILL1_LEVEL_CAP,
  CHARM_OTHER_LEVEL_CAP,
  CHARM_MAX_INNATE_SKILLS,
  cheapestDecoSlotForSkill,
  charmInnateMaxLevel,
  clampCharmInnateLevel,
} from "./rng/charm-rules.js";
export {
  scoreSkills,
  scoreSkillLevels,
  marginalSkillScore,
} from "./optimize/score.js";
export {
  greedyFillDecorations,
  packDecorationsForBuild,
  marginalTargetValue,
} from "./optimize/decorations.js";
export type {
  SkillTarget,
  OptimizeMode,
  OptimizeRequest,
  OptimizeResult,
  ScoredBuild,
  MarginalGain,
} from "./optimize/types.js";

export type { WeaponPlugin, WeaponRegistry, PhysicalDamageType } from "./plugins/types.js";
export {
  defaultWeaponRegistry,
  getPlugin,
  enabledPlugins,
} from "./plugins/registry.js";
export { bowPlugin } from "./plugins/bow.js";
export { lightBowgunPlugin } from "./plugins/light-bowgun.js";
export { heavyBowgunPlugin } from "./plugins/heavy-bowgun.js";
export { gunlancePlugin } from "./plugins/gunlance.js";
export { longSwordPlugin } from "./plugins/long-sword.js";
export { dualBladesPlugin } from "./plugins/dual-blades.js";
export { swordShieldPlugin } from "./plugins/sword-shield.js";

export {
  estimateBuildDifficulty,
  resolveGogmaPoolSizes,
} from "./rng/difficulty.js";
export type {
  BuildDifficulty,
  GogmaDifficulty,
  CharmDifficulty,
  GogmaPoolConfig,
  CharmTierConfig,
} from "./rng/difficulty.js";
export {
  listGogmaSkillPool,
  pickBestGogmaPair,
  pickTopGogmaPairs,
  estimateGogmaPairScore,
  scoreGogmaSkillActivability,
  gogmaArmorPieceBonus,
  gogmaActivationScoreBonus,
  gogmaThresholdBonus,
  armorSlotsCoveringSkill,
  preferenceWeightFor,
} from "./rng/gogma-pool.js";
export type {
  GogmaSkillPool,
  GogmaPair,
  GogmaPreferenceMap,
} from "./rng/gogma-pool.js";
export {
  applyTranscendence,
  predictTranscendenceSlots,
  DEFAULT_TRANSCENDENCE_SLOT_RULE,
} from "./rng/transcendence.js";
export type {
  TranscendenceEntry,
  TranscendenceSlotRule,
} from "./rng/transcendence.js";
