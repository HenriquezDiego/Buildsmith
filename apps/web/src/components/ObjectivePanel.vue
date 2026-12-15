<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";
import {
  ammoSkillOverlayForGogmaFocus,
  HBG_SPECIAL_AMMO_OPTIONS,
  hbgSpecialAmmoOverlay,
  type HbgSpecialAmmo,
} from "@buildsmith/data";
import {
  useBuilderStore,
  type BuildMode,
} from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import {
  effectivePriorityRows,
  findSkillIdByName,
  type ObjectiveKey,
} from "../lib/objectives";
import type { GameUiLocale } from "../lib/locale-names";
import GameIcon, { weaponIconName } from "./icons/GameIcon.vue";
import PinsPanel from "./PinsPanel.vue";
import PriorityEditor from "./PriorityEditor.vue";

const builder = useBuilderStore();
const catalog = useCatalogStore();
const { locale } = useI18n();

/** Skill priority starts collapsed to keep the page compact. */
const priorityOpen = ref(false);

/** Meta packs use English names; resolve Spanish labels via mhdb id. */
function skillLabel(englishName: string): string {
  if (locale.value !== "es" || !catalog.catalog) return englishName;
  const id = findSkillIdByName(catalog.catalog, englishName);
  if (id === undefined) return englishName;
  return catalog.skillLabel("es" as GameUiLocale, id, englishName);
}

/** Column order for the skill-priority grid (roles with no rows are omitted). */
const PRIORITY_ROLE_ORDER = [
  "core",
  "weapon",
  "element",
  "comfort",
  "filler",
] as const;

type PriorityRole = (typeof PRIORITY_ROLE_ORDER)[number];

/** Baseline + Focus ammo + HBG ignition overlays (so Wyvernblast shows Artillery). */
const orderedPriorities = computed(() =>
  effectivePriorityRows(
    builder.weaponKind,
    builder.element,
    builder.gogmaFocus,
    builder.weaponKind === "heavy-bowgun"
      ? builder.hbgSpecialAmmo
      : undefined,
  ),
);

const prioritiesByRole = computed(() => {
  const byRole = new Map<PriorityRole, typeof orderedPriorities.value>();
  for (const role of PRIORITY_ROLE_ORDER) byRole.set(role, []);
  for (const row of orderedPriorities.value) {
    const role = row.role as PriorityRole;
    byRole.get(role)?.push(row);
  }
  return PRIORITY_ROLE_ORDER.filter((role) => (byRole.get(role)?.length ?? 0) > 0).map(
    (role) => ({ role, rows: byRole.get(role)! }),
  );
});

const gogmaFocusOptions: GogmaFocus[] = ["attack", "affinity", "element"];

const hbgSpecialOptions: Array<{ id: HbgSpecialAmmo; hintKey: string }> =
  HBG_SPECIAL_AMMO_OPTIONS.map((id) => ({
    id,
    hintKey: `bow.hbgSpecial.${id}Hint`,
  }));

const focusAmmoOverlay = computed(() =>
  ammoSkillOverlayForGogmaFocus(builder.weaponKind, builder.gogmaFocus),
);

const specialAmmoOverlay = computed(() =>
  builder.weaponKind === "heavy-bowgun"
    ? hbgSpecialAmmoOverlay(builder.hbgSpecialAmmo)
    : [],
);

const elements: Array<{ id: ObjectiveKey; label: string }> = [
  { id: "fire", label: "Fire" },
  { id: "water", label: "Water" },
  { id: "thunder", label: "Thunder" },
  { id: "ice", label: "Ice" },
  { id: "dragon", label: "Dragon" },
  { id: "raw", label: "Raw" },
];

