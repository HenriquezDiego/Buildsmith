import type { GameSnapshot } from "../schemas/snapshot.js";

export type IntegrityIssue = {
  code: string;
  message: string;
};

export type IntegrityReport = {
  ok: boolean;
  issues: IntegrityIssue[];
};

function collectSkillRefs(snapshot: GameSnapshot): Array<{
  where: string;
  skillId: number;
}> {
  const refs: Array<{ where: string; skillId: number }> = [];

  for (const piece of snapshot.armor) {
    for (const rank of piece.skills) {
      refs.push({
        where: `armor:${piece.id}:${piece.name}`,
        skillId: rank.skill.id,
      });
    }
  }

  for (const weapon of snapshot.weapons) {
    for (const rank of weapon.skills) {
      refs.push({
        where: `weapon:${weapon.id}:${weapon.name}`,
        skillId: rank.skill.id,
      });
    }
  }

  for (const deco of snapshot.decorations) {
    for (const rank of deco.skills) {
      refs.push({
        where: `decoration:${deco.id}:${deco.name}`,
        skillId: rank.skill.id,
      });
    }
  }

  for (const charm of snapshot.charms) {
    for (const charmRank of charm.ranks) {
      for (const rank of charmRank.skills) {
        refs.push({
          where: `charm:${charm.id}:${charmRank.name}`,
          skillId: rank.skill.id,
        });
      }
    }
  }

  return refs;
}

/**
 * Structural integrity checks for an ingested snapshot.
 * Does not invent missing game math (e.g. motion values).
 */
export function validateSnapshotIntegrity(
  snapshot: GameSnapshot,
): IntegrityReport {
  const issues: IntegrityIssue[] = [];
  const skillIds = new Set(snapshot.skills.map((s) => s.id));

  if (snapshot.skills.length === 0) {
    issues.push({ code: "empty-skills", message: "skills list is empty" });
  }
  if (snapshot.monsters.length === 0) {
    issues.push({ code: "empty-monsters", message: "monsters list is empty" });
  }

  for (const skill of snapshot.skills) {
    const levels = skill.ranks.map((r) => r.level);
    if (new Set(levels).size !== levels.length) {
      issues.push({
        code: "duplicate-skill-level",
        message: `skill ${skill.id} (${skill.name}) has duplicate rank levels`,
      });
    }
    for (const rank of skill.ranks) {
      if (rank.skill.id !== skill.id) {
        issues.push({
          code: "skill-rank-mismatch",
          message: `skill ${skill.id} rank ${rank.id} points to skill ${rank.skill.id}`,
        });
      }
    }
  }

  for (const ref of collectSkillRefs(snapshot)) {
    if (!skillIds.has(ref.skillId)) {
      issues.push({
        code: "missing-skill",
        message: `${ref.where} references unknown skill id ${ref.skillId}`,
      });
    }
  }

  for (const monster of snapshot.monsters) {
    if (monster.parts.length === 0) {
      issues.push({
        code: "monster-no-parts",
        message: `monster ${monster.id} (${monster.name}) has no parts`,
      });
    }
  }

  for (const charm of snapshot.charms) {
    if (charm.random) {
      const hasSkills = charm.ranks.some((r) => r.skills.length > 0);
      if (hasSkills) {
        issues.push({
          code: "random-charm-has-skills",
          message: `random charm ${charm.id} unexpectedly lists fixed skills`,
        });
      }
    }
  }

  const { counts } = snapshot.manifest;
  const actual = {
    skills: snapshot.skills.length,
    weapons: snapshot.weapons.length,
    armor: snapshot.armor.length,
    decorations: snapshot.decorations.length,
    charms: snapshot.charms.length,
    monsters: snapshot.monsters.length,
  };
  for (const key of Object.keys(actual) as Array<keyof typeof actual>) {
    if (counts[key] !== actual[key]) {
      issues.push({
        code: "count-mismatch",
        message: `manifest.counts.${key}=${counts[key]} but payload has ${actual[key]}`,
      });
    }
  }

  return { ok: issues.length === 0, issues };
}
