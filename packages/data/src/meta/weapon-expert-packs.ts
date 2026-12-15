import type { WeaponKind } from "@buildsmith/engine";
import { WEAPON_METAS } from "./weapons/index.js";

/**
 * Expert meta packs per enabled weapon (ADR 0009).
 *
 * Order = expertization queue. HBG already has the deepest overlays;
 * Bow is first because it is the default UI path and TU4 Gogmazios meta
 * shifted set preference to Gogmapocalypse.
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

const LEGACY_PACKS: readonly WeaponExpertPack[] = [
  {
    weaponKind: "sword-shield",
    preferredFocus: "element",
    gogmaSkillPreferences: {
      // Guide §2.1B: Lord's Soul is the only good group; Gore / Odo / Gog / Scorcher S-tier sets.
      "Lord's Soul": 14,
      "Gore Magala's Tyranny": 13,
      "Ebony Odogaron's Power": 10,
      Gogmapocalypse: 10,
      "Rathalos's Flare": 9,
      "Jin Dahaad's Revolt": 8,
      "Fulgur Anjanath's Will": 3,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Carving Master",
      "Counterstrike",
      "Charge Master",
      "Airborne",
      "Convert Element",
      "Elemental Absorption",
    ],
    softCaps: {
      Burst: 1,
      "Maximum Might": 3,
      Antivirus: 3,
      "Master's Touch": 1,
      "Offensive Guard": 3,
      "Attack Boost": 3,
      Flayer: 1,
      "Adrenaline Rush": 1,
      Coalescence: 1,
      "Critical Element": 1,
      Handicraft: 1,
    },
    // §2.1C: Element Attack is weapon tier 3 (with AB / Crit Eye); sets ride the OG3 // Element Attack 1 jewel.
    elementAttack: { weight: 1.5, usefulLevel: 1 },
    preferredSets: [
      "Gore Magala's Tyranny",
      "Ebony Odogaron's Power",
      "Gogmapocalypse",
      "Rathalos's Flare",
      "Jin Dahaad's Revolt",
    ],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "sns-guard",
        label:
          "Kyrie Verd meta — Crit Boost + MT + OG + WEX/MaxMight/Burst1/Antivirus; no Counterstrike/Crit Element gemming",
        mustInclude: [
          "Critical Boost",
          "Weakness Exploit",
          "Maximum Might",
          "Master's Touch",
          "Offensive Guard",
          "Burst",
          "Antivirus",
          "Agitator",
          "Latent Power",
        ],
        mustExclude: ["Counterstrike", "Charge Master"],
      },
      {
        id: "sns-ele",
        label: "Element Focus Kyrie — still raw-skewed; Crit Element stays filler",
        mustInclude: [
          "Critical Boost",
          "Offensive Guard",
          "Master's Touch",
          "Weakness Exploit",
        ],
        mustExclude: ["Charge Master", "Counterstrike"],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/1AUrozQQ77v71PAN-HkXdCjHSzC4QM0zFlDmT6RhEZSM",
      "https://mobalytics.gg/mhw/builds/endgame-sword-and-shield-meta",
      "https://wiggler.pet/wilds/endgame/sword_and_shield",
    ],
    consultedAt: "2026-12-11",
    patch: "TU4.5",
    notes:
      "BK/Mopop SnS Guide §2.1: Lord's Soul #1 group; Gore+Antivirus package; Burst soft-cap 1; Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Element Focus slightly > Attack Focus for MT affinity. Kyrie Verd gems: Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft).",
  },
];

for (const meta of WEAPON_METAS) {
  if (LEGACY_PACKS.some((p) => p.weaponKind === meta.weaponKind)) {
    throw new Error(
      `${meta.weaponKind} pack is defined in meta/weapons/ and in weapon-expert-packs.ts; delete the legacy block`,
    );
  }
}

/** Migrated and legacy packs together, always in expertization order. */
const PACKS: readonly WeaponExpertPack[] = [
  ...WEAPON_METAS.map((m) => m.pack),
  ...LEGACY_PACKS,
].sort(
  (a, b) =>
    WEAPON_EXPERT_ORDER.indexOf(a.weaponKind) -
    WEAPON_EXPERT_ORDER.indexOf(b.weaponKind),
);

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
 * Pack weights win on collision; Festival/carve stay crushed.
 */
export function mergeGogmaSkillPreferences(
  base: Readonly<Record<string, number>>,
  weaponKind: WeaponKind,
): Record<string, number> {
  const pack = weaponExpertPackFor(weaponKind);
  if (!pack) return { ...base };
  return { ...base, ...pack.gogmaSkillPreferences };
}

export function gogmaExcludeNameSubstringsFor(
  weaponKind: WeaponKind,
  base: readonly string[] = [],
): string[] {
  const pack = weaponExpertPackFor(weaponKind);
  const extra = pack?.excludeNameSubstrings ?? [];
  return [...new Set([...base, ...extra])];
}
