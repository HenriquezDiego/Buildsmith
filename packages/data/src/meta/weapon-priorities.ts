import type { WeaponSkillPriority } from "./schema.js";
import { WeaponSkillPrioritySchema } from "./schema.js";

/**
 * Baseline skill priorities per enabled weapon (ADR 0009).
 * Community-guide consensus for TU4 — NO VERIFICADO vs game files.
 * Weights decrease with rank for the skill-beam optimizer (ADR 0006).
 */
const RAW: WeaponSkillPriority[] = [
  {
    id: "bow-baseline-tu4",
    weaponKind: "bow",
    name: "Bow — TU4 baseline",
    description:
      "MHGH Bow Compendium DPS: WEX/Agitator/Crit Boost/Burst2; Con≤3 (+ food BBLo); weapon gems Spread/Tetrad/Ballistics + Charge Master for ele.",
    priorities: [
      { rank: 1, skillName: "Weakness Exploit", weight: 3.3, role: "core" },
      { rank: 2, skillName: "Agitator", weight: 3.2, role: "core" },
      { rank: 3, skillName: "Critical Boost", weight: 3.0, role: "core" },
      {
        rank: 4,
        skillName: "Burst",
        weight: 2.8,
        role: "core",
        usefulLevel: 2,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 2.6,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Constitution",
        weight: 2.4,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Stamina Surge",
        weight: 2.2,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 8,
        skillName: "Spread/Power Shots",
        weight: 2.15,
        role: "weapon",
      },
      {
        rank: 9,
        skillName: "Charge Master",
        weight: 2.05,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Ballistics",
        weight: 2.0,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Tetrad Shot",
        weight: 1.9,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Maximum Might",
        weight: 1.8,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Counterstrike",
        weight: 1.7,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 14, skillName: "Critical Element", weight: 1.55, role: "element" },
      {
        rank: 15,
        skillName: "Coalescence",
        weight: 1.4,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 16, skillName: "Critical Eye", weight: 1.0, role: "filler" },
      { rank: 17, skillName: "Attack Boost", weight: 0.55, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "https://docs.google.com/document/d/1i3qfZtagi5CFrIKdTlNM-DN2cMowdOwwkAVOWvMccUE (MH:Wilds Bow Compendium — p_chu / ninjazenia, MH:GH)",
      consultedAt: "2026-11-27",
      patch: "TU4",
      notes:
        "Gogma DPS: Con≤3 assumes meal Black Belt Lo (BBLo), not Hi. BBHi is for raw Anti-Arkveld / lower-Con paths. Weapon gems Charge Master + Tetrad (Bandolier) + Spread. Pierce coatings use Spread/Power Shots (not Pierce jewel). Burst soft-cap Lv2.",
    },
  },
  {
    id: "lbg-baseline-tu4",
    weaponKind: "light-bowgun",
    name: "LBG — TU4.5 baseline",
    description:
      "MHGH LBG consensus: Agitator/Max Might/Burst/Antivirus armor; Ballistics/Opening Shot/Rapid Fire Up weapon; Coalescence+Crit Element for elemental. Attack Boost filler.",
    priorities: [
      // Armor (raw + element shared staples)
      { rank: 1, skillName: "Agitator", weight: 3.1, role: "core" },
      {
        rank: 2,
        skillName: "Maximum Might",
        weight: 2.9,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 3,
        skillName: "Burst",
        weight: 2.7,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 4,
        skillName: "Antivirus",
        weight: 2.6,
        role: "core",
        usefulLevel: 3,
      },
      // Weapon — critical distance / RF loop
      {
        rank: 5,
        skillName: "Ballistics",
        weight: 2.55,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Opening Shot",
        weight: 2.45,
        role: "weapon",
        usefulLevel: 3,
      },
      { rank: 7, skillName: "Rapid Fire Up", weight: 2.35, role: "weapon" },
      // Raw crit package (dropped when element Focus / raw element mode)
      { rank: 8, skillName: "Critical Boost", weight: 2.2, role: "core" },
      // Elemental package (filtered out on raw / Attack·Affinity Focus)
      {
        rank: 9,
        skillName: "Coalescence",
        weight: 2.15,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Critical Element",
        weight: 2.05,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Focus",
        weight: 1.9,
        role: "weapon",
        usefulLevel: 3,
      },
      // Ammo stand-in — replaced by Gogma Focus overlay when set
      { rank: 12, skillName: "Piercing Shots", weight: 1.75, role: "weapon" },
      {
        rank: 13,
        skillName: "Tetrad Shot",
        weight: 1.55,
        role: "weapon",
        usefulLevel: 1,
      },
      { rank: 14, skillName: "Weakness Exploit", weight: 1.45, role: "core" },
      {
        rank: 15,
        skillName: "Ambush",
        weight: 1.25,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 16,
        skillName: "Counterstrike",
        weight: 1.1,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 17, skillName: "Attack Boost", weight: 0.55, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MHGH Light Bowgun Guide v1.4.5 (Dingus, Cylon, Damo, UnkemptHerald, Scrub) — community skill-priority tables",
      consultedAt: "2026-11-27",
      patch: "TU4.5",
      notes:
        "Raw: Crit Boost + ammo shot skills + Ballistics/Opening Shot/RF Up; armor Agitator→Max Might→Burst1→Antivirus. Element: Element Attack + Crit Element + Opening Shot/Focus/Tetrad; armor Coalescence→Max Might→Burst→Agitator→Antivirus. Attack Boost unused in meta sets. Ammo Normal/Pierce/Spread via Gogma Focus overlay.",
    },
  },
  {
    id: "hbg-baseline-tu4",
    weaponKind: "heavy-bowgun",
    name: "HBG — TU4.5 baseline",
    description:
      "MHGH HBG Meta Builds: Hybrid Ele+Wyvernblast (top) → Pure Ele / Spread / Wyvernblast. Agitator+Peak+Artillery/SAB; Burst1; Ballistics soft 2 for Spread.",
    priorities: [
      // Shared armor cores (Hybrid + Pure Ele + Wyvernblast screenshots)
      { rank: 1, skillName: "Agitator", weight: 3.15, role: "core" },
      {
        rank: 2,
        skillName: "Peak Performance",
        weight: 2.95,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 2.75,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Burst",
        weight: 2.65,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 2.55,
        role: "core",
        usefulLevel: 3,
      },
      // Hybrid meta weapon gems: Artillery III + Opener + Crit Ele (drops Guard/Ballistics)
      {
        rank: 6,
        skillName: "Artillery",
        weight: 2.5,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Special Ammo Boost",
        weight: 2.4,
        role: "weapon",
        usefulLevel: 2,
      },
      {
        rank: 8,
        skillName: "Opening Shot",
        weight: 2.3,
        role: "weapon",
        usefulLevel: 3,
      },
      // Element package (Pure Ele / Hybrid)
      {
        rank: 9,
        skillName: "Coalescence",
        weight: 2.2,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Critical Element",
        weight: 2.1,
        role: "element",
        usefulLevel: 3,
      },
      // Pure Spread: Crit Boost 5 + WEX 5 + Ballistics ≥2 on Seregios
      { rank: 11, skillName: "Critical Boost", weight: 2.0, role: "core" },
      {
        rank: 12,
        skillName: "Ballistics",
        weight: 1.95,
        role: "weapon",
        // Spread meta needs 2; Pure Ele takes 3; Hybrid often drops it.
        usefulLevel: 2,
      },
      { rank: 13, skillName: "Weakness Exploit", weight: 1.85, role: "core" },
      {
        rank: 14,
        skillName: "Spread/Power Shots",
        weight: 1.75,
        role: "weapon",
      },
      {
        rank: 15,
        skillName: "Focus",
        weight: 1.65,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 16,
        skillName: "Tetrad Shot",
        weight: 1.55,
        role: "weapon",
        usefulLevel: 1,
      },
      // Pure Elemental only — Hybrid explicitly drops Offensive Guard for Artillery/SAB
      {
        rank: 17,
        skillName: "Offensive Guard",
        weight: 1.45,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 18,
        skillName: "Counterstrike",
        weight: 1.3,
        role: "core",
        usefulLevel: 3,
      },
      // Wyvernblast craftable runs Attack Boost 5; Pure Ele god-charm can too
      { rank: 19, skillName: "Attack Boost", weight: 1.05, role: "filler" },
      {
        rank: 20,
        skillName: "Flayer",
        weight: 0.75,
        role: "core",
        usefulLevel: 1,
      },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "https://docs.google.com/document/d/17atnsKzYrQlEy_70Z2zzlEBJrN3OtiTYurKCHzMLIn8 §3 Meta Builds (Hybrid Ele+Wyvernblast / Pure Spread / Pure Elemental / Wyvernblast) — MHGH HBG Guide v1.4.5",
      consultedAt: "2026-11-27",
      patch: "TU4.5",
      notes:
        "Top meta = Hybrid: Artillery3 + SAB2 + Opening/Crit Ele gems; drops Offensive Guard + Ballistics; Agitator5 + Peak5 + Coalescence + Antivirus; Burst1; Gogmapocalypse. Pure Ele keeps Guard+Ballistics3. Pure Spread (Seregios): Crit Boost5 + WEX5 + Ballistics2 + Spread1 + Evade Window + Tumbler Hi. Wyvernblast: Artillery+SAB+Focus+Attack Boost5+Counterstrike. Ideal Artian still 3 Atk + 2 Cap; Hybrid notes Attack Focus + CapEX status as minor opt.",
    },
  },
  {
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
      {
        rank: 6,
        skillName: "Counterstrike",
        weight: 2.4,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Peak Performance",
        weight: 2.25,
        role: "core",
        usefulLevel: 5,
      },
      {
        rank: 8,
        skillName: "Resentment",
        weight: 2.15,
        role: "core",
        usefulLevel: 5,
      },
      // Shelling scales raw — AB is real DPS here (unlike Bow/LBG meta)
      { rank: 9, skillName: "Attack Boost", weight: 1.95, role: "core" },
      {
        rank: 10,
        skillName: "Handicraft",
        weight: 1.7,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 11,
        skillName: "Flayer",
        weight: 1.4,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Guard",
        weight: 1.2,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Earplugs",
        weight: 1.05,
        role: "comfort",
        usefulLevel: 2,
      },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Priam MHWilds Gunlance Meta — General Purpose Auguring Omen / Odo-Udra-Gog (https://drive.google.com/file/d/1fxPYiv_dLdQhZDQrCqcbqrxsQLStM9sH); https://mobalytics.gg/mhw/builds/endgame-gunlance-meta",
      consultedAt: "2026-11-27",
      patch: "TU4",
      notes:
        "TU4 best weapon = Auguring Omen (Gogma). Shelling is raw-only — no elemental objective. Attack Focus→Normal, Affinity→Long, Element Focus→Wide. Typical gems Artillery3 + Load Shells2 + Handicraft. Armor path Udra γ + Gogmazios α with Lord's Soul + Nu Udra's Mutiny + Ebony Odogaron's Power.",
    },
  },
  {
    id: "long-sword-baseline-tu4",
    weaponKind: "long-sword",
    name: "Long Sword — TU4 baseline",
    description:
      "Wilds Longsword Guide §2.1: affinity armor (WEX/Max Might/Antivirus/Agitator) + Quick Sheathe3 + Counterstrike; weapon Crit Boost5 + Master's Touch. Burst soft-cap 1; full element uses Ele Attack/Crit Element.",
    priorities: [
      { rank: 1, skillName: "Critical Boost", weight: 3.35, role: "weapon" },
      { rank: 2, skillName: "Weakness Exploit", weight: 3.25, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.1,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Antivirus",
        weight: 3.0,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 5, skillName: "Agitator", weight: 2.9, role: "core" },
      {
        rank: 6,
        skillName: "Quick Sheathe",
        weight: 2.8,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Master's Touch",
        weight: 2.7,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 8,
        skillName: "Counterstrike",
        weight: 2.55,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 9,
        skillName: "Burst",
        weight: 2.4,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 10,
        skillName: "Adrenaline Rush",
        weight: 2.1,
        role: "core",
        usefulLevel: 1,
      },
      {
        rank: 11,
        skillName: "Constitution",
        weight: 1.85,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 12,
        skillName: "Critical Element",
        weight: 1.7,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Coalescence",
        weight: 1.55,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 14, skillName: "Critical Eye", weight: 1.2, role: "filler" },
      { rank: 15, skillName: "Attack Boost", weight: 0.85, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Longsword Guide v1.4.2 by timmy & Mikalya — §2.1 Skill Priority / §3 Meta (https://docs.google.com/document/d/1tt7GZ6XtPe68GvlafxTriKUVt8LeLFVAUNkWb6FMnQM); https://mobalytics.gg/mhw/builds/endgame-long-sword-meta",
      consultedAt: "2026-12-01",
      patch: "TU4",
      notes:
        "Best weapon = Headsman's Hamus (Gogma). Attack Focus for general raw/element-flavored; Element Focus for full-ele Odo/Grav/Gog. Weapon gems Crit Boost5 + Master's Touch. Armor Gore Magala's Tyranny + Antivirus; Quick Sheathe3 mandatory for Special Sheathe → ISS loop. Burst valued at 1 point on raw.",
    },
  },
  {
    id: "dual-blades-baseline-tu4",
    weaponKind: "dual-blades",
    name: "Dual Blades — TU4 baseline",
    description:
      "Wilds Dual Blades Guide FAQ: sharpness comfort + Burst1 → AR1 → WEX → CS1 → Burst2–5 → Agitator → CS3 → AR2–5. Element weapon: Crit Boost + Master's Touch + Ele Attack/Crit Element. Element Focus on Eternal Cusp.",
    priorities: [
      { rank: 1, skillName: "Critical Boost", weight: 3.35, role: "weapon" },
      {
        rank: 2,
        skillName: "Burst",
        weight: 3.25,
        role: "core",
        usefulLevel: 5,
      },
      { rank: 3, skillName: "Weakness Exploit", weight: 3.15, role: "core" },
      {
        rank: 4,
        skillName: "Master's Touch",
        weight: 3.0,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Antivirus",
        weight: 2.9,
        role: "core",
        usefulLevel: 3,
      },
      { rank: 6, skillName: "Adrenaline Rush", weight: 2.8, role: "core" },
      { rank: 7, skillName: "Agitator", weight: 2.7, role: "core" },
      {
        rank: 8,
        skillName: "Counterstrike",
        weight: 2.55,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 9,
        skillName: "Power Prolonger",
        weight: 2.35,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 10,
        skillName: "Critical Element",
        weight: 2.2,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 11,
        skillName: "Constitution",
        weight: 1.9,
        role: "comfort",
        usefulLevel: 3,
      },
      {
        rank: 12,
        skillName: "Coalescence",
        weight: 1.65,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 13, skillName: "Critical Eye", weight: 1.25, role: "filler" },
      {
        rank: 14,
        skillName: "Handicraft",
        weight: 1.05,
        role: "weapon",
        usefulLevel: 1,
      },
      { rank: 15, skillName: "Attack Boost", weight: 0.85, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Dual Blades Guide (Pilgrim2092 / KreaTV1 / OreoPancakes) — §2.1 Gogma Focus / §4 Endgame / FAQ skill priority (https://docs.google.com/document/d/1X68k4cL2Lo9R4nqsbpTsFvA6Z74L1RafAteXKiWguxc); https://mobalytics.gg/mhw/builds/endgame-dual-blades-meta",
      consultedAt: "2026-12-01",
      patch: "TU4",
      notes:
        "Best weapon = Eternal Cusp (Gogma). Element Focus wins; Attack/Affinity Focus are DPS downgrades for DB. Weapon gems Crit Boost + Master's Touch + Ele Attack/Handicraft. Armor Gore Magala's Tyranny + Antivirus; Burst is maxed (unlike LS soft-cap 1). Power Prolonger helps Demon Gauge / Demon Boost uptime.",
    },
  },
  {
    id: "sword-shield-baseline-tu4",
    weaponKind: "sword-shield",
    name: "Sword & Shield — TU4 baseline",
    description:
      "Wilds SnS Guide §2.1: WEX5 + Max Might3 + Burst1 + Agitator; weapon Crit Boost + Master's Touch + Offensive Guard3. Crit Element near-worthless; Counterstrike does not proc off Perfect Guard.",
    priorities: [
      { rank: 1, skillName: "Critical Boost", weight: 3.4, role: "weapon" },
      { rank: 2, skillName: "Weakness Exploit", weight: 3.3, role: "core" },
      {
        rank: 3,
        skillName: "Maximum Might",
        weight: 3.15,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 4,
        skillName: "Master's Touch",
        weight: 3.0,
        role: "weapon",
        usefulLevel: 1,
      },
      {
        rank: 5,
        skillName: "Offensive Guard",
        weight: 2.85,
        role: "weapon",
        usefulLevel: 3,
      },
      {
        rank: 6,
        skillName: "Antivirus",
        weight: 2.75,
        role: "core",
        usefulLevel: 3,
      },
      {
        rank: 7,
        skillName: "Burst",
        weight: 2.65,
        role: "core",
        usefulLevel: 1,
      },
      { rank: 8, skillName: "Agitator", weight: 2.55, role: "core" },
      { rank: 9, skillName: "Latent Power", weight: 2.25, role: "core" },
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
        weight: 1.75,
        role: "filler",
        usefulLevel: 1,
      },
      {
        rank: 12,
        skillName: "Critical Element",
        weight: 1.35,
        role: "element",
        usefulLevel: 3,
      },
      {
        rank: 13,
        skillName: "Coalescence",
        weight: 1.2,
        role: "element",
        usefulLevel: 3,
      },
      { rank: 14, skillName: "Critical Eye", weight: 1.05, role: "filler" },
      { rank: 15, skillName: "Attack Boost", weight: 0.9, role: "filler" },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "Wilds Sword and Shield Guide v1.4.3 by BK, MOPOP, HungryDave, PokerDew — §2.1 Skill Priority / §3.1 Kyrie Verd (https://docs.google.com/document/d/1AUrozQQ77v71PAN-HkXdCjHSzC4QM0zFlDmT6RhEZSM); https://mobalytics.gg/mhw/builds/endgame-sword-and-shield-meta",
      consultedAt: "2026-12-01",
      patch: "TU4",
      notes:
        "Best weapon = Kyrie Verd (Gogma). Element Focus slightly preferred over Attack Focus (<0.05% DPS; better affinity for Master's Touch). Weapon gems Crit Boost + Master's Touch + Offensive Guard / Ele Attack. Armor Lord's Soul + Gore Magala's Tyranny + Antivirus; Burst soft-cap 1. Counterstrike not recommended (no Perfect Guard proc).",
    },
  },
];

export const WEAPON_SKILL_PRIORITIES: WeaponSkillPriority[] = RAW.map((p) =>
  WeaponSkillPrioritySchema.parse(p),
);

export function weaponSkillPriorityFor(
  weaponKind: WeaponSkillPriority["weaponKind"],
): WeaponSkillPriority | undefined {
  return WEAPON_SKILL_PRIORITIES.find((p) => p.weaponKind === weaponKind);
}

/** Convert ordered priorities into optimizer skill targets. */
export function targetsFromWeaponPriority(
  profile: WeaponSkillPriority,
): Array<{ skillName: string; weight: number; usefulLevel?: number }> {
  return [...profile.priorities]
    .sort((a, b) => a.rank - b.rank)
    .map((p) => {
      const row: { skillName: string; weight: number; usefulLevel?: number } = {
        skillName: p.skillName,
        weight: p.weight,
      };
      if (p.usefulLevel !== undefined) row.usefulLevel = p.usefulLevel;
      return row;
    });
}
