import {
  ArtianReinforcementProfileSchema,
  CharmRngProfileSchema,
  GogmaRngProfileSchema,
  TranscendenceProfileSchema,
  type ArtianReinforcementProfile,
  type CharmRngProfile,
  type GogmaRngProfile,
  type ReinforcementBonus,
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

/**
 * Gogma Artian reinforcement bonuses (5 slots) — NOT from mhdb.
 * Values: Monster Hunter Wiki Gogma Artian (TU4).
 * Ideal kinds: community meta (3 Attack + 2 Element for Bow) with tiers
 * capped at 2 EX per kind → 2× Attack EX + Attack III + 2× Element EX.
 */
export const ARTIAN_REINFORCEMENT_PROFILE: ArtianReinforcementProfile =
  ArtianReinforcementProfileSchema.parse({
    id: "artian-reinforcement-v1",
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "https://www.monsterhunterwiki.org/wiki/Gogma_Artian_Weapons_(MHWilds) ; https://mobalytics.gg/mhw/builds/endgame-bow-meta ; https://steamcommunity.com/sharedfiles/filedetails/?id=3435755325 ; https://www.reddit.com/r/MonsterHunterMeta/comments/1q8ytle/what_should_i_build_with_5_atk_rolls_on_gogma/",
      consultedAt: "2026-11-26",
      patch: "TU4",
      notes:
        "mhdb has no reinforcement payload. Bow ideal kinds 3 Atk + 2 Ele (Mobalytics/Steam/r/MonsterHunterMeta); god tiers 2 Atk EX + Atk III + 2 Ele EX (max 2 EX per kind). Element defaults ≈ Calamitous Angel wiki (40/60).",
    },
    slotCount: 5,
    maxSameKindEx: 2,
    values: [
      { kind: "attack", tier: "II", value: 6, unit: "attack" },
      { kind: "attack", tier: "III", value: 9, unit: "attack" },
      { kind: "attack", tier: "EX", value: 12, unit: "attack" },
      { kind: "affinity", tier: "II", value: 6, unit: "affinity-percent" },
      { kind: "affinity", tier: "III", value: 8, unit: "affinity-percent" },
      { kind: "affinity", tier: "EX", value: 10, unit: "affinity-percent" },
      {
        kind: "sharpness-ammo",
        tier: "EX",
        value: 2,
        unit: "ammo",
      },
    ],
    /** Calamitous Angel (Bow) from wiki element table. */
    elementDefaults: { II: 40, EX: 60 },
    idealPresets: [
      {
        weaponKind: "bow",
        focus: "element",
        bonuses: [
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "III" },
          { kind: "element", tier: "EX" },
          { kind: "element", tier: "EX" },
        ],
        notes:
          "3 Attack + 2 Element (Mobalytics/Steam/meta). Tiers: 2× Atk EX + Atk III + 2× Ele EX.",
      },
      // Same kinds for raw objective — Affinity-for-Arkveld is a special case, not the default ideal.
      {
        weaponKind: "bow",
        focus: "raw",
        bonuses: [
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "III" },
          { kind: "element", tier: "EX" },
          { kind: "element", tier: "EX" },
        ],
        notes: "Same as element ideal (3 Atk + 2 Ele); not Affinity.",
      },
      {
        weaponKind: "light-bowgun",
        focus: "element",
        bonuses: [
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "III" },
          { kind: "sharpness-ammo", tier: "EX" },
          { kind: "sharpness-ammo", tier: "EX" },
        ],
        notes:
          "LBG often cannot roll Element; 3 Attack + 2 Ammo (community / GameFAQs).",
      },
      {
        weaponKind: "heavy-bowgun",
        focus: "raw",
        bonuses: [
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "III" },
          { kind: "sharpness-ammo", tier: "EX" },
          { kind: "sharpness-ammo", tier: "EX" },
        ],
        notes: "HBG: 3 Attack + 2 Ammo (no Affinity in default ideal).",
      },
      {
        weaponKind: "heavy-bowgun",
        focus: "element",
        bonuses: [
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "EX" },
          { kind: "attack", tier: "III" },
          { kind: "sharpness-ammo", tier: "EX" },
          { kind: "sharpness-ammo", tier: "EX" },
        ],
        notes: "Same HBG ideal when objective is elemental.",
      },
    ],
    notes:
      "Ideal mode assumes fully reinforced Gogma Artian (5/5) with the preset above. Amend/reset RNG not simulated.",
  });

export function idealReinforcementsFor(
  weaponKind: string,
  focus: "element" | "raw" = "element",
  profile: ArtianReinforcementProfile = ARTIAN_REINFORCEMENT_PROFILE,
): ReinforcementBonus[] {
  const match =
    profile.idealPresets.find(
      (p) => p.weaponKind === weaponKind && p.focus === focus,
    ) ??
    profile.idealPresets.find((p) => p.weaponKind === weaponKind) ??
    profile.idealPresets[0];
  return match ? [...match.bonuses] : [];
}

export function reinforcementLabel(bonus: ReinforcementBonus): string {
  const kindLabel =
    bonus.kind === "sharpness-ammo"
      ? "Sharpness/Ammo"
      : bonus.kind.charAt(0).toUpperCase() + bonus.kind.slice(1);
  return `${kindLabel} ${bonus.tier}`;
}

export function reinforcementValue(
  bonus: ReinforcementBonus,
  profile: ArtianReinforcementProfile = ARTIAN_REINFORCEMENT_PROFILE,
): { value: number; unit: string } | null {
  if (bonus.kind === "element") {
    const v =
      bonus.tier === "EX"
        ? profile.elementDefaults.EX
        : bonus.tier === "II"
          ? profile.elementDefaults.II
          : null;
    if (v === null) return null;
    return { value: v, unit: "element" };
  }
  const row = profile.values.find(
    (r) => r.kind === bonus.kind && r.tier === bonus.tier,
  );
  if (!row) return null;
  return { value: row.value, unit: row.unit };
}
