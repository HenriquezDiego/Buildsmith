<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { VueDraggable } from "vue-draggable-plus";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import { findSkillIdByName } from "../lib/objectives";
import { addableSkillNames, maxLevelByName } from "../lib/priority-edit";
import type { CustomPriorityRow } from "../lib/priority-edit";
import type { GameUiLocale } from "../lib/locale-names";
import GameIcon from "./icons/GameIcon.vue";

const builder = useBuilderStore();
const catalog = useCatalogStore();
const { locale } = useI18n();

const MAX_SUGGESTIONS = 8;

function skillLabel(englishName: string): string {
  if (locale.value !== "es" || !catalog.catalog) return englishName;
  const id = findSkillIdByName(catalog.catalog, englishName);
  if (id === undefined) return englishName;
  return catalog.skillLabel("es" as GameUiLocale, id, englishName);
}

/** Two-way bridge for the drag-and-drop list (order is the only thing it edits). */
const rows = computed<CustomPriorityRow[]>({
  get: () => builder.activeCustomList?.rows ?? [],
  set: (next) => builder.reorderCustomRows(next.map((r) => r.skillName)),
});

function maxLevel(name: string): number {
  return catalog.catalog ? (maxLevelByName(catalog.catalog, name) ?? 1) : 1;
}

function move(index: number, delta: number): void {
  builder.moveCustomRow(index, index + delta);
}

const query = ref("");
const suggestions = computed(() => {
  const list = builder.activeCustomList;
  if (!catalog.catalog || !list) return [];
  const q = query.value.trim().toLowerCase();
  if (q.length === 0) return [];
  return addableSkillNames(catalog.catalog, list)
    .map((name) => ({ name, label: skillLabel(name) }))
    .filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.label.toLowerCase().includes(q),
    )
    .slice(0, MAX_SUGGESTIONS);
});

function add(name: string): void {
  builder.addCustomRow(name);
  query.value = "";
}

const deviations = computed(() => builder.priorityDeviations);
</script>

