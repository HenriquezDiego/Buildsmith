/**
 * Icon URLs from the Monster Hunter Wilds Fextralife wiki CDN
 * (monsterhunterwilds.wiki.fextralife.com / static0.fextralifeimages.com).
 * Personal non-commercial helper tool — hotlinked like the wiki itself.
 */
import gearUrls from "../assets/wiki-icons/gear.json";
import skillUrls from "../assets/wiki-icons/skills.json";

const skills = skillUrls as Record<string, string>;
const gear = gearUrls as Record<string, string>;

function normalizeSkillKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[''`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+(i{1,3}|iv|v|ii?)$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Resolve a per-skill wiki icon by English display name. */
export function wikiSkillIconUrl(skillName: string | undefined): string | undefined {
  if (!skillName) return undefined;
  const key = normalizeSkillKey(skillName);
  if (!key) return undefined;
  return skills[key] ?? skills[`${key} armor`];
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
