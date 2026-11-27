<script setup lang="ts">
import { computed, watch } from "vue";
import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";
import { ammoSkillOverlayForGogmaFocus } from "@buildsmith/data";
import { useBuilderStore, type ObjectiveMode } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import {
  elementFromMonster,
  wantsElementSkills,
  type ElementKey,
} from "../lib/objectives";
import GameIcon, { weaponIconName } from "./icons/GameIcon.vue";

const builder = useBuilderStore();
const catalog = useCatalogStore();

const orderedPriorities = computed(() => {
  const rows = [...(builder.skillPriority?.priorities ?? [])].sort(
    (a, b) => a.rank - b.rank,
  );
  let ele: ElementKey = builder.element;
  if (
    builder.objectiveMode === "monster" &&
    builder.monsterId !== null &&
    catalog.snapshot
  ) {
    ele = elementFromMonster(catalog.snapshot, builder.monsterId);
  }
  // Raw or LBG/HBG Attack/Affinity Focus: no Crit Element (physical ammo).
  if (!wantsElementSkills(ele, builder.weaponKind, builder.gogmaFocus)) {
    return rows.filter((r) => r.role !== "element");
  }
  return rows;
});

const gogmaFocusOptions: Array<{ id: GogmaFocus; hintKey: string }> = [
  { id: "attack", hintKey: "bow.gogmaFocusAttackHint" },
  { id: "affinity", hintKey: "bow.gogmaFocusAffinityHint" },
  { id: "element", hintKey: "bow.gogmaFocusElementHint" },
];

const focusAmmoOverlay = computed(() =>
  ammoSkillOverlayForGogmaFocus(builder.weaponKind, builder.gogmaFocus),
);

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
  if (mode === "monster") {
    if (builder.monsterId === null && monsters.value[0]) {
      builder.monsterId = monsters.value[0].id;
    }
    builder.syncPartWeights();
  }
  if (mode === "meta" && !builder.metaProfileId && builder.metaProfiles[0]) {
    builder.metaProfileId = builder.metaProfiles[0].id;
  }
}

function setWeapon(kind: WeaponKind): void {
  builder.weaponKind = kind;
  if (builder.objectiveMode === "meta") {
    builder.metaProfileId = builder.metaProfiles[0]?.id ?? null;
  }
  if (builder.objectiveMode === "monster") builder.syncPartWeights();
}

