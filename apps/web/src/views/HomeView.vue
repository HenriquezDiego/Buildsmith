<script setup lang="ts">
import { onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { DAMAGE_SCORE_ENABLED } from "@buildsmith/engine";
import BuildCard from "../components/BuildCard.vue";
import FarmFirstList from "../components/FarmFirstList.vue";
import ObjectivePanel from "../components/ObjectivePanel.vue";
import PinsPanel from "../components/PinsPanel.vue";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

const { t, locale } = useI18n();
const catalog = useCatalogStore();
const builder = useBuilderStore();

onMounted(async () => {
  builder.loadPinsFromStorage();
  try {
    await catalog.ensureLoaded();
    if (!builder.monsterId && catalog.snapshot?.monsters[0]) {
      builder.monsterId = catalog.snapshot.monsters[0].id;
    }
    // First build without filling forms
    await builder.runOptimize();
  } catch {
    // error surfaced via catalog.error
  }
});

function toggleLocale(): void {
  locale.value = locale.value === "es" ? "en" : "es";
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="space-y-2">
        <h1 class="font-display text-3xl text-bone-100 md:text-4xl">
          {{ t("home.headline") }}
        </h1>
        <p
          v-if="catalog.mhdbVersion"
          class="text-xs text-bone-300"
        >
          {{ t("bow.dataVersion") }}:
          {{ catalog.mhdbVersion }}
          <span v-if="catalog.fromCache">(cache)</span>
        </p>
      </div>
      <button
        type="button"
        class="border border-ink-700 px-3 py-1 text-sm text-bone-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        @click="toggleLocale"
      >
        {{ locale === "es" ? "EN" : "ES" }}
      </button>
    </div>

    <p
      v-if="!DAMAGE_SCORE_ENABLED"
      class="rounded border border-ember-600/40 bg-ink-900/80 px-3 py-2 text-sm text-bone-300"
      role="status"
    >
      {{ t("home.damageDeferred") }}
    </p>
    <p
      class="text-sm text-bone-300"
      role="note"
    >
      {{ t("home.rngNotice") }}
    </p>
    <p class="text-sm text-bone-300">
      {{ t("bow.scoreNotice") }}
    </p>

    <p
      v-if="catalog.loading"
      class="text-bone-100"
      role="status"
    >
      {{ t("bow.loadingData") }}
    </p>
    <p
      v-if="catalog.error"
      class="text-ember-500"
      role="alert"
    >
      {{ catalog.error }}
    </p>
    <p
      v-if="builder.runError"
      class="text-ember-500"
      role="alert"
    >
      {{ builder.runError }}
    </p>

    <ObjectivePanel />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <BuildCard
        :title="t('bow.tierIdeal')"
        :subtitle="t('bow.tierIdealSub')"
        :build="builder.bestIdeal"
      />
      <BuildCard
        :title="t('bow.tierReachable')"
        :subtitle="t('bow.tierReachableSub')"
        :build="builder.bestReachable"
        :badge="t('bow.unverified')"
      />
      <BuildCard
        :title="t('bow.tierPinned')"
        :subtitle="t('bow.tierPinnedSub')"
        :build="builder.bestPinned"
        :empty-hint="t('bow.pinnedEmpty')"
      />
    </div>

    <FarmFirstList />
    <PinsPanel />
  </div>
</template>
