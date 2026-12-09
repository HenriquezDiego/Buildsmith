<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { GOGMA_RNG_PROFILE } from "@buildsmith/data";
import {
  CHARM_PIN_MAX_SKILLS,
  CHARM_PIN_MAX_SLOTS,
  charmSkillMaxLevel,
  clampCharmSkillLevel,
  clampCharmSlotKind,
  clampCharmSlotSize,
  normalizeCharmSlotPin,
} from "../lib/charm-pins";
import type { GameUiLocale } from "../lib/locale-names";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";

/** Open by default — only mounted in "Con lo que tengo" mode. */
const open = ref(true);
const builder = useBuilderStore();
const catalog = useCatalogStore();
const { locale } = useI18n();

const exclude = GOGMA_RNG_PROFILE.excludeNameSubstrings.map((s) =>
  s.toLowerCase(),
);

function isExcluded(name: string): boolean {
  const n = name.toLowerCase();
  return exclude.some((x) => n.includes(x));
}

function labelForSkill(id: number, english: string): string {
  const ui = (locale.value === "es" ? "es" : "en") as GameUiLocale;
  return catalog.skillLabel(ui, id, english);
}

/** First talisman skill is always a weapon skill (Game8 / Mobalytics). */
const weaponSkillOptions = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "weapon")
    .map((s) => ({ id: s.id, name: labelForSkill(s.id, s.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

/** 2nd/3rd skills may be weapon or armor. */
const anySkillOptions = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "weapon" || s.kind === "armor")
    .map((s) => ({ id: s.id, name: labelForSkill(s.id, s.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const setSkills = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "set" && !isExcluded(s.name))
    .map((s) => ({ id: s.id, name: labelForSkill(s.id, s.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const groupSkills = computed(() => {
  if (!catalog.catalog) return [];
  return [...catalog.catalog.skills.values()]
    .filter((s) => s.kind === "group" && !isExcluded(s.name))
    .map((s) => ({ id: s.id, name: labelForSkill(s.id, s.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));
});

const skillSlotIndexes = Array.from(
  { length: CHARM_PIN_MAX_SKILLS },
  (_, i) => i,
);
const slotIndexes = Array.from({ length: CHARM_PIN_MAX_SLOTS }, (_, i) => i);

function skillOptionsFor(index: number) {
  return index === 0 ? weaponSkillOptions.value : anySkillOptions.value;
}

function charmSkillModel(index: number) {
  return {
    get: () => {
      const id = builder.pinCharmSkills[index]?.skillId ?? null;
      return id === null ? "" : String(id);
    },
    set: (v: string) => {
      const row = builder.pinCharmSkills[index];
      if (!row) return;
      row.skillId = v === "" ? null : Number(v);
      row.level = clampCharmSkillLevel(index, row.level);
    },
  };
}

const charmSkillModels = skillSlotIndexes.map((i) =>
  computed(charmSkillModel(i)),
);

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

/** Persist only — optimize runs when the user clicks Calcular. */
function onChange(): void {
  builder.persistPins();
}

function onCharmLevelChange(index: number): void {
  const row = builder.pinCharmSkills[index];
  if (!row) return;
  row.level = clampCharmSkillLevel(index, row.level);
  onChange();
}

function onCharmSlotChange(index: number): void {
  const raw = builder.pinCharmSlots[index];
  const normalized = normalizeCharmSlotPin(raw);
  builder.pinCharmSlots[index] = {
    size: clampCharmSlotSize(normalized.size),
    kind: clampCharmSlotKind(normalized.kind),
  };
  onChange();
}

function clearPins(): void {
  builder.clearCharmPins();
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

      <div class="space-y-3">
        <h4 class="text-[10px] font-semibold uppercase tracking-widest text-gold-400/90">
          {{ $t("bow.pinCharmTitle") }}
        </h4>
        <p class="text-[11px] leading-snug text-bone-300">
          {{ $t("bow.pinCharmHint") }}
        </p>

        <div
          v-for="index in skillSlotIndexes"
          :key="`charm-skill-${index}`"
          class="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_5.5rem]"
        >
          <label class="block text-sm text-bone-300">
            {{ $t("bow.pinCharmSkillN", { n: index + 1 }) }}
            <span
              v-if="index === 0"
              class="text-[10px] text-bone-300/80"
            > · {{ $t("bow.pinCharmSkill1Note") }}</span>
            <select
              v-model="charmSkillModels[index]"
              class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
              @change="onChange"
            >
              <option value="">
                {{ $t("bow.none") }}
              </option>
              <option
                v-for="s in skillOptionsFor(index)"
                :key="s.id"
                :value="String(s.id)"
              >
                {{ s.name }}
              </option>
            </select>
          </label>

          <label
            v-if="builder.pinCharmSkills[index]?.skillId != null"
            class="block text-sm text-bone-300"
          >
            {{ $t("bow.pinCharmLevel") }}
            <input
              v-model.number="builder.pinCharmSkills[index]!.level"
              type="number"
              min="1"
              :max="charmSkillMaxLevel(index)"
              class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
              @change="onCharmLevelChange(index)"
            >
          </label>
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <p class="min-w-0 flex-1 text-[11px] leading-snug text-bone-300">
              {{ $t("bow.pinCharmSlotsHint") }}
            </p>
            <button
              type="button"
              class="shrink-0 text-[11px] text-ember-500 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
              @click="builder.clearCharmSlotsOnly()"
            >
              {{ $t("bow.pinCharmSlotsNone") }}
            </button>
          </div>
          <div
            v-for="index in slotIndexes"
            :key="`charm-slot-${index}`"
            class="grid grid-cols-2 gap-2"
          >
            <label class="block text-sm text-bone-300">
              {{ $t("bow.pinCharmSlotN", { n: index + 1 }) }}
              <select
                v-model.number="builder.pinCharmSlots[index]!.size"
                class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
                @change="onCharmSlotChange(index)"
              >
                <option :value="0">
                  {{ $t("bow.pinCharmSlotEmpty") }}
                </option>
                <option :value="1">
                  ①
                </option>
                <option :value="2">
                  ②
                </option>
                <option :value="3">
                  ③
                </option>
              </select>
            </label>
            <label class="block text-sm text-bone-300">
              {{ $t("bow.pinCharmSlotKind") }}
              <select
                v-model="builder.pinCharmSlots[index]!.kind"
                class="mt-1 w-full border border-ink-700 bg-ink-950 px-3 py-2 text-bone-100"
                :disabled="(builder.pinCharmSlots[index]?.size ?? 0) <= 0"
                @change="onCharmSlotChange(index)"
              >
                <option value="armor">
                  {{ $t("bow.pinCharmSlotKindArmor") }}
                </option>
                <option value="weapon">
                  {{ $t("bow.pinCharmSlotKindWeapon") }}
                </option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <p class="text-[11px] leading-snug text-bone-300">
        {{ $t("bow.gogmaPinOptionalHint") }}
      </p>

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
