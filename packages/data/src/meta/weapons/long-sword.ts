import { defineWeaponMeta } from "./types.js";

/**
 * Long Sword — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const LONG_SWORD = defineWeaponMeta({
  weaponKind: "long-sword",
  priority: {
    id: "long-sword-baseline-tu4",
    weaponKind: "long-sword",
    name: "Long Sword — TU4 baseline",
    description:
      "Wilds Longsword Guide §2.1 (timmy/Mikalya): armor WEX + Max Might + Gore/Antivirus3 + Agitator + Quick Sheathe3 + Counterstrike + Burst1; weapon Crit Boost5 + Master's Touch. Full element only (Odo/Grav/Gog) adds Ele Attack/Crit Element. Latent Power for bad-WEX matchups; Flayer1 ≈ AR1 post-TU4. No Focus / Power Prolonger.",
    priorities: [
      { rank: 1, skillName: "Critical Boost", weight: 3.4, role: "weapon" },
      { rank: 2, skillName: "Weakness Exploit", weight: 3.3, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.2,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Antivirus",
        weight: 3.15,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 5, skillName: "Agitator", weight: 3.1, role: "core" },
      {
        rank: 6,
        skillName: "Quick Sheathe",
        weight: 3.05,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Master's Touch",
        weight: 3.0,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 8,
        skillName: "Counterstrike",
        weight: 2.9,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 9,
        skillName: "Burst",
        weight: 2.75,
        role: "core",
        usefulLevel: 1,
      },
      // Bad-WEX matchups (Lagi / Gore / Gog) swap WEX for Latent Power 3–5.
      { rank: 10, skillName: "Latent Power", weight: 2.35, role: "core" },
      {
        rank: 11,
        skillName: "Adrenaline Rush",
        weight: 2.2,
        role: "core",
        usefulLevel: 1,
      },
      // TU4 raised proc rate ~33%→50%; ≈ AR1 once Agi5/Burst1/WEX-or-LP are in.
      {
        rank: 12,
        skillName: "Flayer",
        weight: 2.05,
        role: "filler",
        usefulLevel: 1,
      },
      // Tier-2 / full-ele only — stripped on raw Attack Focus path.
      {
        rank: 13,
        skillName: "Coalescence",
        weight: 1.95,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 14,
        skillName: "Critical Element",
        weight: 1.85,
        role: "element",
        usefulLevel: 3,
      },
      // Unconditional affinity smooths stacked conditional sources (Gore/Agi/LP).
      { rank: 15, skillName: "Critical Eye", weight: 1.6, role: "filler" },
      // FAQ: Con3 + Black Belt meal keeps Max Might up with Foresight Slash.
      {
        rank: 16,
        skillName: "Constitution",
        weight: 1.35,
        role: "comfort",
        usefulLevel: 3,
      },
      { rank: 17, skillName: "Attack Boost", weight: 0.8, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Longsword Guide by timmy & Mikalya — §2.1 Skill Priority / §3 Meta (https://docs.google.com/document/d/1tt7GZ6XtPe68GvlafxTriKUVt8LeLFVAUNkWb6FMnQM); https://wiggler.pet/wilds/endgame/longsword; https://mobalytics.gg/mhw/builds/endgame-long-sword-meta; https://www.reddit.com/r/MonsterHunterMeta/comments/1pyvt7x/long_sword_build_compilation_after_tu_45_at_jin/",
      consultedAt: "2026-12-14",
      patch: "TU4.5",
      notes:
        "Guide v1.4.2 FAQ: Flayer 'received big buffs in TU4, so it's good now'; Mobalytics TU4 runs Flayer1; r/MonsterHunterMeta TU4.5 compilation: Flayer1 ≈ AR1, WEX5 for good matchups vs Agi5 + Latent Power 3–5 for bad WEX matchups, Crit Eye valued for unconditional affinity. AR stays 1 point (front-loaded). Best weapon = Headsman's Hamus (Gogma). Attack Focus for general raw/element-flavored; Element Focus only for full-ele Odo/Grav/Gog (Anti-Gog rolls Gogmapocalypse). Weapon roll: Gore first (Lord's Soul no longer required on weapon). Gems Crit Boost5 + Master's Touch. Quick Sheathe3 mandatory for Special Sheathe→ISS. Burst soft-cap 1 on raw (2–5 only full ele). FAQ: no Focus / Power Prolonger.",
    },
  },
  pack: {
    weaponKind: "long-sword",
    preferredFocus: "attack",
    gogmaSkillPreferences: {
      // Guide §3.2.1: weapon only needs Gore; Lord's Soul optional. Anti-Gog → Gog set.
      "Gore Magala's Tyranny": 14,
      Gogmapocalypse: 10,
      "Lord's Soul": 8,
      "Ebony Odogaron's Power": 6,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Carving Master",
      "Focus",
      "Power Prolonger",
      "Partbreaker",
    ],
    softCaps: {
      Burst: 1,
      Flayer: 1,
      "Maximum Might": 3,
      Antivirus: 3,
      "Quick Sheathe": 3,
      "Master's Touch": 1,
      Counterstrike: 3,
      "Adrenaline Rush": 1,
      Coalescence: 3,
      "Critical Element": 3,
      Constitution: 3,
    },
    preferredSets: ["Gore Magala's Tyranny", "Gogmapocalypse"],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "ls-raw",
        label:
          "Attack Focus element-flavored raw — Crit Boost + QS3 + MT + WEX/Gore package",
        mustInclude: [
          "Critical Boost",
          "Weakness Exploit",
          "Maximum Might",
          "Antivirus",
          "Agitator",
          "Quick Sheathe",
          "Master's Touch",
          "Counterstrike",
          "Burst",
        ],
        mustExclude: ["Critical Element", "Focus", "Power Prolonger"],
      },
      {
        id: "ls-ele",
        label:
          "Element Focus full-ele (Water Odo/Grav, Dragon Gog P3) — Crit Element + Burst5 + Crit Boost + QS",
        mustInclude: [
          "Critical Element",
          "Critical Boost",
          "Quick Sheathe",
          "Master's Touch",
          "Weakness Exploit",
          "Burst",
          "Antivirus",
          "Counterstrike",
          "Maximum Might",
        ],
        mustExclude: ["Focus", "Power Prolonger"],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/1tt7GZ6XtPe68GvlafxTriKUVt8LeLFVAUNkWb6FMnQM",
      "https://wiggler.pet/wilds/endgame/longsword",
      "https://mobalytics.gg/mhw/builds/endgame-long-sword-meta",
      "https://www.reddit.com/r/MonsterHunterMeta/comments/1pyvt7x/long_sword_build_compilation_after_tu_45_at_jin/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4.5",
    notes:
      "Headsman's Hamus Attack Focus (element-matched). Quick Sheathe3 mandatory for Special Sheathe→ISS. Burst soft-cap 1 on raw. FAQ: no Focus / Power Prolonger; Flayer1 viable post-TU4 (≈ AR1). Latent Power replaces WEX on bad-WEX matchups. Gore roll > Lord's Soul on weapon.",
  },
});
