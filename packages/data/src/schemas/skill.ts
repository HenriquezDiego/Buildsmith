import { z } from "zod";
import { SkillKindSchema } from "./common.js";

export const SkillRankSchema = z
  .object({
    id: z.number().int(),
    level: z.number().int().positive(),
    name: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    setPiecesRequired: z.number().int().positive().nullable().optional(),
    skill: z.object({ id: z.number().int() }).passthrough(),
  })
  .passthrough();

export const SkillSchema = z
  .object({
    id: z.number().int(),
    gameId: z.number().int().optional(),
    name: z.string(),
    kind: SkillKindSchema,
    description: z.string().nullable().optional(),
    ranks: z.array(SkillRankSchema).min(1),
  })
  .passthrough();

export type Skill = z.infer<typeof SkillSchema>;
