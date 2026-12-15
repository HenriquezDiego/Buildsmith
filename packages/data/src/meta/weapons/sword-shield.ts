import { defineWeaponMeta } from "./types.js";

/**
 * Sword & Shield — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const SWORD_SHIELD = defineWeaponMeta({
  weaponKind: "sword-shield",
  priority: {
    id: "sword-shield-baseline-tu4",
    weaponKind: "sword-shield",
    name: "Sword & Shield — TU4 baseline",
    description:
      "Wilds SnS Guide §2.1 (BK/Mopop): armor WEX5 + Max Might3 + Burst1 + Agitator + Antivirus(Gore); weapon Crit Boost + Master's Touch + Offensive Guard3. Crit Element / Coalescence near-worthless; Counterstrike does not proc off Perfect Guard.",
    priorities: [
      // Weapon gems first — CB point-for-point beats OG+Ele Attack (guide §2.1C).
      { rank: 1, skillName: "Critical Boost", weight: 3.45, role: "weapon" },
      { rank: 2, skillName: "Weakness Exploit", weight: 3.35, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.2,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Master's Touch",
        weight: 3.1,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 3.0,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Offensive Guard",
        weight: 2.9,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Burst",
        weight: 2.75,
        role: "core",
        usefulLevel: 1,
      },
      { rank: 8, skillName: "Agitator", weight: 2.65, role: "core" },
      {
        rank: 9,
        skillName: "Latent Power",
        weight: 2.35,
        role: "core",
      },
      {
        rank: 10,
        skillName: "Adrenaline Rush",
        weight: 2.05,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 11,
        skillName: "Flayer",
        weight: 1.85,
        role: "filler",
        usefulLevel: 1,
      },
      // Guide ranks AB 1–3 above Crit Eye; soft-cap 3 (no space for 4–5 yet).
      {
        rank: 12,
        skillName: "Attack Boost",
        weight: 1.4,
        role: "weapon",
        usefulLevel: 3,
      },
      { rank: 13, skillName: "Critical Eye", weight: 1.15, role: "filler" },
      {
        rank: 14,
        skillName: "Handicraft",
        weight: 1.05,
        role: "weapon",
        usefulLevel: 1,
      },
      // Incidental on Gore armor — do not gem for (guide §2.1A rank 4–5).
      {
        rank: 15,
        skillName: "Coalescence",
        weight: 0.65,
        role: "filler",
        usefulLevel: 1,
      },
      {
        rank: 16,
        skillName: "Critical Element",
        weight: 0.5,
        role: "filler",
        usefulLevel: 1,
      },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Sword and Shield Guide by BK, MOPOP, HungryDave, PokerDew — §2.1 Skill Priority / §3.1 Kyrie Verd (https://docs.google.com/document/d/1AUrozQQ77v71PAN-HkXdCjHSzC4QM0zFlDmT6RhEZSM); https://mobalytics.gg/mhw/builds/endgame-sword-and-shield-meta; https://wiggler.pet/wilds/endgame/sword_and_shield",
      consultedAt: "2026-12-14",
      patch: "TU4.5",
      notes:
        "Re-checked against guide v1.4.3 (TU4.51): §2.1 tiers unchanged; every §3.2 Kyrie set gems Crit Boost 3 + Offensive Guard 3 // Element Attack 1 + Master's Touch, god charm adds Crit Eye 3 or Attack Boost 4 (equal DPS). Best weapon = Kyrie Verd (Gogma). Element Focus slightly preferred over Attack Focus (<0.05% DPS; better affinity for Master's Touch). Weapon gems Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft). Armor Lord's Soul + Gore Magala's Tyranny + Antivirus3; Burst soft-cap 1. Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Jin Dahaad's Revolt often free with Lord's Soul AT Jin pieces.",
    },
  },
  pack: {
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
    consultedAt: "2026-12-14",
    patch: "TU4.5",
    notes:
      "BK/Mopop SnS Guide §2.1: Lord's Soul #1 group; Gore+Antivirus package; Burst soft-cap 1; Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Element Focus slightly > Attack Focus for MT affinity. Kyrie Verd gems: Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft).",
  },
});
