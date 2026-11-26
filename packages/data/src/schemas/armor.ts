import { z } from "zod";
import { ArmorKindSchema, SkillRankOnItemSchema } from "./common.js";

export const ArmorSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    kind: ArmorKindSchema,
    rank: z.string(),
    rarity: z.number().int().positive(),
    defense: z.object({
      base: z.number(),
      max: z.number(),
    }),
    resistances: z.object({
      fire: z.number(),
      water: z.number(),
      ice: z.number(),
      thunder: z.number(),
      dragon: z.number(),
    }),
    slots: z.array(z.number().int().nonnegative()),
    skills: z.array(SkillRankOnItemSchema),
    armorSet: z
      .object({
        id: z.number().int(),
        name: z.string().optional(),
      })
      .passthrough()
      .nullable()
      .optional(),
  })
  .passthrough();

export type Armor = z.infer<typeof ArmorSchema>;
