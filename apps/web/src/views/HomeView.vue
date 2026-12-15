<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { DAMAGE_SCORE_ENABLED } from "@buildsmith/engine";
import FarmFirstList from "../components/FarmFirstList.vue";
import HunterLoadoutPanel from "../components/HunterLoadoutPanel.vue";
import ObjectivePanel from "../components/ObjectivePanel.vue";
import { writeStoredLocale, type GameUiLocale } from "../lib/locale-names";
import {
  decodeShareBuild,
  encodeShareBuild,
  SHARE_QUERY_KEY,
} from "../lib/share-build";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const builder = useBuilderStore();

const shareInvalid = ref(false);
const openedFromShare = ref(false);
const sharedDataVersion = ref<string | null>(null);
const copyState = ref<"idle" | "copied" | "failed">("idle");
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const dataMismatch = computed(
  () =>
    openedFromShare.value &&
    sharedDataVersion.value !== null &&
    catalog.mhdbVersion !== null &&
    sharedDataVersion.value !== catalog.mhdbVersion,
);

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

onMounted(async () => {
  builder.loadPinsFromStorage();
  const token = route.query[SHARE_QUERY_KEY];
  const shared = typeof token === "string" ? decodeShareBuild(token) : null;
  try {
    await catalog.ensureLoaded();
    if (typeof token === "string") {
      if (shared) {
        await builder.applySharedBuild(shared);
        openedFromShare.value = true;
        sharedDataVersion.value = shared.dataVersion ?? null;
      } else {
        shareInvalid.value = true;
      }
    }
    await builder.runOptimize();
  } catch {
    // catalog.error / builder.runError
  }
});

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer);
});

function flashCopy(state: "copied" | "failed"): void {
  copyState.value = state;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyState.value = "idle";
  }, 2200);
}

async function copyShareLink(): Promise<void> {
  const token = encodeShareBuild(builder.shareSnapshot(catalog.mhdbVersion));
  const url = new URL(window.location.href);
  url.searchParams.set(SHARE_QUERY_KEY, token);
  await router.replace({ name: "home", query: { [SHARE_QUERY_KEY]: token } });
  try {
    await navigator.clipboard.writeText(url.toString());
    flashCopy("copied");
  } catch {
    flashCopy("failed");
  }
}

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
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="border border-gold-600/40 px-3 py-1 text-xs tracking-widest text-gold-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          @click="copyShareLink"
        >
          {{ copyState === "copied" ? t("share.copied") : t("share.copy") }}
        </button>
        <button
          type="button"
          class="border border-gold-600/40 px-3 py-1 text-xs tracking-widest text-gold-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          @click="toggleLocale"
        >
          {{ locale === "es" ? "EN" : "ES" }}
        </button>
      </div>
    </div>

    <p
      v-if="copyState === 'failed'"
      class="text-xs text-ember-400"
      role="status"
    >
      {{ t("share.failed") }}
    </p>
    <p
      v-if="shareInvalid"
      class="border border-ember-500/35 bg-ink-900/70 px-3 py-2 text-sm text-ember-400"
      role="alert"
    >
      {{ t("share.invalid") }}
    </p>
    <p
      v-else-if="dataMismatch"
      class="border border-gold-600/40 bg-ink-900/70 px-3 py-2 text-sm text-bone-100"
      role="status"
    >
      {{
        t("share.dataMismatch", {
          shared: sharedDataVersion,
          current: catalog.mhdbVersion,
        })
      }}
    </p>
    <p
      v-else-if="openedFromShare"
      class="border border-gold-600/40 bg-ink-900/70 px-3 py-2 text-sm text-bone-100"
      role="status"
    >
      {{ t("share.opened") }}
    </p>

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
