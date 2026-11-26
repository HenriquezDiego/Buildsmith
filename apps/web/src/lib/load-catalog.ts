import {
  GameSnapshotSchema,
  MhdbClient,
  parseGameSnapshot,
  toEngineCatalog,
  type GameSnapshot,
} from "@buildsmith/data";
import type { EquipmentCatalog } from "@buildsmith/engine";
import { readCachedSnapshot, writeCachedSnapshot } from "./catalog-cache";

export type LoadedCatalog = {
  catalog: EquipmentCatalog;
  snapshot: GameSnapshot;
  fromCache: boolean;
};

async function fetchSnapshot(): Promise<GameSnapshot> {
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

export async function loadCatalog(options?: {
  forceRefresh?: boolean;
}): Promise<LoadedCatalog> {
  if (!options?.forceRefresh) {
    const cached = await readCachedSnapshot();
    if (cached) {
      const snapshot = GameSnapshotSchema.parse(cached);
      return {
        snapshot,
        catalog: toEngineCatalog(snapshot),
        fromCache: true,
      };
    }
  }

  const snapshot = await fetchSnapshot();
  await writeCachedSnapshot(snapshot);
  return {
    snapshot,
    catalog: toEngineCatalog(snapshot),
    fromCache: false,
  };
}
