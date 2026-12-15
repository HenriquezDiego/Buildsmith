import type { WeaponKind } from "@buildsmith/engine";
import { WEAPON_METAS } from "./weapons/index.js";

/**
 * Expert meta packs per enabled weapon (ADR 0009).
 *
 * Order = expertization queue. HBG already has the deepest overlays;
 * Bow is first because it is the default UI path and TU4 Gogmazios meta
 * shifted set preference to Gogmapocalypse.
 *
 * All packs are NO_VERIFICADO community consensus — not game files.
 */

export const WEAPON_EXPERT_ORDER = [
  "bow",
  "light-bowgun",
  "heavy-bowgun",
  "gunlance",
  "long-sword",
  "dual-blades",
  "sword-shield",
] as const satisfies readonly WeaponKind[];

export type EnabledExpertWeapon = (typeof WEAPON_EXPERT_ORDER)[number];

export type ReferenceBuildCheck = {
  /** Short label for audits / docs. */
  id: string;
  /** Human-readable scenario. */
  label: string;
  /** Skills that must appear in the effective priority list for this scenario. */
  mustInclude: readonly string[];
  /** Skills that must NOT appear (or weight 0) in this scenario. */
  mustExclude?: readonly string[];
};

export type WeaponExpertPack = {
  weaponKind: EnabledExpertWeapon;
  /** Preferred Gogma Focus for ideal DPS (UI default bias). */
  preferredFocus: "attack" | "affinity" | "element";
  /**
   * Gogma set/group preference weights merged on top of GOGMA_RNG_PROFILE
   * when optimizing this weapon (higher = ideal beam prefers that roll).
   */
  gogmaSkillPreferences: Readonly<Record<string, number>>;
  /** Extra name substrings to exclude from Gogma rolls (fashion / carve). */
  excludeNameSubstrings: readonly string[];
  /**
   * Skills that must never be treated as DPS beam targets for this weapon
   * (comfort / wrong package). Baseline may still list comfort with role
   * comfort — these are hard "do not promote" names for audits.
   */
  dpsNeverSkills: readonly string[];
  /** Soft-caps called out for audits (skill → usefulLevel). */
  softCaps: Readonly<Record<string, number>>;
  /**
   * Element Attack target when an element is selected; default weight 3, level 3.
   * `withoutElementSkills` keeps it even when the rest of the element package is stripped.
   */
  elementAttack?: {
    weight: number;
    usefulLevel: number;
    withoutElementSkills?: boolean;
  };
  /** Replaces baseline / Focus weights when no element skills apply (raw objective). */
  rawOverlay?: ReadonlyArray<{
    skillName: string;
    weight: number;
    usefulLevel?: number;
  }>;
  /**
   * Hard floors (skill → minimum level). Builds below a floor are heavily
   * penalized by the optimizer and the UI shows "≥N" instead of "≤N".
   */
  minLevels?: Readonly<Record<string, number>>;
  /** Preferred set/group skill names for notes + audits. */
  preferredSets: readonly string[];
  preferredGroups: readonly string[];
  referenceBuilds: readonly ReferenceBuildCheck[];
  sources: readonly string[];
  consultedAt: string;
  patch: string;
  notes: string;
};

