/**
 * Spanish display names from mhdb `/es` (same entity ids as the English catalog).
 * Optimizer / meta packs stay on English names; UI swaps labels by id.
 */

export type GameUiLocale = "en" | "es";

export type LocaleNameMaps = {
  skills: ReadonlyMap<number, string>;
  weapons: ReadonlyMap<number, string>;
  armor: ReadonlyMap<number, string>;
  decorations: ReadonlyMap<number, string>;
  charms: ReadonlyMap<number, string>;
};

export type LocaleNameMapsJson = {
  skills: Record<string, string>;
  weapons: Record<string, string>;
  armor: Record<string, string>;
  decorations: Record<string, string>;
  charms: Record<string, string>;
};

export type LocaleDisplay = {
  locale: GameUiLocale;
  namesEs?: LocaleNameMaps;
};

type NameBucket = keyof LocaleNameMaps;

export function emptyNameMaps(): LocaleNameMaps {
  return {
    skills: new Map(),
    weapons: new Map(),
    armor: new Map(),
    decorations: new Map(),
    charms: new Map(),
  };
}

export function nameMapsFromRows(input: {
  skills: ReadonlyArray<{ id: number; name: string }>;
  weapons: ReadonlyArray<{ id: number; name: string }>;
  armor: ReadonlyArray<{ id: number; name: string }>;
  decorations: ReadonlyArray<{ id: number; name: string }>;
  charms: ReadonlyArray<{ id: number; name: string }>;
}): LocaleNameMaps {
  const toMap = (rows: ReadonlyArray<{ id: number; name: string }>) =>
    new Map(rows.map((r) => [r.id, r.name]));
  return {
    skills: toMap(input.skills),
    weapons: toMap(input.weapons),
    armor: toMap(input.armor),
    decorations: toMap(input.decorations),
    charms: toMap(input.charms),
  };
}

export function nameMapsToJson(maps: LocaleNameMaps): LocaleNameMapsJson {
  const dump = (m: ReadonlyMap<number, string>): Record<string, string> =>
    Object.fromEntries([...m.entries()].map(([k, v]) => [String(k), v]));
  return {
    skills: dump(maps.skills),
    weapons: dump(maps.weapons),
    armor: dump(maps.armor),
    decorations: dump(maps.decorations),
    charms: dump(maps.charms),
  };
}

export function nameMapsFromJson(json: LocaleNameMapsJson): LocaleNameMaps {
  const load = (r: Record<string, string>): Map<number, string> =>
    new Map(
      Object.entries(r).map(([k, v]) => [Number(k), v] as [number, string]),
    );
  return {
    skills: load(json.skills),
    weapons: load(json.weapons),
    armor: load(json.armor),
    decorations: load(json.decorations),
    charms: load(json.charms),
  };
}

export function localizedName(
  display: LocaleDisplay | undefined,
  bucket: NameBucket,
  id: number,
  english: string,
): string {
  if (!display || display.locale !== "es" || !display.namesEs) return english;
  return display.namesEs[bucket].get(id) ?? english;
}

export const LOCALE_STORAGE_KEY = "buildsmith.locale";

export function readStoredLocale(): GameUiLocale {
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    return raw === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

export function writeStoredLocale(locale: GameUiLocale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore quota / private mode
  }
}
