import type { EquipmentCatalog } from "../catalog/types.js";
import type { BuildLoadout } from "../domain/types.js";

export type RngAttribution = {
  tag: "NO_VERIFICADO" | "VERIFIED";
  source: string;
};

export type GogmaDifficulty = {
  kind: "gogma-skills";
  setPoolSize: number;
  groupPoolSize: number;
  /** Uniform independent roll assumption. */
  exactPairProbability: number;
  expectedRolls: number;
  pinned: boolean;
  attribution: RngAttribution;
};

export type CharmDifficulty = {
  kind: "charm-rng";
  /** Best-matching tier probability if name known; else null. */
  tierProbability: number | null;
  tierName: string | null;
  pinned: boolean;
  attribution: RngAttribution;
};

export type BuildDifficulty = {
  gogma?: GogmaDifficulty;
  charm?: CharmDifficulty;
  /** True when ideal path leans on Artian/Gogma weapon without pins. */
  usesUnpinnedArtian: boolean;
  transcendence: {
    assumed: boolean;
    applied: boolean;
    reason: string;
  };
};

export type GogmaPoolConfig = {
  setPoolSize: number;
  groupPoolSize: number;
  excludeNameSubstrings?: readonly string[];
  attribution: RngAttribution;
};

export type CharmTierConfig = {
  tiers: readonly { name: string; probability: number }[];
  attribution: RngAttribution;
};

export function resolveGogmaPoolSizes(
  catalog: EquipmentCatalog,
  config: GogmaPoolConfig,
): { setPoolSize: number; groupPoolSize: number } {
  const exclude = (config.excludeNameSubstrings ?? []).map((s) =>
    s.toLowerCase(),
  );
  const filtered = [...catalog.skills.values()].filter((s) => {
    const n = s.name.toLowerCase();
    return !exclude.some((x) => n.includes(x));
  });
  const setCount = filtered.filter((s) => s.kind === "set").length;
  const groupCount = filtered.filter((s) => s.kind === "group").length;
  return {
    setPoolSize: setCount > 0 ? setCount : config.setPoolSize,
    groupPoolSize: groupCount > 0 ? groupCount : config.groupPoolSize,
  };
}

/**
 * Estimates RNG difficulty for a loadout. Probabilities are profile-driven
 * (typically NO_VERIFICADO) — never presented as mhdb facts.
 */
export function estimateBuildDifficulty(
  build: BuildLoadout,
  catalog: EquipmentCatalog,
  options: {
    gogma?: GogmaPoolConfig;
    charm?: CharmTierConfig;
    assumeTranscendence?: boolean;
    transcendenceApplied?: boolean;
  } = {},
): BuildDifficulty {
  const weapon = catalog.weapons.get(build.weaponId);
  const usesArtian = weapon?.isArtian === true;
  const gogmaPinned = build.pins?.gogma !== undefined;

  let gogma: GogmaDifficulty | undefined;
  if (options.gogma && (usesArtian || gogmaPinned)) {
    // Odds use curated pool sizes (NO_VERIFICADO). Catalog counts are for UI pickers only.
    const setPoolSize = options.gogma.setPoolSize;
    const groupPoolSize = options.gogma.groupPoolSize;
    const exactPairProbability = 1 / (setPoolSize * groupPoolSize);
    gogma = {
      kind: "gogma-skills",
      setPoolSize,
      groupPoolSize,
      exactPairProbability,
      expectedRolls: 1 / exactPairProbability,
      pinned: gogmaPinned,
      attribution: options.gogma.attribution,
    };
  }

  let charm: CharmDifficulty | undefined;
  if (options.charm && (build.pins?.charm || build.charmId !== undefined)) {
    const charmDef =
      build.charmId !== undefined
        ? catalog.charms.get(build.charmId)
        : undefined;
    const isRandom = Boolean(build.pins?.charm) || charmDef?.random === true;
    if (isRandom) {
      const tier =
        options.charm.tiers.find((t) =>
          charmDef?.name.toLowerCase().includes(t.name.toLowerCase().split(" ")[0] ?? ""),
        ) ?? null;
      charm = {
        kind: "charm-rng",
        tierProbability: tier?.probability ?? null,
        tierName: tier?.name ?? null,
        pinned: Boolean(build.pins?.charm),
        attribution: options.charm.attribution,
      };
    }
  }

  const assume = options.assumeTranscendence === true;
  const applied = options.transcendenceApplied === true;

  return {
    ...(gogma ? { gogma } : {}),
    ...(charm ? { charm } : {}),
    usesUnpinnedArtian: usesArtian && !gogmaPinned,
    transcendence: {
      assumed: assume,
      applied,
      reason: applied
        ? "Curated transcendence rows applied."
        : assume
          ? "Transcendence assumed but no curated rows — slots unchanged (ADR 0008)."
          : "Transcendence not assumed.",
    },
  };
}
