import { defineWeaponMeta } from "./types.js";

/**
 * Heavy Bowgun (TU4.5) — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const HEAVY_BOWGUN = defineWeaponMeta({
  weaponKind: "heavy-bowgun",
  priority: {
    id: "hbg-baseline-tu4",
    weaponKind: "heavy-bowgun",
    name: "HBG — TU4 baseline (universal DPS)",
    description:
      "MHGH HBG Guide §1.1 universal cores only. Ammo = Gogma Focus overlay; Ignition (Wyvernblast / Heart / Piercer / Counter) = Primary Special Ammo overlay. Constitution is comfort — not an HBG DPS priority.",
    priorities: [
      // Ele armor #1 (§1.1.1: "extremely high value, 30% elemental buff") — stripped on raw.
      {
        rank: 1,
        skillName: "Coalescence",
        weight: 3.3,
        role: "element",
        usefulLevel: 3,
      },
      // Raw armor #1 (§1.1.2); top core on every playstyle.
      { rank: 2, skillName: "Agitator", weight: 3.25, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.1,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Peak Performance",
        weight: 3.0,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 5,
        skillName: "Critical Element",
        weight: 2.85,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Burst",
        weight: 2.75,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 7,
        skillName: "Antivirus",
        weight: 2.6,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 8,
        skillName: "Opening Shot",
        weight: 2.5,
        role: "weapon",
        usefulLevel: 3,
      },
      // Raw: Ballistics subjectively ≥ Crit Boost; 2pts mandatory for Spread point-blank.
      {
        rank: 9,
        skillName: "Ballistics",
        weight: 2.45,
        role: "weapon",
        usefulLevel: 3,
      },
      { rank: 10, skillName: "Critical Boost", weight: 2.35, role: "core" },
      // Tetrad / OG are elemental-table only (§1.1.1) — not in the raw table.
      {
        rank: 11,
        skillName: "Tetrad Shot",
        weight: 2.2,
        role: "element",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Offensive Guard",
        weight: 2.05,
        role: "element",
        usefulLevel: 3,
      },
      // AR2 on Icy Veins TU4 Gog set, AR1 on Mobalytics raw — not in MHGH tables.
      {
        rank: 13,
        skillName: "Adrenaline Rush",
        weight: 1.9,
        role: "core",
        usefulLevel: 2,
      },
      // Supplemental affinity (raw §1.1.2 Latent/WEX).
      { rank: 14, skillName: "Weakness Exploit", weight: 1.85, role: "core" },
      { rank: 15, skillName: "Latent Power", weight: 1.75, role: "core" },
      // Raw / Wyvernblast armor; Counter overlay raises hard.
      {
        rank: 16,
        skillName: "Counterstrike",
        weight: 1.55,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 17, skillName: "Attack Boost", weight: 1.25, role: "filler" },
      {
        rank: 18,
        skillName: "Flayer",
        weight: 0.9,
        role: "filler",
        usefulLevel: 1,
      },
      // Artillery / SAB / Focus are NOT baseline — only via hbgSpecialAmmoOverlay.
      // Spread / Pierce / Normal ammo skills come from ammoSkillOverlayForGogmaFocus.
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MHGH Heavy Bowgun Guide — §1.1 Skill Priority (https://docs.google.com/document/d/17atnsKzYrQlEy_70Z2zzlEBJrN3OtiTYurKCHzMLIn8); https://mobalytics.gg/mhw/builds/endgame-heavy-bowgun-meta; https://www.switchbladegaming.com/monster-hunter-wilds/heavy-bowgun-build/",
      consultedAt: "2026-12-14",
      patch: "TU4.5",
      notes:
        "MHGH HBG Guide v1.4.5 (TU4.5). Raw table: Ballistics ≥ ammo Shots > Crit Boost > Opening; armor Agitator5 → Max Might3 (Normal/Spread only) → Burst1 → LP/WEX → Flayer1 → Antivirus3 → Counterstrike3. Tetrad/OG are elemental-table only. Baseline = shared DPS (Agitator/MaxMight/Peak/Burst1/Antivirus + Opening/Ballistics). Element path adds Coalescence/Crit Element/OG. Ammo via Gogma Focus (Attack≈Spread, Affinity≈Pierce, Element≈ele table). Wyvernblast → Artillery3/SAB2/Focus3 (+ Peak/Counterstrike); Wyverncounter → Counterstrike + Agitator + Focus/SAB/Artillery + Burst1 (offsets don't proc OG). No Constitution in DPS beam. Trembling Hels (ele/hybrid); Insurrection Cannon (raw Spread).",
    },
  },
  pack: {
    weaponKind: "heavy-bowgun",
    preferredFocus: "element",
    gogmaSkillPreferences: {
      // Meta: Trembling Hels + Gore/Gog/Lord's Soul (ele + hybrid blast).
      "Gore Magala's Tyranny": 13,
      Gogmapocalypse: 13,
      "Lord's Soul": 12,
      "Ebony Odogaron's Power": 7,
      "Jin Dahaad's Revolt": 6,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Constitution",
      "Carving Master",
      "Stamina Surge",
      "Marathon Runner",
    ],
    softCaps: {
      Burst: 1,
      "Maximum Might": 3,
      "Peak Performance": 5,
      Antivirus: 3,
      "Opening Shot": 3,
      Ballistics: 3,
      "Tetrad Shot": 1,
      Coalescence: 3,
      "Critical Element": 3,
      "Offensive Guard": 3,
      Counterstrike: 3,
      Artillery: 3,
      Focus: 3,
      "Special Ammo Boost": 2,
      Flayer: 1,
      "Adrenaline Rush": 2,
    },
    preferredSets: ["Gore Magala's Tyranny", "Gogmapocalypse"],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "hbg-spread-none",
        label: "Attack Focus + no special — Spread/Opening only, no Artillery",
        mustInclude: [
          "Agitator",
          "Maximum Might",
          "Spread/Power Shots",
          "Opening Shot",
          "Ballistics",
          "Critical Boost",
        ],
        mustExclude: [
          "Artillery",
          "Constitution",
          "Special Ammo Boost",
          "Focus",
          "Tetrad Shot",
          "Offensive Guard",
          "Critical Element",
          "Coalescence",
        ],
      },
      {
        id: "hbg-wyvernblast",
        label: "Wyvernblast — Artillery3/SAB2/Focus3; Crit Boost demoted",
        mustInclude: [
          "Artillery",
          "Special Ammo Boost",
          "Focus",
          "Agitator",
          "Peak Performance",
          "Counterstrike",
        ],
        mustExclude: ["Constitution"],
      },
      {
        id: "hbg-wyverncounter",
        label: "Wyverncounter offset — Counterstrike + Agitator + Focus/SAB/Artillery + Burst1",
        mustInclude: [
          "Counterstrike",
          "Agitator",
          "Focus",
          "Special Ammo Boost",
          "Artillery",
          "Burst",
        ],
        mustExclude: ["Constitution"],
      },
      {
        id: "hbg-ele",
        label: "Element Focus pure ele — Coalescence/Crit Element/Max Might + Opening/Tetrad1/Ballistics",
        mustInclude: [
          "Coalescence",
          "Critical Element",
          "Opening Shot",
          "Tetrad Shot",
          "Ballistics",
          "Maximum Might",
          "Peak Performance",
          "Agitator",
          "Antivirus",
          "Offensive Guard",
        ],
        mustExclude: [
          "Artillery",
          "Constitution",
          "Piercing Shots",
          "Spread/Power Shots",
        ],
      },
    ],
    sources: [
      "https://docs.google.com/document/d/17atnsKzYrQlEy_70Z2zzlEBJrN3OtiTYurKCHzMLIn8",
      "https://mobalytics.gg/mhw/builds/endgame-heavy-bowgun-meta",
      "https://www.icy-veins.com/monster-hunter-wilds/heavy-bowgun-high-rank-builds",
      "https://nixzxin.com/builds/gallery/hbg-ele",
      "https://www.switchbladegaming.com/monster-hunter-wilds/heavy-bowgun-build/",
      "https://huntersaga.com/guides/best-heavy-bowgun-builds/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4.5",
    notes:
      "MHGH §1.1: pick Special Ammo in UI — none (Spread/ele), Wyvernblast (Artillery/SAB/Focus), Wyverncounter (Counterstrike/Agitator + Focus/SAB/Artillery; AngBata 11 offset set), Heart/Piercer. Element preferred most matchups; Attack Focus for raw Spread/Insurrection. Never gem Constitution.",
  },
});
