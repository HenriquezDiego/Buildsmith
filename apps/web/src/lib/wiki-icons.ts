/**
 * Icon URLs from the Monster Hunter Wilds Fextralife wiki CDN
 * (monsterhunterwilds.wiki.fextralife.com / static0.fextralifeimages.com).
 * Personal non-commercial helper tool — hotlinked like the wiki itself.
 */
import gearUrls from "../assets/wiki-icons/gear.json";
import skillUrls from "../assets/wiki-icons/skills.json";

const skills = skillUrls as Record<string, string>;
const gear = gearUrls as Record<string, string>;

function collapseKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+(i{1,3}|iv|v|ii?)$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Prefer Lord's→Lords, Rathalos's→Rathalos (drop trailing possessive). */
function normalizeSkillKey(name: string): string {
  const possessive = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/s's\b/g, "s")
    .replace(/'s\b/g, "s")
    .replace(/[''`´’]/g, "");
  return collapseKey(possessive);
}

/** Legacy map keys stripped apostrophes only (Rathalos's → rathaloss). */
function legacySkillKey(name: string): string {
  return collapseKey(
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[''`´’]/g, ""),
  );
}

function skillKeyCandidates(skillName: string): string[] {
  const keys = [normalizeSkillKey(skillName), legacySkillKey(skillName)];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const key of keys) {
    if (!key) continue;
    for (const cand of [
      key,
      key.replace(/ /g, "-"),
      `${key} armor`,
      `${key.replace(/ /g, "-")} armor`,
    ]) {
      if (seen.has(cand)) continue;
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
}

/** Resolve a per-skill wiki icon by English display name. */
export function wikiSkillIconUrl(
  skillName: string | undefined,
): string | undefined {
  if (!skillName) return undefined;
  for (const cand of skillKeyCandidates(skillName)) {
    const hit = skills[cand];
    if (hit) return hit;
  }
  return undefined;
}

/** Resolve a gear / weapon / stat icon by GameIcon name. */
export function wikiGearIconUrl(iconName: string): string | undefined {
  return gear[iconName];
}

export function wikiIconUrl(
  iconName: string,
  skillName?: string,
): string | undefined {
  const fromSkill = wikiSkillIconUrl(skillName);
  if (fromSkill) return fromSkill;
  return wikiGearIconUrl(iconName);
}
