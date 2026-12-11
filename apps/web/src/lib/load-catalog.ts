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
  emptyNameMaps,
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

type CachedBundle = {
  snapshot: unknown;
  namesEs: LocaleNameMaps;
};

/** Dev middleware path — see vite-plugin-offline-mhdb.ts */
const OFFLINE_SNAPSHOT_URL = "/__buildsmith/offline-snapshot.json";

/** mhdb often hangs on Cloudflare 522 — fail fast and use cache/offline. */
const MHDB_FETCH_TIMEOUT_MS = 8_000;

function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), MHDB_FETCH_TIMEOUT_MS);
  return fetch(input, { ...init, signal: ctrl.signal }).finally(() =>
    clearTimeout(timer),
  );
}

function mhdbClient(locale: "en" | "es"): MhdbClient {
  return new MhdbClient({ locale, fetchImpl: fetchWithTimeout });
}

async function fetchEnglishSnapshot(): Promise<GameSnapshot> {
  const client = mhdbClient("en");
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
  const client = mhdbClient("es");
  const [skills, weapons, armor, decorations, charms] = await Promise.all([
    client.listAll<NamedRow>("skills"),
    client.listAll<NamedRow>("weapons"),
    client.listAll<NamedRow>("armor"),
    client.listAll<NamedRow>("decorations"),
    client.listAll<NamedRow>("charms"),
  ]);
  return nameMapsFromRows({ skills, weapons, armor, decorations, charms });
}

/**
 * Last resort in `pnpm dev`: local gitignored ingest under `.cache/mhdb`.
 * Populates IndexedDB so subsequent loads work offline.
 */
async function fetchOfflineDevSnapshot(): Promise<GameSnapshot | null> {
  try {
    const res = await fetch(OFFLINE_SNAPSHOT_URL);
    if (!res.ok) return null;
    return GameSnapshotSchema.parse(await res.json());
  } catch {
    return null;
  }
}

function fromCachedBundle(cached: CachedBundle): LoadedCatalog | null {
  try {
    const snapshot = GameSnapshotSchema.parse(cached.snapshot);
    return {
      snapshot,
      catalog: toEngineCatalog(snapshot),
      namesEs:
        cached.namesEs.skills.size > 0 ? cached.namesEs : emptyNameMaps(),
      fromCache: true,
    };
  } catch {
    return null;
  }
}

async function loadedFromOfflineFile(): Promise<LoadedCatalog | null> {
  const snapshot = await fetchOfflineDevSnapshot();
  if (!snapshot) return null;
  const namesEs = emptyNameMaps();
  await writeCachedCatalogBundle(snapshot, namesEs);
  return {
    snapshot,
    catalog: toEngineCatalog(snapshot),
    namesEs,
    fromCache: true,
  };
}

export async function loadCatalog(options?: {
  forceRefresh?: boolean;
}): Promise<LoadedCatalog> {
  const cached = await readCachedCatalogBundle();

  // Prefer any valid English snapshot in IndexedDB — Spanish names are optional.
  if (!options?.forceRefresh && cached) {
    const hit = fromCachedBundle(cached);
    if (hit) return hit;
  }

  try {
    const snapshot = await fetchEnglishSnapshot();
    let namesEs = emptyNameMaps();
    try {
      namesEs = await fetchSpanishNameMaps();
    } catch {
      // ES labels are best-effort; English catalog is enough to pin/optimize.
    }
    await writeCachedCatalogBundle(snapshot, namesEs);
    return {
      snapshot,
      catalog: toEngineCatalog(snapshot),
      namesEs,
      fromCache: false,
    };
  } catch (err) {
    if (cached) {
      const hit = fromCachedBundle(cached);
      if (hit) return hit;
    }
    const offline = await loadedFromOfflineFile();
    if (offline) return offline;

    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(
      `mhdb unreachable (${detail}). No browser cache and no local .cache/mhdb snapshot.`,
    );
  }
}
