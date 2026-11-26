import { z } from "zod";
import { SkillRankOnItemSchema } from "./common.js";

export const CharmRankSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    level: z.number().int().positive(),
    rarity: z.number().int().positive(),
    skills: z.array(SkillRankOnItemSchema),
  })
  .passthrough();

export const CharmSchema = z
  .object({
    id: z.number().int(),
    gameId: z.number().int().optional(),
    /** mhdb uses `random` for RNG talismans (skills empty). */
    random: z.boolean().optional(),
    ranks: z.array(CharmRankSchema).min(1),
  })
  .passthrough();

export type Charm = z.infer<typeof CharmSchema>;
