import { ArmorSchema } from "../schemas/armor.js";
import { CharmSchema } from "../schemas/charm.js";
import { DecorationSchema } from "../schemas/decoration.js";
import { MonsterSchema } from "../schemas/monster.js";
import {
  GameSnapshotSchema,
  type GameSnapshot,
  type SnapshotManifest,
} from "../schemas/snapshot.js";
import { SkillSchema } from "../schemas/skill.js";
import { WeaponSchema } from "../schemas/weapon.js";
import { z } from "zod";

function parseArray<T>(
  label: string,
  schema: z.ZodType<T>,
  rows: unknown[],
): T[] {
  const out: T[] = [];
  for (let i = 0; i < rows.length; i++) {
    const parsed = schema.safeParse(rows[i]);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new Error(
        `${label}[${i}] invalid: ${issue?.path.join(".") ?? "?"} — ${issue?.message ?? "unknown"}`,
      );
    }
    out.push(parsed.data);
  }
  return out;
}

export type RawSnapshotPayload = {
  manifest: SnapshotManifest;
  skills: unknown[];
  weapons: unknown[];
  armor: unknown[];
  decorations: unknown[];
  charms: unknown[];
  monsters: unknown[];
};

export function parseGameSnapshot(raw: RawSnapshotPayload): GameSnapshot {
  const skills = parseArray("skills", SkillSchema, raw.skills);
  const weapons = parseArray("weapons", WeaponSchema, raw.weapons);
  const armor = parseArray("armor", ArmorSchema, raw.armor);
  const decorations = parseArray(
    "decorations",
    DecorationSchema,
    raw.decorations,
  );
  const charms = parseArray("charms", CharmSchema, raw.charms);
  const monsters = parseArray("monsters", MonsterSchema, raw.monsters);

  return GameSnapshotSchema.parse({
    manifest: {
      ...raw.manifest,
      counts: {
        skills: skills.length,
        weapons: weapons.length,
        armor: armor.length,
        decorations: decorations.length,
        charms: charms.length,
        monsters: monsters.length,
      },
    },
    skills,
    weapons,
    armor,
    decorations,
    charms,
    monsters,
  });
}
