import { z } from "zod";
import { UnverifiedSourceSchema, VerifiedSourceSchema } from "../schemas/verification.js";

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

export const MetaSkillTargetSchema = z.object({
  skillName: z.string().min(1),
  weight: z.number().positive(),
});

export const MetaProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  weaponKind: WeaponKindSchema,
  description: z.string(),
  targets: z.array(MetaSkillTargetSchema).min(1),
  attribution: z.union([VerifiedSourceSchema, UnverifiedSourceSchema]),
});

export type MetaProfile = z.infer<typeof MetaProfileSchema>;

/** Role hint for UI / soft-fill; not used by the beam scorer. */
export const SkillPriorityRoleSchema = z.enum([
  "core",
  "weapon",
  "element",
  "comfort",
  "filler",
]);

export const WeaponSkillPriorityEntrySchema = z.object({
  /** 1 = highest priority. */
  rank: z.number().int().positive(),
  skillName: z.string().min(1),
  /** Beam weight (ADR 0006); typically decreases with rank. */
  weight: z.number().positive(),
  role: SkillPriorityRoleSchema,
});

export const WeaponSkillPrioritySchema = z.object({
  id: z.string().min(1),
  weaponKind: WeaponKindSchema,
  name: z.string().min(1),
  description: z.string(),
  priorities: z.array(WeaponSkillPriorityEntrySchema).min(1),
  attribution: z.union([VerifiedSourceSchema, UnverifiedSourceSchema]),
});

export type WeaponSkillPriority = z.infer<typeof WeaponSkillPrioritySchema>;
export type WeaponSkillPriorityEntry = z.infer<
  typeof WeaponSkillPriorityEntrySchema
>;
