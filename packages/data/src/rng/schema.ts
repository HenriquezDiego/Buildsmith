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

export const TranscendenceProfileSchema = z.object({
  id: z.literal("transcendence-v1"),
  attribution: UnverifiedSourceSchema,
  /** Empty until curated rows exist — engine must not invent slots. */
  entries: z.array(
    z.object({
      armorId: z.number().int().optional(),
      rarity: z.number().int().optional(),
      slotsAfter: z.array(z.number().int()).optional(),
      defenseBonus: z.number().optional(),
    }),
  ),
  available: z.boolean(),
});

export type CharmRngProfile = z.infer<typeof CharmRngProfileSchema>;
export type GogmaRngProfile = z.infer<typeof GogmaRngProfileSchema>;
export type TranscendenceProfile = z.infer<typeof TranscendenceProfileSchema>;
