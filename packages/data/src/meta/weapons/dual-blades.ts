import { defineWeaponMeta } from "./types.js";

/**
 * Dual Blades — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const DUAL_BLADES = defineWeaponMeta({
  weaponKind: "dual-blades",
  priority: {
    id: "dual-blades-baseline-tu4",
    weaponKind: "dual-blades",
    name: "Dual Blades — TU4 baseline",
    description:
      "Wilds Dual Blades Guide FAQ §7.6: sharpness comfort → Burst1 → AR1 → WEX1–5 → CS1 → Burst2–5 → Agitator → CS3 → AR2–5. Weapon Crit Boost + Master's Touch + Ele Attack/Crit Element. Element Focus Eternal Cusp.",
    priorities: [
      // Weapon gems + sharpness first (FAQ: sharpness comfort before damage stack).
      { rank: 1, skillName: "Critical Boost", weight: 3.4, role: "weapon" },
      {
        rank: 2,
        skillName: "Master's Touch",
        weight: 3.3,
        role: "weapon",
        usefulLevel: 1,
      },
      // FAQ armor order: Burst1 → AR1 → WEX → CS1 → Burst2–5 → Agitator → CS3 → AR2–5.
      {
        rank: 3,
        skillName: "Burst",
        weight: 3.2,
        role: "core",
        usefulLevel: 5,
      },
      { rank: 4, skillName: "Adrenaline Rush", weight: 3.15, role: "core" },
      { rank: 5, skillName: "Weakness Exploit", weight: 3.1, role: "core" },
      {
        rank: 6,
        skillName: "Counterstrike",
        weight: 2.95,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Antivirus",
        weight: 2.85,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 8, skillName: "Agitator", weight: 2.7, role: "core" },
      // §2.3: Crit Eye 3 talisman is the primary meta charm; every TU4 set runs CE3.
      { rank: 9, skillName: "Critical Eye", weight: 2.55, role: "core" },
      {
        rank: 10,
        skillName: "Critical Element",
        weight: 2.15,
        role: "element",
        usefulLevel: 3,
      },
      // §1.3 comfort section: Focus / Power Prolonger ease Demon Gauge upkeep; no meta set gems them.
      {
        rank: 11,
        skillName: "Power Prolonger",
        weight: 1.5,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 12,
        skillName: "Focus",
        weight: 1.4,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Constitution",
        weight: 1.35,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 14,
        skillName: "Handicraft",
        weight: 1.2,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 15,
        skillName: "Razor Sharp",
        weight: 1.05,
        role: "weapon",
        usefulLevel: 3,
      },
      // §1.3 uptimes: Coalescence 0% without Black Eclipse — keep low.
      {
        rank: 16,
        skillName: "Coalescence",
        weight: 0.9,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 17, skillName: "Attack Boost", weight: 0.7, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Dual Blades Guide (Pilgrim2092 / KreaTV1 / OreoPancakes) — §2.1 Gogma Focus / §1.3 uptimes / §4 Endgame / FAQ §7.6 skill priority (https://docs.google.com/document/d/1X68k4cL2Lo9R4nqsbpTsFvA6Z74L1RafAteXKiWguxc); https://mobalytics.gg/mhw/builds/endgame-dual-blades-meta; https://nixzxin.com/builds/gallery/db-ele; https://www.icy-veins.com/monster-hunter-wilds/dual-blades-high-rank-builds",
      consultedAt: "2026-12-14",
      patch: "TU4",
      notes:
        "Guide v1.041 §2.3: Crit Eye 3 (1W) talisman is the primary meta charm — Mobalytics / nixzxin / Icy Veins / Reddit TU4 sets all run CE3. Focus / Power Prolonger sit in the §1.3 comfort discussion and appear in no meta set. Best weapon = Eternal Cusp (Gogma). Element Focus wins; Attack/Affinity Focus are DPS downgrades (§2.1). Weapon gems Crit Boost + Master's Touch + Ele Attack/Handicraft. TU4.1 armor = Gore Magala's Tyranny + Lord's Soul + Antivirus; Burst always maxed (§1.3). Max Might only ~10% uptime without Second Wind — not default DPS. FAQ: Evade Extender often overshoots.",
    },
  },
  pack: {
    weaponKind: "dual-blades",
    preferredFocus: "element",
    gogmaSkillPreferences: {
      // §2.1 TU4.1: Gore + Lord's Soul are the tight meta pair; Gogmapocalypse for Gog P3.
      "Gore Magala's Tyranny": 14,
      "Lord's Soul": 13,
      Gogmapocalypse: 10,
      "Ebony Odogaron's Power": 8,
      "Rathalos's Flare": 6,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Carving Master",
      // FAQ: Evade Extender often overshoots DB positioning.
      "Evade Extender",
      // §1.3: Max Might ~10% uptime without Second Wind — not default DPS.
      "Maximum Might",
    ],
    softCaps: {
      Burst: 5,
      Antivirus: 3,
      "Master's Touch": 1,
      "Power Prolonger": 3,
      Focus: 3,
      Counterstrike: 3,
      "Adrenaline Rush": 5,
      Constitution: 3,
      "Critical Element": 3,
    },
    preferredSets: ["Gore Magala's Tyranny", "Gogmapocalypse"],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "db-ele",
        label:
          "Element Focus Eternal Cusp — FAQ Burst/AR/WEX/CS + Crit Element",
        mustInclude: [
          "Critical Boost",
          "Burst",
          "Master's Touch",
          "Adrenaline Rush",
          "Weakness Exploit",
          "Counterstrike",
          "Critical Element",
          "Critical Eye",
          "Antivirus",
        ],
        mustExclude: ["Maximum Might", "Evade Extender"],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/1X68k4cL2Lo9R4nqsbpTsFvA6Z74L1RafAteXKiWguxc",
      "https://mobalytics.gg/mhw/builds/endgame-dual-blades-meta",
      "https://nixzxin.com/builds/gallery/db-ele",
      "https://www.icy-veins.com/monster-hunter-wilds/dual-blades-high-rank-builds",
      "https://www.reddit.com/r/MonsterHunterMeta/comments/1psfd0u/tu4_db_build_gog_lords_soul_uses_god_roll_gog/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4",
    notes:
      "Eternal Cusp Element Focus (§2.1). FAQ §7.6: Burst1→AR1→WEX→CS1→Burst2–5→Agitator→CS3→AR2–5. Burst always maxed. Gore+Lord's Soul+Antivirus. Crit Eye 3 talisman is meta (§2.3). Focus/Power Prolonger are Demon Gauge comfort only.",
  },
});
