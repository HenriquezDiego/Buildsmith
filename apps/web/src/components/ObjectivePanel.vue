<script setup lang="ts">
import { computed } from "vue";
import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";
import {
  ammoSkillOverlayForGogmaFocus,
  gunlanceShellForFocus,
  HBG_SPECIAL_AMMO_OPTIONS,
  HBG_SPECIAL_AMMO_SKILL_NAMES,
  hbgSpecialAmmoOverlay,
  type HbgSpecialAmmo,
} from "@buildsmith/data";
import {
  useBuilderStore,
  type BuildMode,
} from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import {
  wantsElementSkills,
  type ElementKey,
} from "../lib/objectives";
import GameIcon, { weaponIconName } from "./icons/GameIcon.vue";
import PinsPanel from "./PinsPanel.vue";

const builder = useBuilderStore();
const catalog = useCatalogStore();

const orderedPriorities = computed(() => {
  let rows = [...(builder.skillPriority?.priorities ?? [])].sort(
    (a, b) => a.rank - b.rank,
  );
  if (
    !wantsElementSkills(
      builder.element,
      builder.weaponKind,
      builder.gogmaFocus,
    )
  ) {
    rows = rows.filter((r) => r.role !== "element");
  }
  if (
    builder.weaponKind === "heavy-bowgun" &&
    builder.hbgSpecialAmmo === "none"
  ) {
    rows = rows.filter((r) => !HBG_SPECIAL_AMMO_SKILL_NAMES.has(r.skillName));
  }
  return rows;
});

const gogmaFocusOptions: Array<{ id: GogmaFocus; hintKey: string }> = [
  { id: "attack", hintKey: "bow.gogmaFocusAttackHint" },
  { id: "affinity", hintKey: "bow.gogmaFocusAffinityHint" },
  { id: "element", hintKey: "bow.gogmaFocusElementHint" },
];

const hbgSpecialOptions: Array<{ id: HbgSpecialAmmo; hintKey: string }> =
  HBG_SPECIAL_AMMO_OPTIONS.map((id) => ({
    id,
    hintKey: `bow.hbgSpecial.${id}Hint`,
  }));

const focusAmmoOverlay = computed(() =>
  ammoSkillOverlayForGogmaFocus(builder.weaponKind, builder.gogmaFocus),
);

const gunlanceShellPreview = computed(() =>
  builder.weaponKind === "gunlance"
    ? gunlanceShellForFocus(builder.gogmaFocus)
    : null,
);

const specialAmmoOverlay = computed(() =>
  builder.weaponKind === "heavy-bowgun"
    ? hbgSpecialAmmoOverlay(builder.hbgSpecialAmmo)
    : [],
);

const elements: Array<{ id: ElementKey; label: string }> = [
  { id: "fire", label: "Fire" },
  { id: "water", label: "Water" },
  { id: "thunder", label: "Thunder" },
  { id: "ice", label: "Ice" },
  { id: "dragon", label: "Dragon" },
  { id: "raw", label: "Raw" },
];

const buildModes: Array<{ id: BuildMode; titleKey: string; subKey: string }> = [
  { id: "ideal", titleKey: "bow.tierIdeal", subKey: "bow.tierIdealSub" },
  {
    id: "reachable",
    titleKey: "bow.tierReachable",
    subKey: "bow.tierReachableSub",
  },
  { id: "pinned", titleKey: "bow.tierPinned", subKey: "bow.tierPinnedSub" },
];

function setWeapon(kind: WeaponKind): void {
  builder.weaponKind = kind;
  // Gunlance is shelling-raw only — no elemental objective.
  if (kind === "gunlance") {
    builder.element = "raw";
  }
}

