import { z } from "zod";

export const SkillKindSchema = z.enum(["armor", "weapon", "set", "group"]);
export type SkillKind = z.infer<typeof SkillKindSchema>;

export const WeaponKindSchema = z.enum([
  "bow",
  "light-bowgun",
  "heavy-bowgun",
  "great-sword",
  "long-sword",
  "sword-shield",
  "dual-blades",
  "hammer",
  "hunting-horn",
  "lance",
  "gunlance",
  "switch-axe",
  "charge-blade",
  "insect-glaive",
]);
export type WeaponKind = z.infer<typeof WeaponKindSchema>;

export const ArmorKindSchema = z.enum([
  "head",
  "chest",
  "arms",
  "waist",
  "legs",
]);
export type ArmorKind = z.infer<typeof ArmorKindSchema>;

/** Nested skill pointer as returned by mhdb on equipment. */
export const SkillRefSchema = z
  .object({
    id: z.number().int(),
    name: z.string().optional(),
    kind: SkillKindSchema.optional(),
  })
  .passthrough();

export const SkillRankOnItemSchema = z
  .object({
    id: z.number().int(),
    level: z.number().int().positive(),
    name: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    setPiecesRequired: z.number().int().positive().nullable().optional(),
    skill: SkillRefSchema,
  })
  .passthrough();

export const DamageSchema = z.object({
  raw: z.number(),
  display: z.number(),
});
