import { z } from "zod";
import { SkillRankOnItemSchema } from "./common.js";

export const DecorationSchema = z
  .object({
    id: z.number().int(),
    gameId: z.number().int().optional(),
    name: z.string(),
    slot: z.number().int().positive(),
    rarity: z.number().int().positive(),
    kind: z.enum(["weapon", "armor"]),
    skills: z.array(SkillRankOnItemSchema).min(1),
  })
  .passthrough();

export type Decoration = z.infer<typeof DecorationSchema>;
