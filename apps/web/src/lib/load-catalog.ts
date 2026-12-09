import {
  GameSnapshotSchema,
  MhdbClient,
  parseGameSnapshot,
  toEngineCatalog,
  type GameSnapshot,
} from "@buildsmith/data";
import type { EquipmentCatalog } from "@buildsmith/engine";
import {
  readCachedCatalogBundle,
  writeCachedCatalogBundle,
} from "./catalog-cache";
import {
  nameMapsFromRows,
  type LocaleNameMaps,
} from "./locale-names";

export type LoadedCatalog = {
  catalog: EquipmentCatalog;
  snapshot: GameSnapshot;
  namesEs: LocaleNameMaps;
  fromCache: boolean;
};

type NamedRow = { id: number; name: string };

async function fetchEnglishSnapshot(): Promise<GameSnapshot> {
  const client = new MhdbClient({ locale: "en" });
  const { version } = await client.getVersion();
  const [skills, weapons, armor, decorations, charms, monsters] =
    await Promise.all([
      client.listAll("skills"),
      client.listAll("weapons"),
      client.listAll("armor"),
      client.listAll("decorations"),
      client.listAll("charms"),
      client.listAll("monsters"),
    ]);

  return parseGameSnapshot({
    manifest: {
      schemaVersion: 1,
      source: "wilds.mhdb.io",
      mhdbVersion: version,
      locale: "en",
      fetchedAt: new Date().toISOString(),
      counts: {
        skills: 0,
        weapons: 0,
        armor: 0,
        decorations: 0,
        charms: 0,
        monsters: 0,
      },
    },
    skills,
    weapons,
    armor,
    decorations,
    charms,
    monsters,
  });
}

/** Spanish labels only — ids match the English catalog. */
async function fetchSpanishNameMaps(): Promise<LocaleNameMaps> {
  const client = new MhdbClient({ locale: "es" });
  const [skills, weapons, armor, decorations, charms] = await Promise.all([
    client.listAll<NamedRow>("skills"),
    client.listAll<NamedRow>("weapons"),
    client.listAll<NamedRow>("armor"),
    client.listAll<NamedRow>("decorations"),
    client.listAll<NamedRow>("charms"),
  ]);
  return nameMapsFromRows({ skills, weapons, armor, decorations, charms });
}

export async function loadCatalog(options?: {
  forceRefresh?: boolean;
}): Promise<LoadedCatalog> {
  if (!options?.forceRefresh) {
    const cached = await readCachedCatalogBundle();
    if (cached && cached.namesEs.skills.size > 0) {
      const snapshot = GameSnapshotSchema.parse(cached.snapshot);
      return {
        snapshot,
        catalog: toEngineCatalog(snapshot),
        namesEs: cached.namesEs,
        fromCache: true,
      };
    }
  }

  const [snapshot, namesEs] = await Promise.all([
    fetchEnglishSnapshot(),
    fetchSpanishNameMaps(),
  ]);
  await writeCachedCatalogBundle(snapshot, namesEs);
  return {
    snapshot,
    catalog: toEngineCatalog(snapshot),
    namesEs,
    fromCache: false,
  };
}
