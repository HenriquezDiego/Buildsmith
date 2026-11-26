import {
  CharmRngProfileSchema,
  GogmaRngProfileSchema,
  TranscendenceProfileSchema,
  type CharmRngProfile,
  type GogmaRngProfile,
  type TranscendenceProfile,
} from "./schema.js";

/** Community glowing-stone rarity split — NOT from mhdb. */
export const CHARM_RNG_PROFILE: CharmRngProfile = CharmRngProfileSchema.parse({
  id: "charm-rng-v1",
  attribution: {
    tag: "NO_VERIFICADO",
    source: "https://www.phantombrawlers.com/MHWilds/Talismans_RNG",
    consultedAt: "2026-11-26",
    notes:
      "Also mirrored by community charm-odds calculators (e.g. ni-null). Not game-file verified via mhdb.",
  },
  tiers: [
    { id: "unknown", name: "Unknown Charm", probability: 0.59 },
    { id: "historical", name: "Historical Charm", probability: 0.27 },
    { id: "secret", name: "Secret Charm", probability: 0.11 },
    { id: "golden-age", name: "Golden Age Charm", probability: 0.03 },
  ],
  notes: "Skill-group combination odds inside a rarity are not modeled in v1.",
});

/**
 * Gogma Artian set+group roll pool sizes from community consensus.
 * Exact skill lists resolved at runtime from catalog set/group skills.
 */
export const GOGMA_RNG_PROFILE: GogmaRngProfile = GogmaRngProfileSchema.parse({
  id: "gogma-skills-v1",
  attribution: {
    tag: "NO_VERIFICADO",
    source:
      "https://www.monsterhunterwiki.org/wiki/Gogma_Artian_Weapons_(MHWilds)",
    consultedAt: "2026-11-26",
    notes:
      "Pool sizes 21 set / 15 group from community (e.g. r/MonsterHunterMeta); wiki describes independent rolls. Cross-check Steam discussion odds.",
  },
  setPoolSize: 21,
  groupPoolSize: 15,
  excludeNameSubstrings: ["festival", "seasonal", "event"],
  resetSkillCostNote:
    "Skill reset uses Gogma materials (Tarred Devices / related) — exact costs NO VERIFICADO in this profile.",
  notes: "Exact combo odds ≈ 1/(setPool×groupPool) assuming uniform independent rolls.",
});

/** No verified transcendence table in mhdb — placeholder profile. */
export const TRANSCENDENCE_PROFILE: TranscendenceProfile =
  TranscendenceProfileSchema.parse({
    id: "transcendence-v1",
    attribution: {
      tag: "NO_VERIFICADO",
      source: "https://monsterhunterwiki.org/wiki/Template:MHWildsArmorSet/doc",
      consultedAt: "2026-11-26",
      notes:
        "Wiki documents transcend defense/slots fields; mhdb API has no transcendence payload. entries stay empty until curated.",
    },
    entries: [],
    available: false,
  });