function setBuildMode(mode: BuildMode): void {
  builder.buildMode = mode;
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

    <!-- 1. Weapon -->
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

    <!-- 2. Build mode (before calculate) -->
    <div>
      <p class="mb-2 text-sm text-bone-300">
        {{ $t("bow.buildMode") }}
      </p>
      <div
        class="flex flex-wrap gap-2"
        role="group"
        :aria-label="$t('bow.buildMode')"
      >
        <button
          v-for="mode in buildModes"
          :key="mode.id"
          type="button"
          class="border px-3 py-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          :class="
            builder.buildMode === mode.id
              ? 'border-ember-500 bg-ember-600/20 text-bone-100'
              : 'border-ink-700 text-bone-300'
          "
          @click="setBuildMode(mode.id)"
        >
          <span class="block font-medium">{{ $t(mode.titleKey) }}</span>
          <span class="mt-0.5 block text-[10px] leading-snug text-bone-300">
            {{ $t(mode.subKey) }}
          </span>
        </button>
      </div>
    </div>

    <!-- 3. Objective: element (hidden for Gunlance — always raw shelling) -->
    <div v-if="builder.weaponKind !== 'gunlance'">
      <p class="mb-2 text-sm text-bone-300">
        {{ $t("bow.modeElement") }}
      </p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
    </div>
    <p
      v-else
      class="text-sm text-bone-300"
    >
      {{ $t("bow.gunlanceRawOnly") }}
    </p>

    <!-- Gogma Focus -->
    <div class="space-y-2 border border-ink-700/80 bg-ink-950/40 p-3">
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
        v-if="gunlanceShellPreview"
        class="text-[11px] text-bone-300"
      >
        {{ $t("bow.gogmaFocusShell") }}
        <span class="font-medium capitalize text-ember-400">
          {{ gunlanceShellPreview }}
        </span>
      </p>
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

    <!-- HBG special ammo (Ignition Mode primary) -->
    <div
      v-if="builder.weaponKind === 'heavy-bowgun'"
      class="space-y-2 border border-ink-700/80 bg-ink-950/40 p-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="font-display text-sm tracking-wide text-gold-400 uppercase">
          {{ $t("bow.hbgSpecialTitle") }}
        </h3>
        <span class="text-[10px] uppercase tracking-widest text-ember-500">
          {{ $t("bow.unverified") }}
        </span>
      </div>
      <p class="text-xs text-bone-300">
        {{ $t("bow.hbgSpecialHint") }}
      </p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label
          v-for="opt in hbgSpecialOptions"
          :key="opt.id"
          class="flex cursor-pointer flex-col gap-1 border border-ink-700 px-3 py-2 text-sm text-bone-100 has-[:checked]:border-ember-500"
        >
          <span class="flex items-center gap-2">
            <input
              v-model="builder.hbgSpecialAmmo"
              type="radio"
              class="accent-ember-500"
              name="hbg-special-ammo"
              :value="opt.id"
            >
            {{ $t(`bow.hbgSpecial.${opt.id}`) }}
          </span>
          <span class="text-[10px] leading-snug text-bone-300">
            {{ $t(opt.hintKey) }}
          </span>
        </label>
      </div>
      <p
        v-if="specialAmmoOverlay.length"
        class="text-[11px] text-bone-300"
      >
        {{ $t("bow.hbgSpecialOverlay") }}
        <span class="text-bone-100">
          {{ specialAmmoOverlay.map((s) => s.skillName).join(" · ") }}
        </span>
      </p>
    </div>

    <!-- Skill priority (read-only context) -->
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
      <p
        v-if="builder.weaponKind === 'bow'"
        class="rounded-sm border border-ember-500/35 bg-ember-500/10 px-2 py-1.5 text-[11px] leading-snug text-ember-400/95"
        role="note"
      >
        {{ $t("bow.staminaFoodNote") }}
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
              <span
                v-if="row.usefulLevel !== undefined"
                class="text-ember-500/90"
              >· ≤{{ row.usefulLevel }}<template
                v-if="row.skillName === 'Constitution' && builder.weaponKind === 'bow' && row.usefulLevel === 3"
              > · BBLo</template></span>
            </span>
          </span>
          <span class="shrink-0 text-bone-300">
            {{ $t("bow.skillPriorityWeight") }} {{ row.weight }}
          </span>
        </li>
      </ol>
    </div>

    <!-- Pins only for "Con lo que tengo", before calculate -->
    <PinsPanel v-if="builder.buildMode === 'pinned'" />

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