watch(
  () => builder.metaProfiles,
  (profiles) => {
    if (
      builder.objectiveMode === "meta" &&
      profiles.length > 0 &&
      !profiles.some((p) => p.id === builder.metaProfileId)
    ) {
      builder.metaProfileId = profiles[0]?.id ?? null;
    }
  },
);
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

    <div>
      <p class="mb-2 text-sm text-bone-300">
        {{ $t("bow.weapon") }}
      </p>
      <div
        class="flex flex-wrap gap-2"
        role="group"
        :aria-label="$t('bow.weapon')"
      >
        <button
          v-for="plugin in builder.plugins"
          :key="plugin.kind"
          type="button"
          class="inline-flex items-center gap-2 border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          :class="
            builder.weaponKind === plugin.kind
              ? 'border-ember-500 bg-ember-600/20 text-bone-100'
              : 'border-ink-700 text-bone-300'
          "
          @click="setWeapon(plugin.kind)"
        >
          <GameIcon
            :name="weaponIconName(plugin.kind)"
            :size="22"
          />
          <span>
            {{ plugin.label }}
            <span
              v-if="plugin.kind === 'heavy-bowgun'"
              class="ml-1 text-[10px] uppercase text-ember-500"
            >{{ $t("bow.provisional") }}</span>
          </span>
        </button>
      </div>
      <p
        v-if="builder.activePlugin"
        class="mt-2 text-xs text-bone-300"
      >
        {{ builder.activePlugin.notes }}
      </p>
    </div>

    <div
      v-if="builder.skillPriority"
      class="space-y-2 border border-ink-700/80 bg-ink-950/40 p-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="font-display text-sm tracking-wide text-gold-400 uppercase">
          {{ $t("bow.skillPriorityTitle") }}
        </h3>
        <span class="text-[10px] uppercase tracking-widest text-ember-500">
          {{ $t("bow.unverified") }}
          <span
            v-if="builder.skillPriority.attribution.patch"
            class="text-bone-300"
          >· {{ builder.skillPriority.attribution.patch }}</span>
        </span>
      </div>
      <p class="text-xs text-bone-300">
        {{ $t("bow.skillPriorityHint") }}
      </p>
      <ol class="max-h-48 space-y-1 overflow-y-auto text-xs text-bone-100">
        <li
          v-for="row in orderedPriorities"
          :key="`${row.rank}-${row.skillName}`"
          class="flex items-center justify-between gap-2 border-b border-ink-800/80 py-0.5 last:border-0"
        >
          <span class="flex min-w-0 items-center gap-1.5 truncate">
            <span class="text-gold-500">{{ row.rank }}.</span>
            <GameIcon
              name="skill-utility"
              :skill-name="row.skillName"
              :size="16"
            />
            <span class="truncate">
              {{ row.skillName }}
              <span class="text-bone-300/70">· {{ row.role }}</span>
            </span>
          </span>
          <span class="shrink-0 text-bone-300">
            {{ $t("bow.skillPriorityWeight") }} {{ row.weight }}
          </span>
        </li>
      </ol>
    </div>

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
      <button
        type="button"
        class="border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        :class="
          builder.objectiveMode === 'meta'
            ? 'border-ember-500 bg-ember-600/20 text-bone-100'
            : 'border-ink-700 text-bone-300'
        "
        @click="setMode('meta')"
      >
        {{ $t("bow.modeMeta") }}
      </button>
    </div>

    <div
      class="space-y-2 border border-ink-700/80 bg-ink-950/40 p-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="font-display text-sm tracking-wide text-gold-400 uppercase">
          {{ $t("bow.gogmaFocusTitle") }}
        </h3>
        <span class="text-[10px] uppercase tracking-widest text-ember-500">
          {{ $t("bow.unverified") }}
        </span>
      </div>
      <p class="text-xs text-bone-300">
        {{ $t("bow.gogmaFocusHint") }}
      </p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label
          v-for="opt in gogmaFocusOptions"
          :key="opt.id"
          class="flex cursor-pointer flex-col gap-1 border border-ink-700 px-3 py-2 text-sm text-bone-100 has-[:checked]:border-ember-500"
        >
          <span class="flex items-center gap-2">
            <input
              v-model="builder.gogmaFocus"
              type="radio"
              class="accent-ember-500"
              name="gogma-focus"
              :value="opt.id"
            >
            {{ $t(`bow.gogmaFocus.${opt.id}`) }}
          </span>
          <span class="text-[10px] leading-snug text-bone-300">
            {{ $t(opt.hintKey) }}
          </span>
        </label>
      </div>
      <p
        v-if="focusAmmoOverlay.length"
        class="text-[11px] text-bone-300"
      >
        {{ $t("bow.gogmaFocusOverlay") }}
        <span class="text-bone-100">
          {{ focusAmmoOverlay.map((s) => s.skillName).join(" · ") }}
        </span>
      </p>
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

    <div
      v-else-if="builder.objectiveMode === 'monster'"
      class="space-y-3"
    >
      <label class="block text-sm text-bone-300">
        {{ $t("bow.monster") }}
        <select
          v-model.number="builder.monsterId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          @change="builder.syncPartWeights()"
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
      <p class="text-xs text-bone-300">
        {{ $t("bow.monsterHint") }}
      </p>
      <div
        v-if="builder.partWeights.length"
        class="max-h-40 space-y-1 overflow-y-auto border border-ink-700 p-2 text-xs"
      >
        <p class="text-bone-300">
          {{ $t("bow.partWeights") }}
          ({{ builder.activePlugin?.damageType ?? "pierce" }})
        </p>
        <div
          v-for="pw in builder.partWeights"
          :key="pw.partKind"
          class="flex items-center justify-between gap-2 text-bone-100"
        >
          <span class="truncate">{{ pw.partKind }}</span>
          <input
            v-model.number="pw.weight"
            type="number"
            min="0"
            max="1"
            step="0.05"
            class="w-20 border border-ink-700 bg-ink-950 px-1 py-0.5"
          >
        </div>
      </div>
    </div>

    <div
      v-else
      class="space-y-2"
    >
      <label class="block text-sm text-bone-300">
        {{ $t("bow.metaProfile") }}
        <select
          v-model="builder.metaProfileId"
          class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
        >
          <option
            v-for="p in builder.metaProfiles"
            :key="p.id"
            :value="p.id"
          >
            {{ p.name }}
          </option>
        </select>
      </label>
      <p class="text-xs text-ember-500">
        {{ $t("bow.metaUnverified") }}
      </p>
    </div>

    <label class="flex cursor-pointer items-start gap-2 text-sm text-bone-300">
      <input
        v-model="builder.assumeTranscendence"
        type="checkbox"
        class="mt-1 accent-ember-500"
      >
      <span>
        {{ $t("bow.assumeTranscendence") }}
        <span class="block text-xs text-ember-500">{{ $t("bow.assumeTranscendenceHint") }}</span>
      </span>
    </label>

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
