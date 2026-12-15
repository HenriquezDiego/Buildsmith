import type {
  BuildLoadout,
  GogmaFocus,
  RandomPins,
  WeaponKind,
} from "../domain/types.js";
import type { AggregatedSkill } from "../skills/aggregate.js";
import type {
  BuildDifficulty,
  CharmTierConfig,
  GogmaPoolConfig,
} from "../rng/difficulty.js";
import type {
  TranscendenceEntry,
  TranscendenceSlotRule,
} from "../rng/transcendence.js";

export type SkillTarget = {
  skillId: number;
  weight: number;
  /**
   * Soft-cap: levels at/under this get full weight; excess is nearly worthless.
   * Omit to score all levels up to the skill max.
   */
  usefulLevel?: number;
  /**
   * Floor the build should reach (e.g. Gunlance Artillery 3). Builds that fall
   * short are penalized so heavily that any build meeting the floor ranks first.
   */
  minLevel?: number;
};

export type OptimizeMode = "ideal" | "pinned";

export type OptimizeRequest = {
  weaponKind: WeaponKind;
  /** Optional fixed weapon; otherwise best bow/etc. is searched. */
  weaponId?: number;
  targets: readonly SkillTarget[];
  mode: OptimizeMode;
  pins?: RandomPins;
  /** Candidates kept per armor slot before enumeration. Default 10. */
  beamPerSlot?: number;
  /** How many builds to return. Default 5. */
  topN?: number;
  /** ADR 0008 — apply curated entries and/or community slot rule. */
  assumeTranscendence?: boolean;
  transcendenceEntries?: readonly TranscendenceEntry[];
  /** Community R5/R6 slot upgrade rule (NO VERIFICADO). */
  transcendenceSlotRule?: TranscendenceSlotRule;
  gogmaRng?: GogmaPoolConfig;
  charmRng?: CharmTierConfig;
  /**
   * Ideal Artian/Gogma reinforcement set (5 bonuses) from curated profile.
   * Applied when the chosen weapon is Artian and pins do not already fix them.
   */
  idealReinforcements?: readonly import("../domain/types.js").ArtianReinforcement[];
  /**
   * Prefer this Gogma Focus row (attack / affinity / element).
   * Filters ideal Artian candidates when Gogma finals exist for the weapon kind.
   */
  gogmaFocus?: GogmaFocus;
  /**
   * Reserve this many armor/charm jewel holes for comfort/utility packing
   * (Earplugs, Divine Blessing, Evade, …). Used by “reachable” builds.
   */
  reserveComfortSlots?: number;
  /**
   * After DPS packing, fill leftover holes with comfort jewels and mark them
   * swappable. Ideal mode — does not reserve slots ahead of DPS.
   */
  fillLeftoverWithComfort?: boolean;
};

export type ScoredBuild = {
  build: BuildLoadout;
  score: number;
  skills: AggregatedSkill[];
  difficulty?: BuildDifficulty;
};

export type MarginalGain = {
  pin: "charm" | "gogma";
  scoreWithPin: number;
  scoreWithoutPin: number;
  delta: number;
  bestWithoutPin: ScoredBuild;
};

export type OptimizeResult = {
  mode: OptimizeMode;
  /** Ranking is skill-weighted, not expected damage (ADR 0006). */
  objective: "weighted-skills";
  builds: ScoredBuild[];
  marginal?: MarginalGain[];
};
