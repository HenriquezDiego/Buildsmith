import { z } from "zod";
import { ArmorSchema } from "./armor.js";
import { CharmSchema } from "./charm.js";
import { DecorationSchema } from "./decoration.js";
import { MonsterSchema } from "./monster.js";
import { SkillSchema } from "./skill.js";
import { WeaponSchema } from "./weapon.js";

export const SnapshotManifestSchema = z.object({
  schemaVersion: z.literal(1),
  source: z.literal("wilds.mhdb.io"),
  mhdbVersion: z.string().min(1),
  locale: z.string().min(2),
  fetchedAt: z.string().datetime(),
  counts: z.object({
    skills: z.number().int().nonnegative(),
    weapons: z.number().int().nonnegative(),
    armor: z.number().int().nonnegative(),
    decorations: z.number().int().nonnegative(),
    charms: z.number().int().nonnegative(),
    monsters: z.number().int().nonnegative(),
  }),
});

export type SnapshotManifest = z.infer<typeof SnapshotManifestSchema>;

export const GameSnapshotSchema = z.object({
  manifest: SnapshotManifestSchema,
  skills: z.array(SkillSchema),
  weapons: z.array(WeaponSchema),
  armor: z.array(ArmorSchema),
  decorations: z.array(DecorationSchema),
  charms: z.array(CharmSchema),
  monsters: z.array(MonsterSchema),
});

export type GameSnapshot = z.infer<typeof GameSnapshotSchema>;