const LEGACY_PACKS: readonly WeaponExpertPack[] = [
  {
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
    ],
    consultedAt: "2026-12-11",
    patch: "TU4",
    notes:
      "Calamitous Angel + Gogmapocalypse (4p). Attack Focus≈close-range; Element Focus≈pierce (both strong). Affinity/power is a downgrade. Con≤3 + BBLo. Burst soft-cap 1. Peak with Gog shield. Weapon gems: Spread + Tetrad/Ballistics — Charge Master is filler at best on Bow (weak elem modifiers). Pierce jewel does not buff pierce coatings.",
  },
  {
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
    ],
    consultedAt: "2026-12-11",
    patch: "TU4.5",
    notes:
      "MHGH v1.4.5 + community cross-check: Element ammo meta (Bethorned Agony Element Focus, Gore+Gog). Coalescence3 + Crit Element3 + Max Might3 + Opening; Tetrad1 > Ballistics > RF Up > Focus (lowest weapon pick). Peak3–5 + AR2 in every Gog set. Burst soft-cap 1 (2–3 only free from Gogmazios armor). Raw: Ballistics ≥ Shots > Crit Boost. Counterstrike only activates by getting hit.",
  },
  {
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
    ],
    consultedAt: "2026-12-11",
    patch: "TU4.5",
    notes:
      "MHGH §1.1: pick Special Ammo in UI — none (Spread/ele), Wyvernblast (Artillery/SAB/Focus), Wyverncounter (Counterstrike/Agitator + Focus/SAB/Artillery; AngBata 11 offset set), Heart/Piercer. Element preferred most matchups; Attack Focus for raw Spread/Insurrection. Never gem Constitution.",
  },
  {
    weaponKind: "gunlance",
    preferredFocus: "attack",
    gogmaSkillPreferences: {
      "Nu Udra's Mutiny": 12,
      Gogmapocalypse: 11,
      "Lord's Soul": 11,
      "Ebony Odogaron's Power": 8,
      "Festival Spirit": 0.01,
    },
    excludeNameSubstrings: ["festival", "seasonal", "event", "carving"],
    dpsNeverSkills: [
      "Critical Element",
      "Coalescence",
      "Carving Master",
      "Constitution",
    ],
    // Every TU4 GL guide lists Artillery 3 + Load Shells 2 as the floor
    // (max ranks 3 / 2); both are mandatory for Gunlance in this update.
    minLevels: { Artillery: 3, "Load Shells": 2 },
    softCaps: {
      Artillery: 3,
      "Load Shells": 2,
      "Offensive Guard": 3,
      Burst: 5,
      "Attack Boost": 5,
    },
    // TU4 buffed GL element / Wyrmstake crits; Mobalytics: Guardian/Elem over Guardian/Handicraft
    // is slightly more damage. Crit Element / Coalescence stay out (shelling is raw).
    elementAttack: { weight: 1.75, usefulLevel: 1, withoutElementSkills: true },
    preferredSets: ["Nu Udra's Mutiny", "Gogmapocalypse"],
    preferredGroups: ["Lord's Soul"],
    referenceBuilds: [
      {
        id: "gl-shelling",
        label: "Shelling path — Artillery / Load Shells / OG + Burst5 / Agitator / Attack Boost",
        mustInclude: [
          "Artillery",
          "Load Shells",
          "Offensive Guard",
          "Burst",
          "Agitator",
          "Attack Boost",
          "Counterstrike",
        ],
        mustExclude: ["Critical Element", "Coalescence"],
      },
    ],
    sources: [
      "Priam GL Meta TU4",
      "https://mobalytics.gg/mhw/builds/endgame-gunlance-meta",
      "https://game8.co/games/Monster-Hunter-Wilds/archives/503030",
      "https://nixzxin.com/builds/gallery/gl",
      "https://questduo.com/monster-hunter-wilds/monster-hunter-wilds-best-gunlance-builds/",
    ],
    consultedAt: "2026-12-11",
    patch: "TU4",
    notes:
      "Shelling is raw — no Crit Element / Coalescence; an element only adds the Element Attack 1 gem (Guardian/Elem). Attack→Normal, Affinity→Long, Element Focus→Wide shelling.",
  },
  {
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
    consultedAt: "2026-12-11",
    patch: "TU4.5",
    notes:
      "Headsman's Hamus Attack Focus (element-matched). Quick Sheathe3 mandatory for Special Sheathe→ISS. Burst soft-cap 1 on raw. FAQ: no Focus / Power Prolonger; Flayer1 viable post-TU4 (≈ AR1). Latent Power replaces WEX on bad-WEX matchups. Gore roll > Lord's Soul on weapon.",
  },
  {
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
    ],
    consultedAt: "2026-12-11",
    patch: "TU4",
    notes:
      "Eternal Cusp Element Focus (§2.1). FAQ §7.6: Burst1→AR1→WEX→CS1→Burst2–5→Agitator→CS3→AR2–5. Burst always maxed. Gore+Lord's Soul+Antivirus. Crit Eye 3 talisman is meta (§2.3). Focus/Power Prolonger are Demon Gauge comfort only.",
  },
  {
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
    consultedAt: "2026-12-11",
    patch: "TU4.5",
    notes:
      "BK/Mopop SnS Guide §2.1: Lord's Soul #1 group; Gore+Antivirus package; Burst soft-cap 1; Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Element Focus slightly > Attack Focus for MT affinity. Kyrie Verd gems: Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft).",
  },
];

for (const meta of WEAPON_METAS) {
  if (LEGACY_PACKS.some((p) => p.weaponKind === meta.weaponKind)) {
    throw new Error(
      `${meta.weaponKind} pack is defined in meta/weapons/ and in weapon-expert-packs.ts; delete the legacy block`,
    );
  }
}

/** Migrated and legacy packs together, always in expertization order. */
const PACKS: readonly WeaponExpertPack[] = [
  ...WEAPON_METAS.map((m) => m.pack),
  ...LEGACY_PACKS,
].sort(
  (a, b) =>
    WEAPON_EXPERT_ORDER.indexOf(a.weaponKind) -
    WEAPON_EXPERT_ORDER.indexOf(b.weaponKind),
);

const BY_KIND = new Map(
  PACKS.map((p) => [p.weaponKind, p] as const),
);

export function weaponExpertPackFor(
  weaponKind: WeaponKind,
): WeaponExpertPack | undefined {
  return BY_KIND.get(weaponKind as EnabledExpertWeapon);
}

export function allWeaponExpertPacks(): readonly WeaponExpertPack[] {
  return PACKS;
}

/**
 * Merge global Gogma RNG preferences with the weapon expert pack.
 * Pack weights win on collision; Festival/carve stay crushed.
 */
export function mergeGogmaSkillPreferences(
  base: Readonly<Record<string, number>>,
  weaponKind: WeaponKind,
): Record<string, number> {
  const pack = weaponExpertPackFor(weaponKind);
  if (!pack) return { ...base };
  return { ...base, ...pack.gogmaSkillPreferences };
}

export function gogmaExcludeNameSubstringsFor(
  weaponKind: WeaponKind,
  base: readonly string[] = [],
): string[] {
  const pack = weaponExpertPackFor(weaponKind);
  const extra = pack?.excludeNameSubstrings ?? [];
  return [...new Set([...base, ...extra])];
}
