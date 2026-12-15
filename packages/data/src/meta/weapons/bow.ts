import { defineWeaponMeta } from "./types.js";

/**
 * Bow (TU4) — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const BOW = defineWeaponMeta({
  weaponKind: "bow",
  priority: {
    id: "bow-baseline-tu4",
    weaponKind: "bow",
    name: "Bow — TU4 baseline",
    description:
      "MHGH Bow Compendium TU4 Gogma DPS: WEX/Agitator/Crit Boost/Burst1/Peak; Con≤3 (+ food BBLo); weapon Spread/Power Shots + Tetrad/Ballistics. Element path prefers Element Attack / Crit Element / Coalescence, then Charge Master as a mid-tier element gem. Pierce coatings still use Spread jewel (not Pierce).",
    priorities: [
      { rank: 1, skillName: "Weakness Exploit", weight: 3.35, role: "core" },
      { rank: 2, skillName: "Agitator", weight: 3.25, role: "core" },
      { rank: 3, skillName: "Critical Boost", weight: 3.1, role: "core" },
      // Front-loaded: Lv1 ≈ 6 raw + 40 elem (ranged); +1 raw/+20 elem per extra rank.
      // Default soft-cap 1 (r/MHMeta + updated endgame Bow videos). Burst 2–5 only
      // when fully stacking element / high combo uptime (playstyle-dependent).
      {
        rank: 4,
        skillName: "Burst",
        weight: 3.0,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Peak Performance",
        weight: 2.9,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 6,
        skillName: "Constitution",
        weight: 2.55,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Antivirus",
        weight: 2.45,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 8, skillName: "Spread/Power Shots", weight: 2.4, role: "weapon" },
      {
        rank: 9,
        skillName: "Stamina Surge",
        weight: 2.25,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Ballistics",
        weight: 2.15,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Tetrad Shot",
        weight: 2.05,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Adrenaline Rush",
        weight: 1.95,
        role: "core",
        usefulLevel: 2,
      },
      {
        rank: 13,
        skillName: "Critical Element",
        weight: 1.85,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 14,
        skillName: "Coalescence",
        weight: 1.7,
        role: "element",
        usefulLevel: 3,
      },
      // Compendium: +5/10/15% element on charged shots / Power Shot / Volley / FSS
      // (not uncharged, TD, DP). Mid-tier element gem below Spread/Tetrad/Ballistics;
      // AT Arkveld video swaps it for Crit Boost once affinity is high.
      {
        rank: 15,
        skillName: "Charge Master",
        weight: 1.65,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 16,
        skillName: "Counterstrike",
        weight: 1.6,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 17,
        skillName: "Maximum Might",
        weight: 1.45,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 18, skillName: "Critical Eye", weight: 1.0, role: "filler" },
      { rank: 19, skillName: "Attack Boost", weight: 0.55, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MH:Wilds Bow Compendium — p_chu / ninjazenia, MH:GH (https://docs.google.com/document/d/1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE); https://mobalytics.gg/mhw/builds/endgame-bow-meta ; Game8 Charge Master (Bow modifiers); community CM vs Crit Element / Element Attack comparisons",
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "Calamitous Angel + Gogmapocalypse (4p via weapon). Group skill secondary. Gogma DPS: Con≤3 + Black Belt Lo (BBLo). Burst soft-cap 1. Peak with Gog shield. Weapon gems: Spread + Tetrad/Bandolier + Ballistics, then Charge Master (Mobalytics TU4 Comfort runs CM3; AT Arkveld video: acceptable gem, swap for Crit Boost at high affinity). Pierce coatings use Spread/Power Shots. Affinity Focus / power coating is a downgrade. Anti-Arkveld = raw path + BBHi.",
    },
  },
  pack: {
    weaponKind: "bow",
    // Mobalytics Calamitous Angel = Attack Focus (close-range). Pierce = Element Focus (also strong TU4).
    preferredFocus: "attack",
    gogmaSkillPreferences: {
      Gogmapocalypse: 15,
      "Ebony Odogaron's Power": 9,
      "Rathalos's Flare": 8,
      "Gore Magala's Tyranny": 7,
      "Lord's Soul": 4,
      "Lord's Fury": 2,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Carving Master",
      "Diversion",
      "Geologist",
      // Compendium: Pierce jewel ≠ pierce coatings (only DP/TD).
      "Piercing Shots",
    ],
    softCaps: {
      // Front-loaded: default 1. Burst 2–5 is playstyle / full-ele stack only.
      Burst: 1,
      Constitution: 3,
      "Stamina Surge": 3,
      "Peak Performance": 5,
      "Maximum Might": 3,
      Antivirus: 3,
      "Tetrad Shot": 1,
      "Adrenaline Rush": 2,
      Ballistics: 3,
      Counterstrike: 3,
      Coalescence: 3,
      "Critical Element": 3,
    },
    // Raw Anti-Arkveld (Compendium Raw DPS/Comfort; RageGaming raw crit set): Crit Boost 5 on
    // the bow via Critical Jewels, Gore + Antivirus3, CS3 (procs on Arkveld arm attacks), AB4.
    // No Gog 4p shield → Peak drops; Crit jewels displace Tetrad / Ballistics.
    rawOverlay: [
      { skillName: "Critical Boost", weight: 3.3, usefulLevel: 5 },
      { skillName: "Antivirus", weight: 2.9, usefulLevel: 3 },
      { skillName: "Counterstrike", weight: 2.6, usefulLevel: 3 },
      { skillName: "Attack Boost", weight: 2.2 },
      { skillName: "Peak Performance", weight: 1.9, usefulLevel: 5 },
      { skillName: "Ballistics", weight: 1.6, usefulLevel: 3 },
      { skillName: "Tetrad Shot", weight: 1.5, usefulLevel: 1 },
    ],
    preferredSets: [
      "Gogmapocalypse",
      "Ebony Odogaron's Power",
      "Rathalos's Flare",
    ],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "bow-ele-gogma",
        label:
          "Calamitous Angel Attack Focus — Spread + Tetrad + Peak + Con3/BBLo",
        mustInclude: [
          "Weakness Exploit",
          "Agitator",
          "Burst",
          "Peak Performance",
          "Constitution",
          "Spread/Power Shots",
          "Tetrad Shot",
        ],
        mustExclude: ["Artillery", "Carving Master", "Piercing Shots"],
      },
      {
        id: "bow-ele-pierce",
        label:
          "Element Focus / pierce coating — Spread + Crit Element (not Pierce jewel)",
        mustInclude: [
          "Weakness Exploit",
          "Agitator",
          "Constitution",
          "Spread/Power Shots",
          "Peak Performance",
          "Critical Element",
        ],
        mustExclude: ["Artillery", "Carving Master", "Piercing Shots"],
      },
      {
        id: "bow-raw-ark",
        label:
          "Raw Anti-Arkveld — CB5 + WEX/Agi + Gore/Antivirus3 + CS3 + AB; drops element role skills (BBHi)",
        mustInclude: [
          "Weakness Exploit",
          "Agitator",
          "Critical Boost",
          "Burst",
          "Antivirus",
          "Counterstrike",
          "Attack Boost",
        ],
        mustExclude: ["Critical Element", "Charge Master", "Piercing Shots"],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE",
      "https://mobalytics.gg/mhw/builds/endgame-bow-meta",
      "https://www.reddit.com/r/MonsterHunterMeta/comments/1qgputy/which_set_bonuses_do_i_want_for_a_gogma_bow/",
      "https://game8.co/games/Monster-Hunter-Wilds/archives/514592",
      "https://www.mhwildsbuild.com/builds/bow-raw-crit-arkveld",
      "https://www.youtube.com/watch?v=fF_4I4Mtoa4",
      "https://steamcommunity.com/sharedfiles/filedetails/?id=3435755325",
      "https://www.reddit.com/r/MonsterHunterMeta/comments/1q71irl/endgame_bow_build_tu4/",
      "https://www.reddit.com/r/MHWilds/comments/1sd50l9/bow_build_feedback/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4",
    notes:
      "Calamitous Angel + Gogmapocalypse (4p). Attack Focus≈close-range; Element Focus≈pierce (both strong). Affinity/power is a downgrade. Con≤3 + BBLo. Burst soft-cap 1. Peak with Gog shield. Weapon gems: Spread + Tetrad/Ballistics, then Charge Master 3 as a mid-tier element gem (+5/10/15% element on Charged Shot / Power Shot / Power Volley / Flying Swallow, since TU1). Community (r/MonsterHunterMeta Jan 2026, r/MHWilds Apr 2026, Steam How-To Bow, Mobalytics TU4 runs CM3): Charge Master beats Critical Element at low affinity (Gogmapocalypse / Mutual Hostility sets); Critical Boost or Critical Eye is the better gem with high affinity or Black Eclipse. Early-patch takes (Apr 2025) called its gain marginal, so it stays below Spread / Tetrad. Pierce jewel does not buff pierce coatings.",
  },
});
