import type { MetaProfile } from "./schema.js";
import { MetaProfileSchema } from "./schema.js";
import { weaponExpertPackFor } from "./weapon-expert-packs.js";
import {
  targetsFromWeaponPriority,
  weaponSkillPriorityFor,
} from "./weapon-priorities.js";

function baselineTargets(
  weaponKind: MetaProfile["weaponKind"],
): MetaProfile["targets"] {
  const base = weaponSkillPriorityFor(weaponKind);
  if (!base) {
    throw new Error(`missing weapon skill priority for ${weaponKind}`);
  }
  return targetsFromWeaponPriority(base);
}

function withElementOverlay(
  weaponKind: MetaProfile["weaponKind"],
  elementSkill: string,
  elementWeight: number,
): MetaProfile["targets"] {
  const base = baselineTargets(weaponKind).filter(
    (t) => t.skillName !== elementSkill,
  );
  return [
    { skillName: elementSkill, weight: elementWeight, usefulLevel: 3 },
    ...base,
  ];
}

/**
 * Named meta variants — thin overlays on WeaponSkillPriority baselines (ADR 0009).
 * All entries NO_VERIFICADO; weights come from cited TU4 priority profiles.
 */
const RAW: MetaProfile[] = [
  {
    id: "bow-element-fire",
    name: "Bow — Fire (baseline + Fire Attack)",
    weaponKind: "bow",
    description:
      "Gogma DPS elemental: Fire Attack + Crit Element / Coalescence + Spread gems; Con≤3 + BBLo. Charge Master is a mid-tier element gem.",
    targets: withElementOverlay("bow", "Fire Attack", 3.25),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority bow-baseline-tu4 + Fire Attack overlay (MHGH Bow Compendium)",
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "Swap Fire Attack for Water/Thunder/Ice/Dragon. Crit Element / Element Attack / Spread gems before Charge Master.",
    },
  },
  {
    id: "bow-raw-crit",
    name: "Bow — Raw / affinity (baseline)",
    weaponKind: "bow",
    description:
      "Anti-Arkveld / raw path: drops Crit Element / Coalescence / Charge Master; CB5 on the bow + WEX/Agitator + Gore/Antivirus3 + Counterstrike3 + Attack Boost; Peak / Tetrad / Ballistics drop.",
    targets: (() => {
      const overlay = new Map(
        (weaponExpertPackFor("bow")?.rawOverlay ?? []).map((t) => [t.skillName, t]),
      );
      return baselineTargets("bow")
        .filter((t) => {
          const base = weaponSkillPriorityFor("bow");
          const role = base?.priorities.find((p) => p.skillName === t.skillName)
            ?.role;
          return role !== "element";
        })
        .map((t) => ({ ...t, ...overlay.get(t.skillName) }))
        .sort((a, b) => b.weight - a.weight);
    })(),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority bow-baseline-tu4 (raw filter) + bow expert pack rawOverlay — Bow Compendium Raw DPS / Comfort Anti-Arkveld; https://www.mhwildsbuild.com/builds/bow-raw-crit-arkveld",
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Eat Black Belt Hi when Con≤2; Con5 comfort uses no shroom stamina food. Compendium: Counterstrike procs on Arkveld arm slams / swipes / drags.",
    },
  },
  {
    id: "bow-comfort",
    name: "Bow — Comfort (Con5, SS3)",
    weaponKind: "bow",
    description:
      "Gogma Comfort (Con5, SS3): same offense cores; Constitution to 5 and Stamina Surge 3 weighted above weapon gems so no stamina food is needed.",
    targets: baselineTargets("bow")
      .map((t) => {
        if (t.skillName === "Constitution") {
          return { ...t, weight: 2.85, usefulLevel: 5 };
        }
        if (t.skillName === "Stamina Surge") {
          return { ...t, weight: 2.6, usefulLevel: 3 };
        }
        return t;
      })
      .sort((a, b) => b.weight - a.weight),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "MH:Wilds Bow Compendium — Gogma Comfort (Con5, SS3) / Gorcher Comfort; https://www.youtube.com/watch?v=fF_4I4Mtoa4 (TU4.5 AT Arkveld Bow sets)",
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Con5 reaches max stamina without Black Belt food at ~1% DPS cost vs the Con2–3 DPS sets; SS3 helps regain stamina in multiplayer when the monster isn't targeting you.",
    },
  },
  {
    id: "lbg-raw",
    name: "LBG — Raw / RF (baseline)",
    weaponKind: "light-bowgun",
    description:
      "LBG raw path (§1.1.1): drops Crit Element/Coalescence/Focus/Tetrad; keeps Agitator/Max Might/Burst1/Ballistics/Opening Shot/RF Up/Crit Boost.",
    targets: baselineTargets("light-bowgun").filter((t) => {
      const base = weaponSkillPriorityFor("light-bowgun");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority lbg-baseline-tu4 (raw filter) — MHGH LBG Guide §1.1.1",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes: "Ammo Normal/Pierce/Spread via Gogma Focus overlay (Attack/Affinity).",
    },
  },
  {
    id: "lbg-element-fire",
    name: "LBG — Fire elemental (baseline + Fire Attack)",
    weaponKind: "light-bowgun",
    description:
      "Elemental LBG (§1.1.2): Fire Attack3 mandatory + Coalescence/Crit Element/Opening/Focus/Tetrad1.",
    targets: withElementOverlay("light-bowgun", "Fire Attack", 3.5),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority lbg-baseline-tu4 + Fire Attack overlay — MHGH LBG Guide §1.1.2",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes: "Swap Fire Attack for Water/Thunder/Ice/Dragon Attack on other elements.",
    },
  },
  {
    id: "hbg-raw",
    name: "HBG — Raw / Spread-Pierce (baseline)",
    weaponKind: "heavy-bowgun",
    description:
      "Raw HBG path (§1.1.2): drops Crit Element/Coalescence/Tetrad/OG; keeps Agitator/Max Might/Burst1/Ballistics/Opening Shot/Crit Boost. Pick Special Ammo in UI for blast/counter.",
    targets: baselineTargets("heavy-bowgun").filter((t) => {
      const base = weaponSkillPriorityFor("heavy-bowgun");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority hbg-baseline-tu4 (raw filter) — MHGH HBG Guide §1.1.2",
      consultedAt: "2026-12-09",
      patch: "TU4",
    },
  },
  {
    id: "hbg-element-fire",
    name: "HBG — Fire elemental (baseline + Fire Attack)",
    weaponKind: "heavy-bowgun",
    description:
      "Elemental HBG (§1.1.1): Fire Attack3 + Coalescence/Crit Element/Opening/Tetrad/OG. Hybrid blast adds Artillery via Special Ammo UI.",
    targets: withElementOverlay("heavy-bowgun", "Fire Attack", 3.5),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority hbg-baseline-tu4 + Fire Attack overlay — MHGH HBG Guide §1.1.1",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes: "Swap Fire Attack for Water/Thunder/Ice/Dragon Attack on other elements.",
    },
  },
  {
    id: "gunlance-raw",
    name: "Gunlance — Raw shelling (baseline)",
    weaponKind: "gunlance",
    description:
      "Priam general-purpose Auguring Omen path: Artillery/Load Shells/OG + Burst/Agitator; drops Crit Element/Coalescence.",
    targets: baselineTargets("gunlance").filter((t) => {
      const base = weaponSkillPriorityFor("gunlance");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source: "WeaponSkillPriority gunlance-baseline-tu4 (raw filter) — Priam GL Meta",
      consultedAt: "2026-11-27",
      patch: "TU4",
      notes: "Odo-Udra-Gog armor path; Focus picks Normal vs Wide shelling.",
    },
  },
  {
    id: "gunlance-comfort",
    name: "Gunlance — Comfort (Guard3, Guard Up, Earplugs3)",
    weaponKind: "gunlance",
    description:
      "Same shelling cores plus Guard / Guard Up / Earplugs / Divine Blessing for block-heavy hunts (feeds Peak Performance).",
    targets: [
      ...baselineTargets("gunlance").map((t) => {
        if (t.skillName === "Guard") return { ...t, usefulLevel: 3 };
        if (t.skillName === "Earplugs") return { ...t, usefulLevel: 3 };
        return t;
      }),
      { skillName: "Guard Up", weight: 1.15, usefulLevel: 3 },
      { skillName: "Divine Blessing", weight: 0.95, usefulLevel: 3 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority gunlance-baseline-tu4 comfort overlay — Priam GL Meta; Game8 Gogma Burst Boost / defensive GL sets (https://game8.co/games/Monster-Hunter-Wilds/archives/503030)",
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "Game8 TU4 defensive sets: Guard 2–3 + Guard Up 2–3 + Earplugs 3 + Divine Blessing 1–3 on top of Artillery/OG/Burst.",
    },
  },
  {
    id: "long-sword-raw",
    name: "Long Sword — Raw / affinity (baseline)",
    weaponKind: "long-sword",
    description:
      "Guide §3.3 element-flavored raw: Crit Boost + MT + WEX/Max Might/Agitator/QS3/Counterstrike/Burst1, Latent Power for bad-WEX matchups, AR1/Flayer1 filler; drops Crit Element/Coalescence.",
    targets: baselineTargets("long-sword").filter((t) => {
      const base = weaponSkillPriorityFor("long-sword");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority long-sword-baseline-tu4 (raw filter) — Wilds Longsword Guide §2.1 / §3.3",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes:
        "Match element on Headsman's Hamus at no cost; skill package stays raw affinity.",
    },
  },
  {
    id: "long-sword-element-water",
    name: "Long Sword — Water full element (baseline + Water Attack)",
    weaponKind: "long-sword",
    description:
      "Full element path §3.4 (Odo/Grav water; Dragon for Gog P3): Water Attack3 + Crit Element3 + Burst5 on Element Focus.",
    targets: withElementOverlay("long-sword", "Water Attack", 3.35).map((t) =>
      t.skillName === "Burst" ? { ...t, usefulLevel: 5 } : t,
    ),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority long-sword-baseline-tu4 + Water Attack — Wilds Longsword Guide §2.1 / §3.4 FULL ELEMENT; https://nixzxin.com/builds/gallery/ls-ele",
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "Full element only for Odo / Gravios (Water) and Gog P3 (Dragon; Gog P1 Fire stays Attack Focus raw + Mind's Eye). Burst 2–5 only on full element. Anti-Gog rolls Gogmapocalypse on the weapon.",
    },
  },
  {
    id: "dual-blades-element-fire",
    name: "Dual Blades — Fire element (baseline + Fire Attack)",
    weaponKind: "dual-blades",
    description:
      "Eternal Cusp Element Focus: Crit Boost + Master's Touch + FAQ Burst/AR/WEX/CS + Fire Attack/Crit Element.",
    targets: withElementOverlay("dual-blades", "Fire Attack", 3.2),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority dual-blades-baseline-tu4 + Fire Attack — Wilds Dual Blades Guide §4 Endgame / FAQ §7.6",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes: "Craft one Eternal Cusp per element; swap Fire Attack for matchup element.",
    },
  },
  {
    id: "dual-blades-comfort",
    name: "Dual Blades — Comfort (Power Prolonger, Focus, Evade Window, Con)",
    weaponKind: "dual-blades",
    description:
      "Same offense cores plus the §1.3 comfort package: Power Prolonger / Focus for Demon Gauge and Demon Boost uptime, Evade Window for Perfect Dodges, Constitution for dodge stamina. No Evade Extender (FAQ: overshoots).",
    targets: [
      ...baselineTargets("dual-blades").map((t) => {
        if (t.skillName === "Power Prolonger") return { ...t, weight: 2.4 };
        if (t.skillName === "Focus") return { ...t, weight: 2.2 };
        if (t.skillName === "Constitution") {
          return { ...t, weight: 1.9, usefulLevel: 3 };
        }
        return t;
      }),
      { skillName: "Evade Window", weight: 2.0, usefulLevel: 3 },
    ],
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority dual-blades-baseline-tu4 comfort overlay — Wilds Dual Blades Guide §1.3 Comfort Skills / FAQ §7.6 Evade Window",
      consultedAt: "2026-12-11",
      patch: "TU4",
      notes:
        "§1.3: Demon Gauge use makes Focus / Power Prolonger more useful; PP also extends Demon Boost. FAQ: Evade Window is utility (Demon Boost uptime); Tumbler (Hi) meal gives pseudo EW3 and does not stack.",
    },
  },
  {
    id: "sword-shield-raw",
    name: "Sword & Shield — Raw / affinity (baseline)",
    weaponKind: "sword-shield",
    description:
      "Guide raw-skewed path: Crit Boost + Master's Touch + Offensive Guard + WEX/Max Might; drops Crit Element/Coalescence (near-worthless per §2.1).",
    targets: baselineTargets("sword-shield").filter((t) => {
      // Crit Element / Coalescence sit as filler now (guide: do not gem); still strip from raw path.
      if (
        t.skillName === "Critical Element" ||
        t.skillName === "Coalescence"
      ) {
        return false;
      }
      const base = weaponSkillPriorityFor("sword-shield");
      const role = base?.priorities.find((p) => p.skillName === t.skillName)
        ?.role;
      return role !== "element";
    }),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority sword-shield-baseline-tu4 (raw filter) — Wilds SnS Guide §2.1 / §3.2",
      consultedAt: "2026-12-09",
      patch: "TU4",
      notes:
        "SnS is raw-skewed; element-matched Kyrie Verd still uses the same raw skill package + Element Attack gem.",
    },
  },
  {
    id: "sword-shield-element-fire",
    name: "Sword & Shield — Fire element (baseline + Fire Attack)",
    weaponKind: "sword-shield",
    description:
      "Kyrie Verd Element Focus path: same raw cores + Fire Attack 1 from the OG3 // Element Attack jewel (Crit Element still near-worthless).",
    targets: withElementOverlay("sword-shield", "Fire Attack", 1.5)
      .filter(
        (t) =>
          t.skillName !== "Critical Element" && t.skillName !== "Coalescence",
      )
      .map((t) =>
        t.skillName === "Fire Attack" ? { ...t, usefulLevel: 1 } : t,
      ),
    attribution: {
      tag: "NO_VERIFICADO",
      source:
        "WeaponSkillPriority sword-shield-baseline-tu4 + Fire Attack — Wilds SnS Guide v1.4.3 §2.1C / §3.1.2 / §3.2",
      consultedAt: "2026-12-11",
      patch: "TU4.5",
      notes:
        "§2.1C: Element Attack is weapon tier 3 (with AB / Crit Eye), below OG3 and CB4–5; every Kyrie set runs only Element Attack 1. Swap Fire Attack for the matchup element.",
    },
  },
];

export const META_PROFILES: MetaProfile[] = RAW.map((p) =>
  MetaProfileSchema.parse(p),
);

export function metaProfilesForWeapon(
  weaponKind: MetaProfile["weaponKind"],
): MetaProfile[] {
  return META_PROFILES.filter((p) => p.weaponKind === weaponKind);
}
