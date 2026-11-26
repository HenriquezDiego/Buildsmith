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
 * skillPreferences: Game8 Gogmazios weapons guide tiers (NO VERIFICADO).
 */
export const GOGMA_RNG_PROFILE: GogmaRngProfile = GogmaRngProfileSchema.parse({
  id: "gogma-skills-v1",
  attribution: {
    tag: "NO_VERIFICADO",
    source: "https://game8.co/games/Monster-Hunter-Wilds/archives/571311",
    consultedAt: "2026-11-26",
    notes:
      "Pool sizes 21/15 from community; preference weights from Game8 Best Set/Group tables. Not mhdb game-file data.",
  },
  setPoolSize: 21,
  groupPoolSize: 15,
  excludeNameSubstrings: ["festival", "seasonal", "event"],
  skillPreferences: [
    // S-tier community staples called out by user + Game8 ★★★
    { skillName: "Gore Magala's Tyranny", weight: 12 },
    { skillName: "Gogmapocalypse", weight: 12 },
    { skillName: "Lord's Soul", weight: 12 },
    // Game8 ★★★ sets
    { skillName: "Leviathan's Fury", weight: 8 },
    { skillName: "Seregios's Tenacity", weight: 8 },
    { skillName: "Jin Dahaad's Revolt", weight: 8 },
    { skillName: "Fulgur Anjanath's Will", weight: 8 },
    { skillName: "Ebony Odogaron's Power", weight: 8 },
    { skillName: "Omega Resonance", weight: 8 },
    { skillName: "Soul of the Dark Knight", weight: 8 },
    // Game8 ★★ sets
    { skillName: "Rey Dau's Voltage", weight: 4 },
    { skillName: "Nu Udra's Mutiny", weight: 4 },
    { skillName: "Guardian Arkveld's Vitality", weight: 4 },
    { skillName: "Arkveld's Hunger", weight: 4 },
    { skillName: "Zoh Shia's Pulse", weight: 4 },
    { skillName: "Xu Wu's Vigor", weight: 4 },
    // Game8 ★ sets
    { skillName: "Uth Duna's Cover", weight: 2 },
    { skillName: "Doshaguma's Might", weight: 2 },
    { skillName: "Mizutsune's Prowess", weight: 2 },
    // Game8 groups ★★ / ★
    { skillName: "Lord's Fury", weight: 5 },
    { skillName: "Fortifying Pelt", weight: 2 },
    { skillName: "Guardian's Pulse", weight: 2 },
  ],
  resetSkillCostNote:
    "Skill reset uses Gogma materials (Tarred Devices / related) — exact costs NO VERIFICADO in this profile.",
  notes:
    "Exact combo odds ≈ 1/(setPool×groupPool) assuming uniform independent rolls. Preference weights are meta opinion for ideal-mode ranking.",
});

/**
 * Transcendence slot rule from community guides — NOT from mhdb.
 * R5: +1 on 3 positions; R6: +1 on 2; cap 3; R7/R8 unchanged.
 */
export const TRANSCENDENCE_PROFILE: TranscendenceProfile =
  TranscendenceProfileSchema.parse({
    id: "transcendence-v1",
    attribution: {
      tag: "NO_VERIFICADO",
      source: "https://game8.co/games/Monster-Hunter-Wilds/archives/571459",
      consultedAt: "2026-11-26",
      notes:
        "mhdb has no transcendence payload. Slot rule from Game8 Armor Transcending Guide (+ Fextralife consensus). Defense caps not applied in v1 skill optimizer.",
    },
    entries: [],
    slotUpgradeRule: {
      rarity5Positions: 3,
      rarity6Positions: 2,
      maxSlotLevel: 3,
    },
    available: true,
  });
