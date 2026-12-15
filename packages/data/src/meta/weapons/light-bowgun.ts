import { defineWeaponMeta } from "./types.js";

/**
 * Light Bowgun (TU4.5) — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const LIGHT_BOWGUN = defineWeaponMeta({
  weaponKind: "light-bowgun",
  priority: {
    id: "lbg-baseline-tu4",
    weaponKind: "light-bowgun",
    name: "LBG — TU4 baseline",
    description:
      "MHGH LBG Guide §1.1: Element ammo dominates (Coalescence3 + Crit Element3 + Opening/Focus/Tetrad1); raw path Crit Boost + Ballistics + ammo shot skills + Agitator/Max Might/Burst1. Attack Boost unused; Counterstrike only procs on getting hit.",
    priorities: [
      // Element armor #1 — stripped on raw / Attack·Affinity Focus.
      {
        rank: 1,
        skillName: "Coalescence",
        weight: 3.35,
        role: "element",
        usefulLevel: 3,
      },
      // Raw armor #1 / element armor #4.
      { rank: 2, skillName: "Agitator", weight: 3.25, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.1,
        role: "core",
        usefulLevel: 3,
      },
      // Element weapon #2 (Element Attack comes from element overlay).
      {
        rank: 4,
        skillName: "Critical Element",
        weight: 3.05,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 5,
        skillName: "Burst",
        weight: 2.95,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 6,
        skillName: "Opening Shot",
        weight: 2.9,
        role: "weapon",
        usefulLevel: 3,
      },
      // Ballistics subjectively ≥ Crit Boost on raw; mandatory 2 for Spread point-blank.
      {
        rank: 7,
        skillName: "Ballistics",
        weight: 2.75,
        role: "weapon",
        usefulLevel: 3,
      },
      // Peak 3–5 sits in every TU4 Gog build (MHGH, Mobalytics, Game8, Icy Veins) —
      // the Gogmapocalypse barrier keeps it up (~80% uptime assumed by MHGH).
      {
        rank: 8,
        skillName: "Peak Performance",
        weight: 2.7,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 9,
        skillName: "Antivirus",
        weight: 2.65,
        role: "core",
        usefulLevel: 3,
      },
      // AR2 on Mobalytics/Icy Veins; MHGH ele build keeps AR for Elemental Absorption.
      {
        rank: 10,
        skillName: "Adrenaline Rush",
        weight: 2.6,
        role: "core",
        usefulLevel: 2,
      },
      { rank: 11, skillName: "Rapid Fire Up", weight: 2.55, role: "weapon" },
      // Raw weapon #1 — still valuable when affinity is high on raw guns.
      { rank: 12, skillName: "Critical Boost", weight: 2.45, role: "core" },
      // Elemental table only — not in the §1.1.1 raw table.
      {
        rank: 13,
        skillName: "Tetrad Shot",
        weight: 2.4,
        role: "element",
        usefulLevel: 1,
      },
      // "Focus is the lowest priority of the skills on the weapon" (MHGH); absent
      // from Mobalytics/Game8 TU4 element sets.
      {
        rank: 14,
        skillName: "Focus",
        weight: 2.2,
        role: "element",
        usefulLevel: 3,
      },
      // Ammo stand-in — replaced by Gogma Focus overlay when set.
      { rank: 15, skillName: "Piercing Shots", weight: 1.9, role: "weapon" },
      { rank: 16, skillName: "Weakness Exploit", weight: 1.7, role: "core" },
      { rank: 17, skillName: "Latent Power", weight: 1.65, role: "core" },
      {
        rank: 18,
        skillName: "Ambush",
        weight: 1.5,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 19,
        skillName: "Flayer",
        weight: 1.3,
        role: "filler",
        usefulLevel: 1,
      },
      // Guide: LBG can only activate Counterstrike by getting hit — not a DPS pick.
      {
        rank: 20,
        skillName: "Counterstrike",
        weight: 0.7,
        role: "filler",
        usefulLevel: 1,
      },
      { rank: 21, skillName: "Attack Boost", weight: 0.45, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MHGH Light Bowgun Guide (Dingus, Cylon, Damo, UnkemptHerald, Scrub) — §1.1 Skill Priority (https://docs.google.com/document/d/1Mm7rOM0V7VLsOHlXW5zO8uD5ht5rhlVeVNLn3cdDXy8); https://mobalytics.gg/mhw/builds/endgame-light-bowgun-meta; https://wiggler.pet/wilds/endgame/light_bowgun",
      consultedAt: "2026-12-14",
      patch: "TU4.5",
      notes:
        "MHGH LBG Guide v1.4.5 (TU4.5). Raw table: Ballistics ≥ ammo Shots > Crit Boost > Opening > RF Up; armor Agitator5 → Max Might3 (Normal/Spread only — Pierce burns stamina) → Burst1 → LP/WEX → Flayer1 → Antivirus3. Focus/Tetrad are elemental-table only; Focus is the lowest weapon pick. Community cross-check (Mobalytics/Game8/Icy Veins/mhwildsbuild TU4 element sets): Max Might3 + Opening kept high, Peak3–5 + AR2 in every Gog set, Burst 2–3 only incidental from Gogmazios armor (soft-cap 1). Bethorned Agony (Gogma). Element ammo strongest except AT Arkveld; Element Focus + 3×Atk/2×Cap; Gore + Gogmapocalypse (+ Lord's Soul). Raw: Crit Boost + Ballistics + ammo shot + Opening/RF Up; armor Agitator→Max Might→Burst1. Element: Element Attack3 + Crit Element3 + Opening/Focus/Tetrad1; armor Coalescence3→Max Might→Burst1→Agitator. Attack Boost unused. Counterstrike not recommended.",
    },
  },
  pack: {
    weaponKind: "light-bowgun",
    preferredFocus: "element",
    gogmaSkillPreferences: {
      // Guide/meta: 2pc Gore + 4pc Gog on Bethorned Agony; Lord's Soul group.
      "Gore Magala's Tyranny": 14,
      Gogmapocalypse: 13,
      "Lord's Soul": 11,
      "Ebony Odogaron's Power": 7,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Carving Master",
      "Constitution",
      "Artillery",
      "Counterstrike",
    ],
    softCaps: {
      Burst: 1,
      "Maximum Might": 3,
      Antivirus: 3,
      Ballistics: 3,
      "Opening Shot": 3,
      Focus: 3,
      Coalescence: 3,
      "Critical Element": 3,
      "Tetrad Shot": 1,
      Ambush: 3,
      Flayer: 1,
      "Peak Performance": 5,
      "Adrenaline Rush": 2,
    },
    preferredSets: ["Gore Magala's Tyranny", "Gogmapocalypse"],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "lbg-raw-spread",
        label: "Attack Focus raw — Ballistics + ammo shot + Agitator/MaxMight/Burst1",
        mustInclude: [
          "Agitator",
          "Maximum Might",
          "Burst",
          "Ballistics",
          "Opening Shot",
          "Rapid Fire Up",
          "Critical Boost",
          "Normal Shots",
          "Spread/Power Shots",
        ],
        mustExclude: [
          "Critical Element",
          "Coalescence",
          "Focus",
          "Tetrad Shot",
          "Constitution",
          "Artillery",
          "Counterstrike",
        ],
      },
      {
        id: "lbg-ele",
        label:
          "Bethorned Element Focus — Coalescence/Crit Element/Max Might + Opening/Tetrad1 + Peak/AR",
        mustInclude: [
          "Coalescence",
          "Critical Element",
          "Opening Shot",
          "Focus",
          "Tetrad Shot",
          "Maximum Might",
          "Burst",
          "Agitator",
          "Antivirus",
          "Peak Performance",
          "Adrenaline Rush",
        ],
        mustExclude: [
          "Constitution",
          "Artillery",
          "Counterstrike",
          "Piercing Shots",
          "Spread/Power Shots",
        ],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/1Mm7rOM0V7VLsOHlXW5zO8uD5ht5rhlVeVNLn3cdDXy8",
      "https://mobalytics.gg/mhw/builds/endgame-light-bowgun-meta",
      "https://game8.co/games/Monster-Hunter-Wilds/archives/502870",
      "https://www.icy-veins.com/monster-hunter-wilds/light-bowgun-high-rank-builds",
      "https://www.mhwildsbuild.com/builds/light-bowgun-gogmazios-coalescence",
      "https://www.reddit.com/r/MonsterHunterMeta/comments/1t1u8e9/tu4_lbg_build_help_gore_tyranny_lords_soul_scorch/",
      "https://wiggler.pet/wilds/endgame/light_bowgun",
      "https://huntersaga.com/guides/best-light-bowgun-builds/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4.5",
    notes:
      "MHGH v1.4.5 + community cross-check: Element ammo meta (Bethorned Agony Element Focus, Gore+Gog). Coalescence3 + Crit Element3 + Max Might3 + Opening Shot; weapon gems Element Attack 3 + Crit Element 3 + Opening Shot 3, then Ballistics > Rapid Fire Up > Tetrad Shot 1 (little value past level 1) > Focus, which the guide calls the lowest priority weapon skill (Gun 1 with gun-swapping can skip it). Peak3–5 + AR2 in every Gog set. Burst soft-cap 1 (2–3 only free from Gogmazios armor). Raw: Ballistics ≥ Shots > Crit Boost. Counterstrike only activates by getting hit.",
  },
});
