import type { WeaponKind } from "@buildsmith/engine";
import { WEAPON_METAS } from "./weapons/index.js";

/**
 * Expert meta packs per enabled weapon (ADR 0009).
 *
 * The data lives in `meta/weapons/<weapon>.ts`; this module defines the pack
 * type and serves the packs. Order = expertization queue (Bow first because
 * it is the default UI path).
 *
 * All packs are NO_VERIFICADO community consensus — not game files.
 */

export const WEAPON_EXPERT_ORDER = [
  "bow",
  "light-bowgun",
  "heavy-bowgun",
  "gunlance",
  "long-sword",
  "dual-blades",
  "sword-shield",
] as const satisfies readonly WeaponKind[];

export type EnabledExpertWeapon = (typeof WEAPON_EXPERT_ORDER)[number];

export type ReferenceBuildCheck = {
  /** Short label for audits / docs. */
  id: string;
  /** Human-readable scenario. */
  label: string;
  /** Skills that must appear in the effective priority list for this scenario. */
  mustInclude: readonly string[];
  /** Skills that must NOT appear (or weight 0) in this scenario. */
  mustExclude?: readonly string[];
};

export type WeaponExpertPack = {
  weaponKind: EnabledExpertWeapon;
  /** Preferred Gogma Focus for ideal DPS (UI default bias). */
  preferredFocus: "attack" | "affinity" | "element";
  /**
   * Gogma set/group preference weights merged on top of GOGMA_RNG_PROFILE
   * when optimizing this weapon (higher = ideal beam prefers that roll).
   */
  gogmaSkillPreferences: Readonly<Record<string, number>>;
  /** Extra name substrings to exclude from Gogma rolls (fashion / carve). */
  excludeNameSubstrings: readonly string[];
  /**
   * Skills that must never be treated as DPS beam targets for this weapon
   * (comfort / wrong package). Baseline may still list comfort with role
   * comfort — these are hard "do not promote" names for audits.
   */
  dpsNeverSkills: readonly string[];
  /** Soft-caps called out for audits (skill → usefulLevel). */
  softCaps: Readonly<Record<string, number>>;
  /**
   * Element Attack target when an element is selected; default weight 3, level 3.
   * `withoutElementSkills` keeps it even when the rest of the element package is stripped.
   */
  elementAttack?: {
    weight: number;
    usefulLevel: number;
    withoutElementSkills?: boolean;
  };
  /** Replaces baseline / Focus weights when no element skills apply (raw objective). */
  rawOverlay?: ReadonlyArray<{
    skillName: string;
    weight: number;
    usefulLevel?: number;
  }>;
  /**
   * Hard floors (skill → minimum level). Builds below a floor are heavily
   * penalized by the optimizer and the UI shows "≥N" instead of "≤N".
   */
  minLevels?: Readonly<Record<string, number>>;
  /** Preferred set/group skill names for notes + audits. */
  preferredSets: readonly string[];
  preferredGroups: readonly string[];
  referenceBuilds: readonly ReferenceBuildCheck[];
  sources: readonly string[];
  consultedAt: string;
  patch: string;
  notes: string;
};

/** Every weapon's pack, in expertization order (`WEAPON_METAS` order). */
const PACKS: readonly WeaponExpertPack[] = WEAPON_METAS.map((m) => m.pack);

const BY_KIND = new Map(
  PACKS.map((p) => [p.weaponKind, p] as const),
);

export function weaponExpertPackFor(
  weaponKind: WeaponKind,
): WeaponExpertPack | undefined {
  return BY_KIND.get(weaponKind as EnabledExpertWeapon);
}

export function allWeaponExpertPacks(): readonly WeaponExpertPack[] {
  return PACKS;
}

/**
 * Merge global Gogma RNG preferences with the weapon expert pack.
 *
 * Only base prefs the weapon cares about survive: `preferredSets`,
 * `preferredGroups`, and any key the pack overrides in
 * `gogmaSkillPreferences`. That way a Game8 ★ group like Lord's Fury does
 * not seed Gunlance armor when the pack only wants Lord's Soul — piece
 * skills and gem slots decide instead. Pack weights win on collision.
 */
export function mergeGogmaSkillPreferences(
  base: Readonly<Record<string, number>>,
  weaponKind: WeaponKind,
): Record<string, number> {
  const pack = weaponExpertPackFor(weaponKind);
  if (!pack) return { ...base };
  const keep = new Set<string>([
    ...pack.preferredSets,
    ...pack.preferredGroups,
    ...Object.keys(pack.gogmaSkillPreferences),
  ]);
  const filtered: Record<string, number> = {};
  for (const [name, weight] of Object.entries(base)) {
    if (keep.has(name)) filtered[name] = weight;
  }
  return { ...filtered, ...pack.gogmaSkillPreferences };
}

export function gogmaExcludeNameSubstringsFor(
  weaponKind: WeaponKind,
  base: readonly string[] = [],
): string[] {
  const pack = weaponExpertPackFor(weaponKind);
  const extra = pack?.excludeNameSubstrings ?? [];
  return [...new Set([...base, ...extra])];
}
