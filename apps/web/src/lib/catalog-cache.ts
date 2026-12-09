import {
  nameMapsFromJson,
  nameMapsToJson,
  type LocaleNameMaps,
  type LocaleNameMapsJson,
} from "./locale-names";

const DB_NAME = "buildsmith";
const STORE = "kv";
/** v2: English snapshot + Spanish name maps (same mhdb ids). */
const CATALOG_KEY = "mhdb-snapshot-v2";

export type CachedCatalogBundle = {
  snapshot: unknown;
  namesEs: LocaleNameMapsJson;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("idb open failed"));
  });
}

export async function readCachedCatalogBundle(): Promise<{
  snapshot: unknown;
  namesEs: LocaleNameMaps;
} | null> {
  const db = await openDb();
  const raw = await new Promise<unknown | null>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(CATALOG_KEY);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error ?? new Error("idb get failed"));
  });
  if (!raw || typeof raw !== "object") return null;
  const bundle = raw as CachedCatalogBundle;
  if (!bundle.snapshot || !bundle.namesEs) return null;
  return {
    snapshot: bundle.snapshot,
    namesEs: nameMapsFromJson(bundle.namesEs),
  };
}

export async function writeCachedCatalogBundle(
  snapshot: unknown,
  namesEs: LocaleNameMaps,
): Promise<void> {
  const db = await openDb();
  const value: CachedCatalogBundle = {
    snapshot,
    namesEs: nameMapsToJson(namesEs),
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, CATALOG_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("idb put failed"));
  });
}

/** @deprecated kept for tests that still import the old helpers */
export async function readCachedSnapshot(): Promise<unknown | null> {
  const bundle = await readCachedCatalogBundle();
  return bundle?.snapshot ?? null;
}

export async function writeCachedSnapshot(value: unknown): Promise<void> {
  // Legacy path: cache EN snapshot without ES names (forces names refetch next load).
  await writeCachedCatalogBundle(value, {
    skills: new Map(),
    weapons: new Map(),
    armor: new Map(),
    decorations: new Map(),
    charms: new Map(),
  });
}

const PINS_KEY = "buildsmith.pins.bow";

export type StoredCharmSlot = {
  size: number;
  kind: "weapon" | "armor";
};

export type StoredPins = {
  charmSkills: Array<{ skillId: number; level: number }>;
  /**
   * Decoration holes (size 1–3 + kind). Older saves may store bare numbers
   * (armor-only) — loaders migrate via normalizeCharmSlotPin.
   */
  charmSlots?: Array<number | StoredCharmSlot>;
  gogmaSetSkillId: number | null;
  gogmaGroupSkillId: number | null;
};

export function readStoredPins(): StoredPins | null {
  try {
    const raw = localStorage.getItem(PINS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredPins;
  } catch {
    return null;
  }
}

export function writeStoredPins(pins: StoredPins): void {
  localStorage.setItem(PINS_KEY, JSON.stringify(pins));
}
