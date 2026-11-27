<script setup lang="ts">
import { computed, ref } from "vue";
import { GOGMA_RNG_PROFILE } from "@buildsmith/data";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

/** Open by default — only mounted in "Con lo que tengo" mode. */
const open = ref(true);
const builder = useBuilderStore();
const catalog = useCatalogStore();

const exclude = GOGMA_RNG_PROFILE.excludeNameSubstrings.map((s) =>
  s.toLowerCase(),
);

function isExcluded(name: string): boolean {
  const n = name.toLowerCase();
  return exclude.some((x) => n.includes(x));
}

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
    .filter((s) => s.kind === "set" && !isExcluded(s.name))
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const groupSkills = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "group" && !isExcluded(s.name))
    .map((s) => ({ id: s.id, name: s.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

/** Empty-string sentinel — Vue select + null + .number is unreliable. */
const charmModel = computed({
  get: () =>
    builder.pinCharmSkillId === null ? "" : String(builder.pinCharmSkillId),
  set: (v: string) => {
    builder.pinCharmSkillId = v === "" ? null : Number(v);
  },
});

const setModel = computed({
  get: () =>
    builder.pinGogmaSetId === null ? "" : String(builder.pinGogmaSetId),
  set: (v: string) => {
    builder.pinGogmaSetId = v === "" ? null : Number(v);
  },
});

const groupModel = computed({
  get: () =>
    builder.pinGogmaGroupId === null ? "" : String(builder.pinGogmaGroupId),
  set: (v: string) => {
    builder.pinGogmaGroupId = v === "" ? null : Number(v);
  },
});

async function onChange(): Promise<void> {
  builder.persistPins();
  await builder.runOptimize();
}

async function clearPins(): Promise<void> {
  builder.pinCharmSkillId = null;
  builder.pinGogmaSetId = null;
  builder.pinGogmaGroupId = null;
  builder.persistPins();
  await builder.runOptimize();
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
          v-model="charmModel"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
          <option value="">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in skillOptions"
            :key="s.id"
            :value="String(s.id)"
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
          v-model="setModel"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          @change="onChange"
        >
          <option value="">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in setSkills"
            :key="s.id"
            :value="String(s.id)"
          >
            {{ s.name }}
          </option>
        </select>
      </label>

      <label class="block text-sm text-bone-300">
        {{ $t("bow.pinGogmaGroup") }}
        <select
          v-model="groupModel"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
          :class="builder.gogmaPinIncomplete ? 'border-ember-500' : ''"
          @change="onChange"
        >
          <option value="">
            {{ $t("bow.none") }}
          </option>
          <option
            v-for="s in groupSkills"
            :key="s.id"
            :value="String(s.id)"
          >
            {{ s.name }}
          </option>
        </select>
      </label>

      <p
        v-if="builder.gogmaPinIncomplete"
        class="text-sm text-ember-400"
        role="alert"
      >
        {{ $t("bow.gogmaPinIncomplete") }}
      </p>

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
