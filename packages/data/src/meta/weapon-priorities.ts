import type { WeaponSkillPriority } from "./schema.js";
import { WeaponSkillPrioritySchema } from "./schema.js";
import { WEAPON_METAS } from "./weapons/index.js";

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
  {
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
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "MHGH LBG Guide v1.4.5 (TU4.5). Raw table: Ballistics ≥ ammo Shots > Crit Boost > Opening > RF Up; armor Agitator5 → Max Might3 (Normal/Spread only — Pierce burns stamina) → Burst1 → LP/WEX → Flayer1 → Antivirus3. Focus/Tetrad are elemental-table only; Focus is the lowest weapon pick. Community cross-check (Mobalytics/Game8/Icy Veins/mhwildsbuild TU4 element sets): Max Might3 + Opening kept high, Peak3–5 + AR2 in every Gog set, Burst 2–3 only incidental from Gogmazios armor (soft-cap 1). Bethorned Agony (Gogma). Element ammo strongest except AT Arkveld; Element Focus + 3×Atk/2×Cap; Gore + Gogmapocalypse (+ Lord's Soul). Raw: Crit Boost + Ballistics + ammo shot + Opening/RF Up; armor Agitator→Max Might→Burst1. Element: Element Attack3 + Crit Element3 + Opening/Focus/Tetrad1; armor Coalescence3→Max Might→Burst1→Agitator. Attack Boost unused. Counterstrike not recommended.",
    },
  },
  {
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
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "MHGH HBG Guide v1.4.5 (TU4.5). Raw table: Ballistics ≥ ammo Shots > Crit Boost > Opening; armor Agitator5 → Max Might3 (Normal/Spread only) → Burst1 → LP/WEX → Flayer1 → Antivirus3 → Counterstrike3. Tetrad/OG are elemental-table only. Baseline = shared DPS (Agitator/MaxMight/Peak/Burst1/Antivirus + Opening/Ballistics). Element path adds Coalescence/Crit Element/OG. Ammo via Gogma Focus (Attack≈Spread, Affinity≈Pierce, Element≈ele table). Wyvernblast → Artillery3/SAB2/Focus3 (+ Peak/Counterstrike); Wyverncounter → Counterstrike + Agitator + Focus/SAB/Artillery + Burst1 (offsets don't proc OG). No Constitution in DPS beam. Trembling Hels (ele/hybrid); Insurrection Cannon (raw Spread).",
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
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "Cross-check 2026-12 (Mobalytics TU4, Game8, nixzxin, QuestDuo): Artillery3 + Load Shells2 + OG3 + Burst5 + Agitator + CS3 + Attack Boost 4–5. Normal (Attack Focus) vs Wide (Element Focus) is near-even and playstyle-dependent (Wide for charged shells / Wyvern's Fire spam). TU4 best weapon = Auguring Omen (Gogma). Shelling is raw — no Crit Element / Coalescence; with an element selected only the Element Attack 1 gem is added (Mobalytics: Guardian/Elem over Guardian/Handicraft). Attack Focus→Normal, Affinity→Long, Element Focus→Wide. Typical gems Artillery3 + Load Shells2 + Handicraft. Armor path Udra γ + Gogmazios α with Lord's Soul + Nu Udra's Mutiny + Ebony Odogaron's Power.",
    },
  },
  {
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
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Guide v1.4.1 FAQ: Flayer 'received big buffs in TU4, so it's good now'; Mobalytics TU4 runs Flayer1; r/MonsterHunterMeta TU4.5 compilation: Flayer1 ≈ AR1, WEX5 for good matchups vs Agi5 + Latent Power 3–5 for bad WEX matchups, Crit Eye valued for unconditional affinity. AR stays 1 point (front-loaded). Best weapon = Headsman's Hamus (Gogma). Attack Focus for general raw/element-flavored; Element Focus only for full-ele Odo/Grav/Gog (Anti-Gog rolls Gogmapocalypse). Weapon roll: Gore first (Lord's Soul no longer required on weapon). Gems Crit Boost5 + Master's Touch. Quick Sheathe3 mandatory for Special Sheathe→ISS. Burst soft-cap 1 on raw (2–5 only full ele). FAQ: no Focus / Power Prolonger.",
    },
  },
  {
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
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "Guide v1.041 §2.3: Crit Eye 3 (1W) talisman is the primary meta charm — Mobalytics / nixzxin / Icy Veins / Reddit TU4 sets all run CE3. Focus / Power Prolonger sit in the §1.3 comfort discussion and appear in no meta set. Best weapon = Eternal Cusp (Gogma). Element Focus wins; Attack/Affinity Focus are DPS downgrades (§2.1). Weapon gems Crit Boost + Master's Touch + Ele Attack/Handicraft. TU4.1 armor = Gore Magala's Tyranny + Lord's Soul + Antivirus; Burst always maxed (§1.3). Max Might only ~10% uptime without Second Wind — not default DPS. FAQ: Evade Extender often overshoots.",
    },
  },
  {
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
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Re-checked against guide v1.4.3 (TU4.51): §2.1 tiers unchanged; every §3.2 Kyrie set gems Crit Boost 3 + Offensive Guard 3 // Element Attack 1 + Master's Touch, god charm adds Crit Eye 3 or Attack Boost 4 (equal DPS). Best weapon = Kyrie Verd (Gogma). Element Focus slightly preferred over Attack Focus (<0.05% DPS; better affinity for Master's Touch). Weapon gems Crit Boost + Master's Touch + Offensive Guard (or Ele Attack / Handicraft). Armor Lord's Soul + Gore Magala's Tyranny + Antivirus3; Burst soft-cap 1. Crit Element / Coalescence / Counterstrike / Charge Master are not DPS picks. Jin Dahaad's Revolt often free with Lord's Soul AT Jin pieces.",
    },
  },
];

const LEGACY: WeaponSkillPriority[] = RAW.map((p) =>
  WeaponSkillPrioritySchema.parse(p),
);

for (const meta of WEAPON_METAS) {
  if (LEGACY.some((p) => p.weaponKind === meta.weaponKind)) {
    throw new Error(
      `${meta.weaponKind} priorities are defined in meta/weapons/ and in weapon-priorities.ts; delete the legacy block`,
    );
  }
}

/** One-file-per-weapon entries first, then weapons not migrated yet. */
export const WEAPON_SKILL_PRIORITIES: WeaponSkillPriority[] = [
  ...WEAPON_METAS.map((m) => m.priority),
  ...LEGACY,
];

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