const statuses: Array<{ id: ObjectiveKey; label: string }> = [
  { id: "poison", label: "Poison" },
  { id: "paralysis", label: "Paralysis" },
  { id: "sleep", label: "Sleep" },
  { id: "blast", label: "Blast" },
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
  // LS meta general path uses Attack Focus (Headsman's Hamus).
  if (kind === "long-sword") {
    builder.gogmaFocus = "attack";
  }
  // DB meta uses Element Focus on Eternal Cusp (Attack/Affinity Focus are DPS losses).
  if (kind === "dual-blades") {
    builder.gogmaFocus = "element";
  }
  // SnS prefers Element Focus on Kyrie Verd (Attack Focus nearly equal).
  if (kind === "sword-shield") {
    builder.gogmaFocus = "element";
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
      <p class="mt-3 mb-2 text-sm text-bone-300">
        {{ $t("bow.modeStatus") }}
      </p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label
          v-for="st in statuses"
          :key="st.id"
          class="flex cursor-pointer items-center gap-2 border border-ink-700 px-3 py-2 text-sm text-bone-100 has-[:checked]:border-ember-500"
        >
          <input
            v-model="builder.element"
            type="radio"
            class="accent-ember-500"
            name="element"
            :value="st.id"
          >
          {{ st.label }}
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
        {{ $t(`bow.gogmaFocusHint.${builder.weaponKind}`) }}
      </p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label
          v-for="focusId in gogmaFocusOptions"
          :key="focusId"
          class="flex cursor-pointer flex-col gap-1 border border-ink-700 px-3 py-2 text-sm text-bone-100 has-[:checked]:border-ember-500"
        >
          <span class="flex items-center gap-2">
            <input
              v-model="builder.gogmaFocus"
              type="radio"
              class="accent-ember-500"
              name="gogma-focus"
              :value="focusId"
            >
            {{ $t(`bow.gogmaFocus.${focusId}`) }}
          </span>
          <span class="text-[10px] leading-snug text-bone-300">
            {{ $t(`bow.gogmaFocusByWeapon.${builder.weaponKind}.${focusId}`) }}
          </span>
        </label>
      </div>
      <p
        v-if="focusAmmoOverlay.length"
        class="text-[11px] text-bone-300"
      >
        {{ $t("bow.gogmaFocusOverlay") }}
        <span class="text-bone-100">
          {{ focusAmmoOverlay.map((s) => skillLabel(s.skillName)).join(" · ") }}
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
          {{ specialAmmoOverlay.map((s) => skillLabel(s.skillName)).join(" · ") }}
        </span>
      </p>
    </div>

    <!-- Skill priority (baseline columns, or the advanced editor), collapsed by default -->
    <details
      v-if="builder.skillPriority"
      class="group border border-ink-700/80 bg-ink-950/40"
      :open="priorityOpen"
      @toggle="priorityOpen = ($event.target as HTMLDetailsElement).open"
    >
      <summary
        class="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-2 p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 [&::-webkit-details-marker]:hidden"
      >
        <h3 class="flex items-center gap-2 font-display text-sm tracking-wide text-gold-400 uppercase">
          <span
            class="inline-block text-[10px] text-bone-300 transition-transform group-open:rotate-90"
            aria-hidden="true"
          >▶</span>
          {{ $t("bow.skillPriorityTitle") }}
        </h3>
        <span class="text-[10px] uppercase tracking-widest text-ember-500">
          <span
            v-if="builder.advancedPriority"
            class="mr-1 text-gold-400"
          >{{ $t("priority.advancedSwitch") }} ·</span>
          {{ $t("bow.unverified") }}
          <span
            v-if="builder.skillPriority.attribution.patch"
            class="text-bone-300"
          >· {{ builder.skillPriority.attribution.patch }}</span>
        </span>
      </summary>
      <div class="space-y-2 px-3 pb-3">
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
        <PriorityEditor />
        <div
          v-if="!builder.advancedPriority"
          class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          role="list"
          :aria-label="$t('bow.skillPriorityTitle')"
        >
          <div
            v-for="group in prioritiesByRole"
            :key="group.role"
            class="min-w-0 space-y-1.5"
            role="group"
            :aria-label="$t(`bow.skillPriorityRole.${group.role}`)"
          >
            <h4
              class="border-b border-ink-700/80 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gold-400/90"
            >
              {{ $t(`bow.skillPriorityRole.${group.role}`) }}
            </h4>
            <ul class="space-y-1 text-xs text-bone-100">
              <li
                v-for="row in group.rows"
                :key="`${row.rank}-${row.skillName}`"
                class="flex items-center gap-1.5 py-0.5"
              >
                <span class="w-5 shrink-0 tabular-nums text-gold-500">
                  {{ row.rank }}.
                </span>
                <GameIcon
                  name="skill-utility"
                  :skill-name="row.skillName"
                  :size="16"
                />
                <span class="min-w-0 flex-1 truncate">
                  {{ skillLabel(row.skillName) }}
                  <span
                    v-if="row.usefulLevel !== undefined || row.minLevel !== undefined"
                    class="text-ember-500/90"
                  >
                    · <template v-if="row.minLevel !== undefined">≥{{ row.minLevel }}</template><template v-else>≤{{ row.usefulLevel }}</template><template
                      v-if="row.skillName === 'Constitution' && builder.weaponKind === 'bow' && row.usefulLevel === 3"
                    > · BBLo</template>
                  </span>
                </span>
                <span
                  class="shrink-0 pl-1 tabular-nums text-bone-300"
                  :title="$t('bow.skillPriorityWeightHint')"
                >
                  {{ row.weight }}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </details>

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
