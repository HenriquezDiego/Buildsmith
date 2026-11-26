<script setup lang="ts">
import { computed, ref } from "vue";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

const open = ref(false);
const builder = useBuilderStore();
const catalog = useCatalogStore();

const skillOptions = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "weapon" || s.kind === "armor")
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const setSkills = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "set")
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const groupSkills = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "group")
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

function onChange(): void {
  builder.persistPins();
}

function clearPins(): void {
  builder.pinCharmSkillId = null;
  builder.pinGogmaSetId = null;
  builder.pinGogmaGroupId = null;
  builder.persistPins();
}
</script>

<template>
  <section class="rounded border border-ink-700/90 bg-ink-900/40">
    <button
      type="button"
      class="flex w-full items-center justify-between px-4 py-3 text-left text-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="font-display text-lg">{{ $t("bow.pinsTitle") }}</span>
      <span class="text-sm text-bone-300">{{ open ? "−" : "+" }}</span>
    </button>

    <div
      v-show="open"
      class="space-y-4 border-t border-ink-700 px-4 py-4"
    >
      <p class="text-sm text-bone-300">
        {{ $t("bow.pinsHint") }}
      </p>

      <label class="block text-sm text-bone-300">
        {{ $t("bow.pinCharmSkill") }}
        <select
          v-model.number="builder.pinCharmSkillId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
          <option :value="null">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in skillOptions"
            :key="s.id"
            :value="s.id"
          >
            {{ s.name }}
          </option>
        </select>
      </label>

      <label
        v-if="builder.pinCharmSkillId !== null"
        class="block text-sm text-bone-300"
      >
        {{ $t("bow.pinCharmLevel") }}
        <input
          v-model.number="builder.pinCharmLevel"
          type="number"
          min="1"
          max="5"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
      </label>

      <label class="block text-sm text-bone-300">
        {{ $t("bow.pinGogmaSet") }}
        <select
          v-model.number="builder.pinGogmaSetId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
          <option :value="null">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in setSkills"
            :key="s.id"
            :value="s.id"
          >
            {{ s.name }}
          </option>
        </select>
      </label>

      <label class="block text-sm text-bone-300">
        {{ $t("bow.pinGogmaGroup") }}
        <select
          v-model.number="builder.pinGogmaGroupId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
          <option :value="null">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in groupSkills"
            :key="s.id"
            :value="s.id"
          >
            {{ s.name }}
          </option>
        </select>
      </label>

      <button
        type="button"
        class="text-sm text-ember-500 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        @click="clearPins"
      >
        {{ $t("bow.clearPins") }}
      </button>
    </div>
  </section>
</template>
