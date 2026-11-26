import { z } from "zod";
import { UnverifiedSourceSchema, VerifiedSourceSchema } from "../schemas/verification.js";

export const MetaSkillTargetSchema = z.object({
  skillName: z.string().min(1),
  weight: z.number().positive(),
});

export const MetaProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  weaponKind: z.enum([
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
  ]),
  description: z.string(),
  targets: z.array(MetaSkillTargetSchema).min(1),
  attribution: z.union([VerifiedSourceSchema, UnverifiedSourceSchema]),
});

export type MetaProfile = z.infer<typeof MetaProfileSchema>;
