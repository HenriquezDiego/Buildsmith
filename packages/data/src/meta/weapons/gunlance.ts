import { defineWeaponMeta } from "./types.js";

/**
 * Gunlance — the baseline priority list and the expert pack in one place.
 * Community consensus, NO VERIFICADO against game files. Sources and the date
 * they were consulted are in each block's `attribution` / `sources`.
 */
export const GUNLANCE = defineWeaponMeta({
  weaponKind: "gunlance",
  priority: {
    id: "gunlance-baseline-tu4",
    weaponKind: "gunlance",
    name: "Gunlance — TU4 baseline",
    description:
      "Priam GL Meta TU4: Auguring Omen shelling — Artillery/Load Shells/Offensive Guard + raw Burst/Agitator/Counterstrike. Shells scale raw (Attack Boost valued); affinity skills deprioritized.",
    priorities: [
      {
        rank: 1,
        skillName: "Artillery",
        weight: 3.2,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 2,
        skillName: "Load Shells",
        weight: 3.0,
        role: "weapon",
        usefulLevel: 2,
      },
      {
        rank: 3,
        skillName: "Offensive Guard",
        weight: 2.85,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Burst",
        weight: 2.7,
        role: "core",
        usefulLevel: 5,
      },
      { rank: 5, skillName: "Agitator", weight: 2.55, role: "core" },
      // Shelling scales raw — AB4–5 in Game8/nixzxin TU4 sets; Mobalytics gems Magazine/Attack.
      { rank: 6, skillName: "Attack Boost", weight: 2.45, role: "core" },
      {
        rank: 7,
        skillName: "Counterstrike",
        weight: 2.4,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 8,
        skillName: "Earplugs",
        // Earplugs 2 negates weak roars (all but 4 monsters) so Wyrmstake Full
        // Blast / Wyvern's Fire are not interrupted; r/Gunlance + Mobalytics TU4
        // rank it level with Counterstrike 3. Weight sits just under CS (2.4).
        weight: 2.3,
        role: "core",
        usefulLevel: 2,
      },
      {
        rank: 9,
        skillName: "Peak Performance",
        weight: 2.25,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 10,
        skillName: "Resentment",
        weight: 2.15,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 11,
        skillName: "Handicraft",
        weight: 1.7,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Flayer",
        weight: 1.4,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 13,
        skillName: "Guard",
        weight: 1.2,
        role: "comfort",
        usefulLevel: 3,
      },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Priam MHWilds Gunlance Meta — General Purpose Auguring Omen / Odo-Udra-Gog (https://drive.google.com/file/d/1fxPYiv_dLdQhZDQrCqcbqrxsQLStM9sH); https://mobalytics.gg/mhw/builds/endgame-gunlance-meta",
      consultedAt: "2026-12-14",
      patch: "TU4",
      notes:
        "Cross-check 2026-12 (Mobalytics TU4, Game8, nixzxin, QuestDuo): Artillery3 + Load Shells2 + OG3 + Burst5 + Agitator + CS3 + Attack Boost 4–5. Normal (Attack Focus) vs Wide (Element Focus) is near-even and playstyle-dependent (Wide for charged shells / Wyvern's Fire spam). TU4 best weapon = Auguring Omen (Gogma). Shelling is raw — no Crit Element / Coalescence; with an element selected only the Element Attack 1 gem is added (Mobalytics: Guardian/Elem over Guardian/Handicraft). Attack Focus→Normal, Affinity→Long, Element Focus→Wide. Typical gems Artillery3 + Load Shells2 + Handicraft. Game8 endgame = G. Ebony (Burst Boost II) + Dahaad γ + Lord's Soul; Mobalytics also stacks Lord's Soul + Nu Udra's Mutiny + Ebony Odogaron's Power on Gogma.",
    },
  },
  pack: {
    weaponKind: "gunlance",
    preferredFocus: "attack",
    gogmaSkillPreferences: {
      // Burst Boost from Ebony is the GL TU4 staple (Game8 4pc / weapon roll).
      "Ebony Odogaron's Power": 12,
      "Nu Udra's Mutiny": 12,
      Gogmapocalypse: 11,
      "Lord's Soul": 11,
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
    preferredSets: [
      "Ebony Odogaron's Power",
      "Nu Udra's Mutiny",
      "Gogmapocalypse",
    ],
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
      {
        id: "gl-ebony-burst",
        label: "Ebony Burst Boost — G. Ebony + Dahaad γ / Lord's Soul (Game8 TU4)",
        mustInclude: [
          "Artillery",
          "Load Shells",
          "Burst",
          "Agitator",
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
      "https://huntersaga.com/guides/best-gunlance-builds/",
    ],
    consultedAt: "2026-12-14",
    patch: "TU4",
    notes:
      "Shelling is raw — no Crit Element / Coalescence; an element only adds the Element Attack 1 gem (Guardian/Elem). Attack→Normal, Affinity→Long, Element Focus→Wide shelling.",
  },
});
