import { z } from "zod";
import { DamageSchema, SkillRankOnItemSchema, WeaponKindSchema } from "./common.js";

const WeaponSpecialSchema = z
  .object({
    id: z.number().int().optional(),
    kind: z.enum(["element", "status"]),
    damage: DamageSchema,
    hidden: z.boolean().optional(),
  })
  .passthrough();

const BowgunAmmoSchema = z
  .object({
    id: z.number().int().optional(),
    kind: z.string(),
    level: z.number().int().positive(),
    capacity: z.number().int().nonnegative(),
    rapid: z.boolean().optional(),
  })
  .passthrough();

export const WeaponSchema = z
  .object({
    id: z.number().int(),
    gameId: z.number().int().optional(),
    name: z.string(),
    kind: WeaponKindSchema,
    rarity: z.number().int().positive(),
    damage: DamageSchema,
    affinity: z.number(),
    slots: z.array(z.number().int().nonnegative()),
    skills: z.array(SkillRankOnItemSchema),
    specials: z.array(WeaponSpecialSchema).optional(),
    series: z
      .object({
        id: z.number().int(),
        name: z.string().optional(),
      })
      .passthrough()
      .nullable()
      .optional(),
    /** Bow */
    coatings: z.array(z.string()).optional(),
    /** Bowguns */
    ammo: z.array(BowgunAmmoSchema).optional(),
    specialAmmo: z.string().nullable().optional(),
    /** Gunlance shelling (Normal / Long / Wide) + level from mhdb */
    shell: z.string().nullable().optional(),
    shellLevel: z.number().int().positive().nullable().optional(),
  })
  .passthrough();

export type Weapon = z.infer<typeof WeaponSchema>;
