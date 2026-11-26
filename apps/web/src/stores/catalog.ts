import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { GameSnapshot } from "@buildsmith/data";
import type { EquipmentCatalog } from "@buildsmith/engine";
import { loadCatalog } from "../lib/load-catalog";

export const useCatalogStore = defineStore("catalog", () => {
  const catalog = ref<EquipmentCatalog | null>(null);
  const snapshot = ref<GameSnapshot | null>(null);
  const mhdbVersion = ref<string | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const fromCache = ref(false);

  const ready = computed(() => catalog.value !== null && snapshot.value !== null);

  async function ensureLoaded(forceRefresh = false): Promise<void> {
    if (ready.value && !forceRefresh) return;
    loading.value = true;
    error.value = null;
    try {
      const loaded = await loadCatalog({ forceRefresh });
      catalog.value = loaded.catalog;
      snapshot.value = loaded.snapshot;
      mhdbVersion.value = loaded.snapshot.manifest.mhdbVersion;
      fromCache.value = loaded.fromCache;
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return {
    catalog,
    snapshot,
    mhdbVersion,
    loading,
    error,
    fromCache,
    ready,
    ensureLoaded,
  };
});