<template>
  <div class="space-y-2">
    <label class="flex cursor-pointer items-center gap-2.5 text-sm text-bone-100">
      <input
        type="checkbox"
        role="switch"
        class="peer sr-only"
        :checked="builder.advancedPriority"
        @change="builder.setAdvancedPriority(($event.target as HTMLInputElement).checked)"
      >
      <span
        class="relative h-5 w-9 shrink-0 rounded-full border border-ink-600 bg-ink-800 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-3.5 after:w-3.5 after:rounded-full after:bg-bone-300 after:transition-transform after:content-[''] peer-checked:border-ember-500 peer-checked:bg-ember-500/40 peer-checked:after:translate-x-4 peer-checked:after:bg-ember-400 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ember-400"
        aria-hidden="true"
      />
      <span>{{ $t("priority.advancedSwitch") }}</span>
    </label>

    <div
      v-if="builder.advancedPriority && builder.activeCustomList"
      class="space-y-2 border border-ember-500/35 bg-ember-500/5 p-2.5"
    >
      <p class="text-xs text-bone-300">
        {{ $t("priority.advancedHint") }}
      </p>

      <p
        v-if="deviations.length"
        class="rounded-sm border border-gold-600/40 bg-gold-600/10 px-2 py-1.5 text-[11px] leading-snug text-gold-400"
        role="note"
      >
        <span class="font-semibold">{{ $t("priority.deviationTitle") }}</span>
        <template
          v-for="d in deviations"
          :key="d.skillName"
        >
          <br>
          {{
            d.kind === "removed"
              ? $t("priority.deviationRemoved", { skill: skillLabel(d.skillName) })
              : $t("priority.deviationLowered", { skill: skillLabel(d.skillName), level: d.baseLevel })
          }}
        </template>
      </p>

      <VueDraggable
        v-model="rows"
        tag="ol"
        :animation="150"
        handle=".priority-drag-handle"
        class="space-y-1"
      >
        <li
          v-for="(row, i) in rows"
          :key="row.skillName"
          class="flex items-center gap-1.5 border border-ink-700/70 bg-ink-950/60 px-1.5 py-1 text-xs text-bone-100"
        >
          <span
            class="priority-drag-handle cursor-grab select-none px-1 text-bone-300"
            :title="$t('priority.dragHint')"
            aria-hidden="true"
          >⋮⋮</span>
          <span class="w-5 shrink-0 tabular-nums text-gold-500">{{ i + 1 }}.</span>
          <GameIcon
            name="skill-utility"
            :skill-name="row.skillName"
            :size="16"
          />
          <span class="min-w-0 flex-1 truncate">{{ skillLabel(row.skillName) }}</span>

          <span class="flex items-center gap-1">
            <button
              type="button"
              class="h-6 w-6 border border-ink-700/80 text-bone-100 disabled:opacity-30"
              :disabled="row.level <= 1"
              :aria-label="$t('priority.levelDown', { skill: skillLabel(row.skillName) })"
              @click="builder.setCustomLevel(row.skillName, row.level - 1)"
            >−</button>
            <span
              class="w-12 text-center tabular-nums text-ember-400"
              :title="$t('priority.levelHint', { max: maxLevel(row.skillName) })"
            >{{ row.level }}/{{ maxLevel(row.skillName) }}</span>
            <button
              type="button"
              class="h-6 w-6 border border-ink-700/80 text-bone-100 disabled:opacity-30"
              :disabled="row.level >= maxLevel(row.skillName)"
              :aria-label="$t('priority.levelUp', { skill: skillLabel(row.skillName) })"
              @click="builder.setCustomLevel(row.skillName, row.level + 1)"
            >+</button>
          </span>

          <span class="flex items-center gap-1">
            <button
              type="button"
              class="h-6 w-6 border border-ink-700/80 text-bone-100 disabled:opacity-30"
              :disabled="i === 0"
              :aria-label="$t('priority.moveUp', { skill: skillLabel(row.skillName) })"
              @click="move(i, -1)"
            >↑</button>
            <button
              type="button"
              class="h-6 w-6 border border-ink-700/80 text-bone-100 disabled:opacity-30"
              :disabled="i === rows.length - 1"
              :aria-label="$t('priority.moveDown', { skill: skillLabel(row.skillName) })"
              @click="move(i, 1)"
            >↓</button>
            <button
              type="button"
              class="h-6 w-6 border border-ember-500/50 text-ember-400"
              :aria-label="$t('priority.remove', { skill: skillLabel(row.skillName) })"
              @click="builder.removeCustomRow(row.skillName)"
            >×</button>
          </span>
        </li>
      </VueDraggable>

      <p
        v-if="rows.length === 0"
        class="text-xs text-bone-300"
      >
        {{ $t("priority.empty") }}
      </p>

      <div class="relative">
        <input
          v-model="query"
          type="search"
          class="w-full border border-ink-700/80 bg-ink-950/70 px-2 py-1.5 text-xs text-bone-100 placeholder:text-bone-300/70"
          :placeholder="$t('priority.addPlaceholder')"
          :aria-label="$t('priority.addPlaceholder')"
        >
        <ul
          v-if="suggestions.length"
          class="mt-1 divide-y divide-ink-700/60 border border-ink-700/80 bg-ink-950 text-xs"
        >
          <li
            v-for="s in suggestions"
            :key="s.name"
          >
            <button
              type="button"
              class="flex w-full items-center gap-1.5 px-2 py-1 text-left text-bone-100 hover:bg-ember-500/10"
              @click="add(s.name)"
            >
              <GameIcon
                name="skill-utility"
                :skill-name="s.name"
                :size="14"
              />
              <span>{{ s.label }}</span>
              <span class="ml-auto text-bone-300">{{ $t("priority.addAction") }}</span>
            </button>
          </li>
        </ul>
      </div>

      <button
        type="button"
        class="border border-ink-700/80 px-2 py-1 text-xs text-bone-100 hover:border-ember-500/60"
        @click="builder.restoreCustomList()"
      >
        {{ $t("priority.restore") }}
      </button>
    </div>
  </div>
</template>
