<script setup lang="ts">
import { computed } from "vue";
import { useBuilderStore, type ObjectiveMode } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import type { ElementKey } from "../lib/objectives";

const builder = useBuilderStore();
const catalog = useCatalogStore();

const monsters = computed(() =>
  (catalog.snapshot?.monsters ?? [])
    .map((m) => ({ id: m.id, name: m.name }))
    .sort((a, b) => a.name.localeCompare(b.name)),
);

const elements: Array<{ id: ElementKey; label: string }> = [
  { id: "fire", label: "Fire" },
  { id: "water", label: "Water" },
  { id: "thunder", label: "Thunder" },
  { id: "ice", label: "Ice" },
  { id: "dragon", label: "Dragon" },
  { id: "raw", label: "Raw" },
];

function setMode(mode: ObjectiveMode): void {
  builder.objectiveMode = mode;
  if (mode === "monster" && builder.monsterId === null && monsters.value[0]) {
    builder.monsterId = monsters.value[0].id;
  }
}
</script>

<template>
  <section
    class="space-y-4 rounded border border-ink-700/90 bg-ink-900/50 p-4"
    aria-labelledby="objective-heading"
  >
    <h2
      id="objective-heading"
      class="font-display text-2xl text-bone-100"
    >
      {{ $t("bow.objectiveTitle") }}
    </h2>
    <p class="text-sm text-bone-300">
      {{ $t("bow.weaponFixed") }}
    </p>

    <div
      class="flex flex-wrap gap-2"
      role="group"
      :aria-label="$t('bow.objectiveMode')"
    >
      <button
        type="button"
        class="border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        :class="
          builder.objectiveMode === 'element'
            ? 'border-ember-500 bg-ember-600/20 text-bone-100'
            : 'border-ink-700 text-bone-300'
        "
        @click="setMode('element')"
      >
        {{ $t("bow.modeElement") }}
      </button>
      <button
        type="button"
        class="border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        :class="
          builder.objectiveMode === 'monster'
            ? 'border-ember-500 bg-ember-600/20 text-bone-100'
            : 'border-ink-700 text-bone-300'
        "
        @click="setMode('monster')"
      >
        {{ $t("bow.modeMonster") }}
      </button>
    </div>

    <div
      v-if="builder.objectiveMode === 'element'"
      class="grid grid-cols-2 gap-2 sm:grid-cols-3"
    >
      <label
        v-for="el in elements"
        :key="el.id"
        class="flex cursor-pointer items-center gap-2 border border-ink-700 px-3 py-2 text-sm text-bone-100 has-[:checked]:border-ember-500"
      >
        <input
          v-model="builder.element"
          type="radio"
          class="accent-ember-500"
          name="element"
          :value="el.id"
        >
        {{ el.label }}
      </label>
    </div>

    <div v-else>
      <label class="block text-sm text-bone-300">
        {{ $t("bow.monster") }}
        <select
          v-model.number="builder.monsterId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        >
          <option
            v-for="m in monsters"
            :key="m.id"
            :value="m.id"
          >
            {{ m.name }}
          </option>
        </select>
      </label>
      <p class="mt-2 text-xs text-bone-300">
        {{ $t("bow.monsterHint") }}
      </p>
    </div>

    <button
      type="button"
      class="w-full border border-ember-500 bg-ember-600/30 px-4 py-3 font-semibold text-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 disabled:opacity-50"
      :disabled="builder.running || !catalog.ready"
      @click="builder.runOptimize()"
    >
      {{ builder.running ? $t("bow.running") : $t("bow.optimize") }}
    </button>
  </section>
</template>
