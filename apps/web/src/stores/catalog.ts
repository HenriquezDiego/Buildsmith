import { defineStore } from "pinia";
import { computed, markRaw, ref, shallowRef } from "vue";
import type { GameSnapshot } from "@buildsmith/data";
import type { EquipmentCatalog } from "@buildsmith/engine";
import { loadCatalog } from "../lib/load-catalog";
import {
  emptyNameMaps,
  localizedName,
  type LocaleDisplay,
  type LocaleNameMaps,
  type GameUiLocale,
} from "../lib/locale-names";

export const useCatalogStore = defineStore("catalog", () => {
  // shallow + markRaw: Maps must not be deeply proxied (optimizer walks them heavily).
  const catalog = shallowRef<EquipmentCatalog | null>(null);
  const snapshot = shallowRef<GameSnapshot | null>(null);
  const namesEs = shallowRef<LocaleNameMaps>(emptyNameMaps());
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
      catalog.value = markRaw(loaded.catalog);
      snapshot.value = markRaw(loaded.snapshot);
      namesEs.value = markRaw(loaded.namesEs);
      mhdbVersion.value = loaded.snapshot.manifest.mhdbVersion;
      fromCache.value = loaded.fromCache;
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function localeDisplay(locale: GameUiLocale): LocaleDisplay {
    return { locale, namesEs: namesEs.value };
  }

  function skillLabel(
    locale: GameUiLocale,
    skillId: number,
    english: string,
  ): string {
    return localizedName(localeDisplay(locale), "skills", skillId, english);
  }

  return {
    catalog,
    snapshot,
    namesEs,
    mhdbVersion,
    loading,
    error,
    fromCache,
    ready,
    ensureLoaded,
    localeDisplay,
    skillLabel,
  };
});
