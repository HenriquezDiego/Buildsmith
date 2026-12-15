import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  WEAPON_EXPERT_ORDER,
  weaponExpertPackFor,
} from "../weapon-expert-packs.js";
import { weaponSkillPriorityFor } from "../weapon-priorities.js";
import { WEAPON_METAS, weaponMetaFor } from "./index.js";

/**
 * Invariants every weapon must satisfy. Weapon-specific expectations
 * (weights, sources) belong next to each weapon's file.
 */

describe("one-file-per-weapon registry", () => {
  it("registers each weapon once and keeps priority, pack and kind in sync", () => {
    const kinds = WEAPON_METAS.map((m) => m.weaponKind);
    expect(new Set(kinds).size).toBe(kinds.length);
    // One registry, one order: the expertization queue.
    expect(kinds).toEqual([...WEAPON_EXPERT_ORDER]);
    for (const meta of WEAPON_METAS) {
      expect(meta.priority.weaponKind, meta.weaponKind).toBe(meta.weaponKind);
      expect(meta.pack.weaponKind, meta.weaponKind).toBe(meta.weaponKind);
      expect(weaponMetaFor(meta.weaponKind)).toBe(meta);
      // The public lookups serve the registered object, not a copy.
      expect(weaponSkillPriorityFor(meta.weaponKind)).toBe(meta.priority);
      expect(weaponExpertPackFor(meta.weaponKind)).toBe(meta.pack);
    }
  });
});

describe.each(WEAPON_EXPERT_ORDER)("%s priorities", (kind) => {
  const priority = () => weaponSkillPriorityFor(kind)!;
  const pack = () => weaponExpertPackFor(kind)!;

  it("is attributed to community consensus for TU4", () => {
    const { attribution } = priority();
    expect(attribution.tag).toBe("NO_VERIFICADO");
    expect(attribution.source.length).toBeGreaterThan(8);
    expect(attribution.patch).toMatch(/^TU4/);
  });

  it("ranks Agitator above Attack Boost", () => {
    const by = (name: string) =>
      priority().priorities.find((x) => x.skillName === name);
    const agitator = by("Agitator");
    const attack = by("Attack Boost");
    expect(agitator).toBeDefined();
    expect(attack).toBeDefined();
    expect(agitator!.rank).toBeLessThan(attack!.rank);
    expect(agitator!.weight).toBeGreaterThan(attack!.weight);
  });

  it("numbers ranks 1..n without gaps and never lists a skill twice", () => {
    const rows = priority().priorities;
    const ranks = rows.map((r) => r.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(rows.map((_, i) => i + 1));
    const names = rows.map((r) => r.skillName);
    expect(new Set(names).size).toBe(names.length);
  });

  it("never gives a lower rank a bigger weight", () => {
    const rows = [...priority().priorities].sort((a, b) => a.rank - b.rank);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i]!.weight, `${rows[i]!.skillName} after ${rows[i - 1]!.skillName}`)
        .toBeLessThanOrEqual(rows[i - 1]!.weight);
    }
  });

  it("only requires skills the list actually has, within their soft-cap", () => {
    for (const [skill, min] of Object.entries(pack().minLevels ?? {})) {
      const row = priority().priorities.find((r) => r.skillName === skill);
      expect(row, `${skill} must be listed to be required`).toBeDefined();
      if (row?.usefulLevel !== undefined) {
        expect(row.usefulLevel, skill).toBeGreaterThanOrEqual(min);
      }
    }
  });
});

/**
 * Skill names are matched by exact text at runtime and silently skipped when
 * unknown, so a typo ("Earplug") would quietly drop a skill. Check them
 * against the local mhdb cache (`pnpm --filter @buildsmith/data ingest`).
 * The cache is gitignored, so this runs on machines that have ingested.
 */
function cachedSkillNames(): Set<string> | null {
  const root = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../../..",
    ".cache",
    "mhdb",
  );
  if (!existsSync(root)) return null;
  const versions = readdirSync(root).sort();
  for (const version of versions.reverse()) {
    const file = path.join(root, version, "skills.json");
    if (!existsSync(file)) continue;
    const skills = JSON.parse(readFileSync(file, "utf8")) as Array<{
      name: string;
    }>;
    return new Set(skills.map((s) => s.name));
  }
  return null;
}

const catalogNames = cachedSkillNames();

describe.skipIf(catalogNames === null)("skill names exist in the mhdb catalog", () => {
  it.each(WEAPON_EXPERT_ORDER)("%s uses only real skill names", (kind) => {
    const known = catalogNames!;
    const priority = weaponSkillPriorityFor(kind)!;
    const pack = weaponExpertPackFor(kind)!;
    const used = new Map<string, string>();
    const add = (where: string, names: Iterable<string>) => {
      for (const n of names) if (!used.has(n)) used.set(n, where);
    };
    add("priorities", priority.priorities.map((p) => p.skillName));
    add("rawOverlay", (pack.rawOverlay ?? []).map((t) => t.skillName));
    add("minLevels", Object.keys(pack.minLevels ?? {}));
    add("softCaps", Object.keys(pack.softCaps));
    // dpsNeverSkills is a "never promote" guard list: a name the catalog lacks
    // (Carving Master, Diversion) is harmless, so it is not checked here.
    add("gogmaSkillPreferences", Object.keys(pack.gogmaSkillPreferences));
    add("preferredSets", pack.preferredSets);
    add("preferredGroups", pack.preferredGroups);
    const unknown = [...used].filter(([n]) => !known.has(n));
    expect(
      unknown.map(([n, where]) => `${n} (${where})`),
      `${kind}: names missing from the catalog`,
    ).toEqual([]);
  });
});
