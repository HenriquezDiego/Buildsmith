<script setup lang="ts">
import { computed } from "vue";
import type { ScoredBuild } from "@buildsmith/engine";
import {
  buildEquipmentRows,
  buildGogmaView,
  buildJewelList,
  buildSkillBars,
  buildStatusView,
} from "../lib/loadout-view";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import DecorationSlots from "./DecorationSlots.vue";
import SkillLevelBar from "./SkillLevelBar.vue";

const props = defineProps<{
  title: string;
  subtitle?: string;
  build: ScoredBuild | undefined;
  emptyHint?: string;
  badge?: string;
}>();

const catalog = useCatalogStore();
const builder = useBuilderStore();

const loadoutOpts = computed(() => ({
  assumeTranscendence: builder.assumeTranscendence,
}));

const rows = computed(() => {
  if (!props.build || !catalog.catalog) return [];
  return buildEquipmentRows(props.build, catalog.catalog, loadoutOpts.value);
});

const jewels = computed(() => {
  if (!props.build || !catalog.catalog) return [];
  return buildJewelList(props.build, catalog.catalog, loadoutOpts.value);
});

const skills = computed(() => {
  if (!props.build || !catalog.catalog) {
    return { regular: [], setGroup: [] };
  }
  return buildSkillBars(props.build, catalog.catalog);
});

const status = computed(() => {
  if (!props.build || !catalog.catalog) return null;
  return buildStatusView(props.build, catalog.catalog, catalog.snapshot);
});

const gogma = computed(() => {
  if (!props.build || !catalog.catalog) return null;
  return buildGogmaView(props.build, catalog.catalog);
});

const gogmaOdds = computed(() => {
  const g = props.build?.difficulty?.gogma;
  if (!g) return null;
  return {
    pct: (g.exactPairProbability * 100).toFixed(2),
    expected: Math.round(g.expectedRolls),
    pinned: g.pinned,
    tag: g.attribution.tag,
  };
});
</script>

