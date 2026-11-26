import { z } from "zod";
import { UnverifiedSourceSchema } from "../schemas/verification.js";

export const CharmRarityTierSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Drop rate among glowing-stone appraisals, 0–1. */
  probability: z.number().min(0).max(1),
});

export const CharmRngProfileSchema = z.object({
  id: z.literal("charm-rng-v1"),
  attribution: UnverifiedSourceSchema,
  tiers: z.array(CharmRarityTierSchema).min(1),
  notes: z.string().optional(),
});

export const GogmaSkillPreferenceSchema = z.object({
  /** Exact mhdb skill name. */
  skillName: z.string(),
  /** Higher = preferred for ideal Gogma rolls (meta opinion, not game files). */
  weight: z.number().positive(),
});

export const GogmaRngProfileSchema = z.object({
  id: z.literal("gogma-skills-v1"),
  attribution: UnverifiedSourceSchema,
  /** Pool sizes used when catalog enumeration is unavailable. */
  setPoolSize: z.number().int().positive(),
  groupPoolSize: z.number().int().positive(),
  /** If true, exclude skills whose name matches these substrings (festival, etc.). */
  excludeNameSubstrings: z.array(z.string()).default([]),
  /**
   * Curated set/group preference for ideal rolls (NO VERIFICADO).
   * Used so activability tie-breaks do not pick arbitrary low-id skills.
   */
  skillPreferences: z.array(GogmaSkillPreferenceSchema).default([]),
  resetSkillCostNote: z.string().optional(),
  notes: z.string().optional(),
});

export const TranscendenceSlotRuleSchema = z.object({
  /** How many left-aligned slot positions rarity 5 upgrades by +1. */
  rarity5Positions: z.number().int().positive(),
  /** How many left-aligned slot positions rarity 6 upgrades by +1. */
  rarity6Positions: z.number().int().positive(),
  maxSlotLevel: z.number().int().positive(),
});

export const TranscendenceProfileSchema = z.object({
  id: z.literal("transcendence-v1"),
  attribution: UnverifiedSourceSchema,
  /** Optional per-piece overrides; empty when using the slot rule only. */
  entries: z.array(
    z.object({
      armorId: z.number().int().optional(),
      rarity: z.number().int().optional(),
      slotsAfter: z.array(z.number().int()).optional(),
      defenseBonus: z.number().optional(),
    }),
  ),
  /**
   * Community slot formula (NO VERIFICADO). When present + assumeTranscendence,
   * engine upgrades R5/R6 slots even without per-piece entries.
   */
  slotUpgradeRule: TranscendenceSlotRuleSchema.optional(),
  available: z.boolean(),
});

/** Gogma Artian reinforcement bonus kinds (community / wiki naming). */
export const ReinforcementKindSchema = z.enum([
  "attack",
  "affinity",
  "element",
  "sharpness-ammo",
]);

export const ReinforcementTierSchema = z.enum(["II", "III", "EX"]);

export const ReinforcementBonusSchema = z.object({
  kind: ReinforcementKindSchema,
  tier: ReinforcementTierSchema,
});

export const ReinforcementValueRowSchema = z.object({
  kind: ReinforcementKindSchema,
  tier: ReinforcementTierSchema,
  /**
   * Flat bonus: attack (unbloated raw), affinity (%), element (flat),
   * sharpness (points) / ammo (+capacity).
   */
  value: z.number(),
  unit: z.enum(["attack", "affinity-percent", "element", "sharpness", "ammo"]),
});

export const IdealReinforcementPresetSchema = z.object({
  weaponKind: z.string().min(1),
  /** Optional element/raw tag for overlays later. */
  focus: z.enum(["element", "raw"]).default("element"),
  bonuses: z.array(ReinforcementBonusSchema).length(5),
  notes: z.string().optional(),
});

export const ArtianReinforcementProfileSchema = z.object({
  id: z.literal("artian-reinforcement-v1"),
  attribution: UnverifiedSourceSchema,
  /** Exactly five reinforcement slots on a fully reinforced Artian/Gogma weapon. */
  slotCount: z.literal(5),
  /**
   * Community rule: at most this many bonuses of the same kind at EX.
   * (Monster Hunter Wiki Gogma Artian — NO VERIFICADO vs game files.)
   */
  maxSameKindEx: z.number().int().positive(),
  values: z.array(ReinforcementValueRowSchema).min(1),
  /** Element EX/II vary by weapon; default used when weapon-specific row absent. */
  elementDefaults: z.object({
    II: z.number(),
    EX: z.number(),
  }),
  idealPresets: z.array(IdealReinforcementPresetSchema).min(1),
  notes: z.string().optional(),
});

export type CharmRngProfile = z.infer<typeof CharmRngProfileSchema>;
export type GogmaRngProfile = z.infer<typeof GogmaRngProfileSchema>;
export type TranscendenceProfile = z.infer<typeof TranscendenceProfileSchema>;
export type ReinforcementBonus = z.infer<typeof ReinforcementBonusSchema>;
export type ArtianReinforcementProfile = z.infer<
  typeof ArtianReinforcementProfileSchema
>;
