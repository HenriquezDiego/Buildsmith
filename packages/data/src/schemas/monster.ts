import { z } from "zod";

export const DamageMultipliersSchema = z.object({
  slash: z.number(),
  blunt: z.number(),
  pierce: z.number(),
  fire: z.number(),
  water: z.number(),
  thunder: z.number(),
  ice: z.number(),
  dragon: z.number(),
  stun: z.number(),
});

export const MonsterPartSchema = z
  .object({
    id: z.number().int(),
    kind: z.string(),
    name: z.string().optional(),
    health: z.number().nullable().optional(),
    multipliers: DamageMultipliersSchema,
  })
  .passthrough();

export const MonsterSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    kind: z.string(),
    parts: z.array(MonsterPartSchema).min(1),
    weaknesses: z.array(z.unknown()).optional(),
    resistances: z.array(z.unknown()).optional(),
  })
  .passthrough();

export type Monster = z.infer<typeof MonsterSchema>;