<template>
  <article class="loadout-panel overflow-hidden rounded-md border border-gold-600/45">
    <header class="flex flex-wrap items-end justify-between gap-2 border-b border-gold-600/35 bg-gradient-to-r from-ink-950 via-ink-900 to-ink-950 px-4 py-3">
      <div>
        <h3 class="font-display text-xl tracking-[0.08em] text-gold-400">
          {{ title }}
        </h3>
        <p
          v-if="subtitle"
          class="mt-0.5 text-xs text-bone-300"
        >
          {{ subtitle }}
        </p>
      </div>
      <div class="flex items-center gap-3 text-xs">
        <span
          v-if="badge"
          class="uppercase tracking-widest text-ember-400"
        >{{ badge }}</span>
        <span
          v-if="build"
          class="text-bone-300"
        >
          {{ $t("loadout.skillScore") }}:
          <strong class="text-bone-50">{{ build.score.toFixed(1) }}</strong>
        </span>
      </div>
    </header>

    <div
      v-if="!build"
      class="px-4 py-10 text-center text-sm text-bone-300"
    >
      {{ emptyHint ?? "—" }}
    </div>

    <div
      v-else
      class="grid grid-cols-1 lg:grid-cols-3"
    >
      <!-- Equipment -->
      <section
        class="border-b border-gold-600/25 p-3 sm:p-4 lg:border-r lg:border-b-0"
        :aria-label="$t('loadout.equipment')"
      >
        <h4 class="mb-2 font-display text-xs tracking-[0.2em] text-gold-400 uppercase">
          {{ $t("loadout.equipment") }}
        </h4>
        <ul>
          <li
            v-for="row in rows"
            :key="row.key"
            class="loadout-equip-row grid grid-cols-[2rem_1fr_auto] items-center gap-2 py-2"
          >
            <span
              class="slot-glyph flex h-8 w-8 items-center justify-center border border-ink-600/80 bg-ink-950/80"
              aria-hidden="true"
              :data-slot="row.key"
            />
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-[0.14em] text-bone-300">
                {{ $t(row.labelKey) }}
              </p>
              <p class="truncate text-sm text-bone-50">
                {{ row.name }}
              </p>
              <template v-if="row.key === 'weapon' && gogma">
                <p class="mt-0.5 truncate text-[10px] text-gold-400">
                  {{ $t("loadout.gogmaSet") }}: {{ gogma.setName }}
                  <span class="text-bone-300">Lv {{ gogma.setLevel }}</span>
                </p>
                <p class="truncate text-[10px] text-gold-400">
                  {{ $t("loadout.gogmaGroup") }}: {{ gogma.groupName }}
                  <span class="text-bone-300">Lv {{ gogma.groupLevel }}</span>
                </p>
                <p class="text-[9px] text-bone-300">
                  {{ $t("loadout.gogmaPieceHint") }}
                </p>
              </template>
              <ul
                v-if="row.jewels.length"
                class="mt-1 space-y-0.5"
              >
                <li
                  v-for="(j, ji) in row.jewels"
                  :key="`${row.key}-${j.id}-${ji}`"
                  class="truncate text-[10px] text-bone-300"
                >
                  <span class="text-gold-500">[{{ j.slot }}]</span>
                  {{ j.name }}
                  <span
                    v-if="j.skillLabel"
                    class="text-bone-300/80"
                  >· {{ j.skillLabel }}</span>
                </li>
              </ul>
            </div>
            <DecorationSlots
              :slots="row.slots"
              :filled="row.filled"
            />
          </li>
        </ul>

        <div
          v-if="jewels.length"
          class="mt-3 border-t border-ink-700/60 pt-3"
        >
          <h5 class="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-500">
            {{ $t("loadout.decorations") }}
            <span class="text-bone-300">({{ jewels.length }})</span>
          </h5>
          <ul class="max-h-40 space-y-0.5 overflow-y-auto text-[11px] text-bone-100">
            <li
              v-for="(j, ji) in jewels"
              :key="`all-${j.id}-${ji}`"
              class="flex justify-between gap-2 border-b border-ink-800/80 py-0.5 last:border-0"
            >
              <span class="min-w-0 truncate">{{ j.name }}</span>
              <span class="shrink-0 text-bone-300">{{ j.skillLabel }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- Skills -->
      <section
        class="border-b border-gold-600/25 p-3 sm:p-4 lg:border-r lg:border-b-0"
        :aria-label="$t('loadout.skills')"
      >
        <h4 class="mb-2 font-display text-xs tracking-[0.2em] text-gold-400 uppercase">
          {{ $t("loadout.skills") }}
        </h4>
        <ul class="space-y-1">
          <li
            v-for="s in skills.regular"
            :key="s.skillId"
            class="grid grid-cols-[1fr_auto_auto] items-center gap-2 border-b border-ink-700/50 py-1.5 last:border-0"
          >
            <span class="truncate text-sm text-bone-50">{{ s.name }}</span>
            <SkillLevelBar
              :level="s.level"
              :max="s.max"
            />
            <span class="w-10 text-right text-xs text-ember-400">Lv {{ s.level }}</span>
          </li>
        </ul>

        <template v-if="skills.setGroup.length">
          <h5 class="mt-4 mb-2 text-[10px] uppercase tracking-[0.18em] text-gold-500">
            {{ $t("loadout.setGroup") }}
          </h5>
          <ul class="space-y-1.5">
            <li
              v-for="s in skills.setGroup"
              :key="s.skillId"
              class="border border-gold-600/20 bg-ink-950/40 px-2 py-1.5"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm text-bone-50">{{ s.name }}</span>
                <span class="text-xs text-gold-400">Lv {{ s.level }}</span>
              </div>
              <p
                v-if="s.setPiecesRequired"
                class="text-[10px] text-bone-300"
              >
                {{ s.setPiecesRequired }}+ {{ $t("loadout.pieces") }}
              </p>
            </li>
          </ul>
        </template>
      </section>

      <!-- Status -->
      <section
        class="p-3 sm:p-4"
        :aria-label="$t('loadout.status')"
      >
        <h4 class="mb-2 font-display text-xs tracking-[0.2em] text-gold-400 uppercase">
          {{ $t("loadout.status") }}
        </h4>

        <div
          v-if="status"
          class="space-y-3 text-sm"
        >
          <div class="space-y-1.5 border border-ink-700/70 bg-ink-950/35 p-2.5">
            <p class="text-[10px] uppercase tracking-[0.16em] text-gold-500">
              {{ $t("loadout.attack") }}
            </p>
            <div class="flex justify-between">
              <span class="text-bone-300">{{ $t("loadout.attackStat") }}</span>
              <span class="tabular-nums text-bone-50">{{ status.attackDisplay ?? "—" }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-bone-300">{{ $t("loadout.affinity") }}</span>
              <span class="tabular-nums text-bone-50">
                {{ status.affinity === null ? "—" : `${status.affinity}%` }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-bone-300">{{ $t("loadout.element") }}</span>
              <span class="tabular-nums text-bone-50">
                <template v-if="status.elementLabel">
                  <span
                    class="resist-icon"
                    :style="{
                      background:
                        status.elementLabel === 'fire'
                          ? '#d45a3a'
                          : status.elementLabel === 'water'
                            ? '#4a8fd4'
                            : status.elementLabel === 'thunder'
                              ? '#d4c34a'
                              : status.elementLabel === 'ice'
                                ? '#7ec8e8'
                                : status.elementLabel === 'dragon'
                                  ? '#9b6ad4'
                                  : '#d4b56a',
                    }"
                  />
                  {{ status.elementLabel }}
                  {{ status.elementDisplay ?? "" }}
                </template>
                <template v-else>—</template>
              </span>
            </div>
            <p class="pt-1 text-[10px] leading-snug text-bone-300">
              {{ $t("loadout.statsNote") }}
            </p>
          </div>

          <div class="space-y-1.5 border border-ink-700/70 bg-ink-950/35 p-2.5">
            <p class="text-[10px] uppercase tracking-[0.16em] text-gold-500">
              {{ $t("loadout.defense") }}
            </p>
            <div class="flex justify-between">
              <span class="text-bone-300">{{ $t("loadout.defenseStat") }}</span>
              <span class="tabular-nums text-bone-50">{{ status.defense ?? "—" }}</span>
            </div>
            <ul
              v-if="status.resists"
              class="mt-2 grid grid-cols-5 gap-1 text-center text-[10px]"
            >
              <li>
                <span class="resist-icon bg-resist-fire" />
                <span class="block text-resist-fire">Fire</span>
                <span class="tabular-nums text-bone-50">{{ status.resists.fire }}</span>
              </li>
              <li>
                <span class="resist-icon bg-resist-water" />
                <span class="block text-resist-water">Water</span>
                <span class="tabular-nums text-bone-50">{{ status.resists.water }}</span>
              </li>
              <li>
                <span class="resist-icon bg-resist-thunder" />
                <span class="block text-resist-thunder">Thun.</span>
                <span class="tabular-nums text-bone-50">{{ status.resists.thunder }}</span>
              </li>
              <li>
                <span class="resist-icon bg-resist-ice" />
                <span class="block text-resist-ice">Ice</span>
                <span class="tabular-nums text-bone-50">{{ status.resists.ice }}</span>
              </li>
              <li>
                <span class="resist-icon bg-resist-dragon" />
                <span class="block text-resist-dragon">Drag.</span>
                <span class="tabular-nums text-bone-50">{{ status.resists.dragon }}</span>
              </li>
            </ul>
          </div>

          <div
            v-if="gogmaOdds || build.difficulty?.usesUnpinnedArtian || build.difficulty?.transcendence.assumed"
            class="space-y-1 border border-ember-500/30 bg-ink-950/70 p-2 text-[11px] text-bone-300"
          >
            <p
              v-if="gogmaOdds"
              class="text-bone-100"
            >
              Gogma ~{{ gogmaOdds.pct }}%
              (≈{{ gogmaOdds.expected }} rolls)
              <span class="text-ember-400">{{ gogmaOdds.tag }}</span>
            </p>
            <p v-if="build.difficulty?.usesUnpinnedArtian">
              {{ $t("bow.artianWarning") }}
            </p>
            <p v-if="build.difficulty?.transcendence.assumed">
              {{ $t("bow.transcendenceUnverified") }}
            </p>
          </div>
        </div>
      </section>
    </div>
  </article>
</template>
