<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { DAMAGE_SCORE_ENABLED } from "@buildsmith/engine";
import FarmFirstList from "../components/FarmFirstList.vue";
import HunterLoadoutPanel from "../components/HunterLoadoutPanel.vue";
import ObjectivePanel from "../components/ObjectivePanel.vue";
import { writeStoredLocale, type GameUiLocale } from "../lib/locale-names";
import { findSkillIdByName } from "../lib/objectives";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

const { t, locale } = useI18n();
const catalog = useCatalogStore();
const builder = useBuilderStore();

const loadoutMeta = computed(() => {
  if (builder.buildMode === "ideal") {
    return {
      title: t("bow.tierIdeal"),
      subtitle: t("bow.tierIdealSub"),
      badge: t("bow.unverified"),
      emptyHint: undefined as string | undefined,
    };
  }
  if (builder.buildMode === "reachable") {
    return {
      title: t("bow.tierReachable"),
      subtitle: t("bow.tierReachableSub"),
      badge: t("bow.unverified"),
      emptyHint: undefined as string | undefined,
    };
  }
  return {
    title: t("bow.tierPinned"),
    subtitle: t("bow.tierPinnedSub"),
    badge: undefined as string | undefined,
    emptyHint: t("bow.pinnedEmpty"),
  };
});

function skillLabel(englishName: string): string {
  if (locale.value !== "es" || !catalog.catalog) return englishName;
  const id = findSkillIdByName(catalog.catalog, englishName);
  if (id === undefined) return englishName;
  return catalog.skillLabel("es" as GameUiLocale, id, englishName);
}

onMounted(async () => {
  builder.loadPinsFromStorage();
  try {
    await catalog.ensureLoaded();
    // Default mode is ideal — calculate one case only.
    await builder.runOptimize();
  } catch {
    // catalog.error / builder.runError
  }
});

function toggleLocale(): void {
  const next: GameUiLocale = locale.value === "es" ? "en" : "es";
  locale.value = next;
  writeStoredLocale(next);
}
</script>

<template>
  <div class="relative space-y-5">
    <div
      v-if="catalog.loading || builder.running"
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/75 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
    >
      <div class="border border-gold-600/50 bg-ink-900 px-8 py-6 text-center shadow-lg">
        <div
          class="mx-auto mb-3 h-8 w-8 animate-spin border-2 border-gold-400 border-t-transparent"
          aria-hidden="true"
        />
        <p class="font-display text-sm tracking-widest text-gold-400 uppercase">
          {{ catalog.loading ? t("bow.loadingData") : t("bow.running") }}
        </p>
        <p class="mt-1 text-xs text-bone-300">
          {{ t("bow.runningHint") }}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <p
        v-if="catalog.mhdbVersion"
        class="text-[11px] text-bone-300"
      >
        <span class="sr-only">{{ t("home.headline") }}</span>
        {{ t("bow.dataVersion") }}:
        {{ catalog.mhdbVersion }}
        <span v-if="catalog.fromCache">(cache)</span>
      </p>
      <button
        type="button"
        class="border border-gold-600/40 px-3 py-1 text-xs tracking-widest text-gold-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
        @click="toggleLocale"
      >
        {{ locale === "es" ? "EN" : "ES" }}
      </button>
    </div>

    <div class="space-y-2 text-sm text-bone-300">
      <p
        v-if="!DAMAGE_SCORE_ENABLED"
        class="border border-ember-500/35 bg-ink-900/70 px-3 py-2"
        role="status"
      >
        {{ t("home.damageDeferred") }}
      </p>
      <p role="note">
        {{ t("home.rngNotice") }}
      </p>
      <p>{{ t("bow.scoreNotice") }}</p>
    </div>

    <p
      v-if="catalog.loading"
      class="text-bone-50"
      role="status"
    >
      {{ t("bow.loadingData") }}
    </p>
    <p
      v-if="catalog.error"
      class="text-ember-400"
      role="alert"
    >
      {{ catalog.error }}
      <button
        type="button"
        class="ml-2 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        @click="catalog.ensureLoaded(true)"
      >
        {{ t("bow.retry") }}
      </button>
    </p>
    <p
      v-if="builder.runError"
      class="text-ember-400"
      role="alert"
    >
      {{ builder.runError }}
    </p>

    <ObjectivePanel />

    <p
      v-if="builder.unmetRequirements.length"
      class="rounded-sm border border-ember-500/50 bg-ember-500/10 px-3 py-2 text-sm text-ember-400"
      role="alert"
    >
      <span class="font-semibold">{{ t("home.unmetTitle") }}</span>
      <template
        v-for="u in builder.unmetRequirements"
        :key="u.skillName"
      >
        <br>
        {{ t("home.unmetItem", { skill: skillLabel(u.skillName), got: u.got, required: u.required }) }}
      </template>
    </p>

    <HunterLoadoutPanel
      :title="loadoutMeta.title"
      :subtitle="loadoutMeta.subtitle"
      :build="builder.bestBuild"
      v-bind="{
        ...(loadoutMeta.badge ? { badge: loadoutMeta.badge } : {}),
        ...(loadoutMeta.emptyHint ? { emptyHint: loadoutMeta.emptyHint } : {}),
      }"
    />

    <FarmFirstList v-if="builder.buildMode === 'pinned' && builder.hasPins" />
  </div>
</template>
