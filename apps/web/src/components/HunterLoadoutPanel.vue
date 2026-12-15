<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { isStatusKey, rangedCustomizationPicks } from "@buildsmith/data";
import type { ScoredBuild } from "@buildsmith/engine";
import {
  buildEquipmentRows,
  buildGogmaView,
  buildReinforcementViews,
  buildSkillBars,
  buildStatusView,
} from "../lib/loadout-view";
import type { GameUiLocale } from "../lib/locale-names";
import { useBuilderStore } from "../stores/builder";
import { useCatalogStore } from "../stores/catalog";
import decoLevel1 from "../assets/deco-slots/level-1.webp";
import decoLevel2 from "../assets/deco-slots/level-2.webp";
import decoLevel3 from "../assets/deco-slots/level-3.webp";
import DecorationSlots from "./DecorationSlots.vue";
import GameIcon, {
  skillIconName,
  slotIconName,
  weaponIconName,
} from "./icons/GameIcon.vue";
import SkillLevelBar from "./SkillLevelBar.vue";
import { rarityColor } from "../lib/rarity";

function rarityNameStyle(rarity: number | undefined) {
  const color = rarityColor(rarity);
  return color ? { color } : undefined;
}

function rarityTileStyle(rarity: number | undefined) {
  const color = rarityColor(rarity);
  return color
    ? { borderColor: color, boxShadow: `inset 0 0 8px ${color}55` }
    : undefined;
}

function decoSlotIcon(size: number): string {
  const n = Math.min(3, Math.max(1, Math.round(size) || 1));
  if (n === 3) return decoLevel3;
  if (n === 2) return decoLevel2;
  return decoLevel1;
}

const props = defineProps<{
  title: string;
  subtitle?: string;
  build: ScoredBuild | undefined;
  emptyHint?: string;
  badge?: string;
}>();

const catalog = useCatalogStore();
const builder = useBuilderStore();
const { locale } = useI18n();

function equipIconName(key: string) {
  if (key === "weapon" && builder.weaponKind) {
    return weaponIconName(builder.weaponKind);
  }
  return slotIconName(key);
}

const gameLocale = computed(() =>
  catalog.localeDisplay(
    (locale.value === "es" ? "es" : "en") as GameUiLocale,
  ),
);

const loadoutOpts = computed(() => ({
  assumeTranscendence: builder.assumeTranscendence,
  locale: gameLocale.value,
}));

const customizationPicks = computed(() => {
  if (!props.build || !catalog.catalog) return [];
  if (builder.weaponKind === "bow") return [];
  const weapon = catalog.catalog.weapons.get(props.build.build.weaponId);
  if (!weapon) return [];
  return rangedCustomizationPicks(
    { name: weapon.name, kind: weapon.kind },
    builder.gogmaFocus,
    {
      // Status has no Customize slot (ammo is crafted, coatings are fixed per
      // bow): mods follow the raw bias, and a status tip is shown instead.
      element: isStatusKey(builder.element) ? "raw" : builder.element,
      ...(weapon.kind === "heavy-bowgun"
        ? { hbgSpecialAmmo: builder.hbgSpecialAmmo }
        : {}),
    },
  );
});

/** Ranged weapons have no status slot in Customize — we show a community tip instead. */
const statusTipKey = computed(() => {
  const kind = builder.weaponKind;
  if (!isStatusKey(builder.element)) return null;
  if (kind === "bow" || kind === "light-bowgun" || kind === "heavy-bowgun") {
    return `bow.statusTip.${kind}`;
  }
  return null;
});

const statusLabel = computed(
  () => builder.element.charAt(0).toUpperCase() + builder.element.slice(1),
);

const rows = computed(() => {
  if (!props.build || !catalog.catalog) return [];
  return buildEquipmentRows(props.build, catalog.catalog, loadoutOpts.value);
});

const skills = computed(() => {
  if (!props.build || !catalog.catalog) {
    return { regular: [], setGroup: [] };
  }
  return buildSkillBars(props.build, catalog.catalog, gameLocale.value);
});

const status = computed(() => {
  if (!props.build || !catalog.catalog) return null;
  return buildStatusView(props.build, catalog.catalog, catalog.snapshot);
});

const gogma = computed(() => {
  if (!props.build || !catalog.catalog) return null;
  return buildGogmaView(props.build, catalog.catalog, gameLocale.value);
});

const reinforcements = computed(() => {
  if (!props.build) return [];
  return buildReinforcementViews(props.build);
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

    <template v-else>
      <div
        v-if="statusTipKey"
        class="border-b border-ember-500/35 bg-ember-500/10 px-3 py-2.5 text-sm text-bone-100 sm:px-4"
      >
        <p class="mb-1 font-display text-[11px] tracking-[0.18em] text-ember-400 uppercase">
          {{ $t("bow.statusTip.title") }}
        </p>
        <p>{{ $t(statusTipKey, { status: statusLabel }) }}</p>
      </div>
      <div
        v-if="customizationPicks.length"
        class="border-b border-ember-500/35 bg-ember-500/10 px-3 py-2.5 sm:px-4"
      >
        <p class="mb-1.5 font-display text-[11px] tracking-[0.18em] text-ember-400 uppercase">
          {{ $t("bow.customTitle") }}
        </p>
        <ul class="flex flex-col gap-1.5 text-sm text-bone-100">
          <li
            v-for="(pick, i) in customizationPicks"
            :key="`banner-${pick.slot}-${pick.slotIndex}-${pick.value}-${i}`"
            class="flex flex-col gap-0.5 border-b border-ember-500/20 pb-1.5 last:border-0 last:pb-0"
          >
            <span class="text-[10px] uppercase tracking-wide text-bone-300">
              {{ $t(`bow.custom.slot.${pick.slot}`, { n: pick.slotIndex }) }}
            </span>
            <strong class="font-medium text-ember-400">{{ $t(`bow.custom.value.${pick.value}`) }}</strong>
          </li>
        </ul>
      </div>

      <div class="loadout-body grid grid-cols-1 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.9fr)_minmax(0,0.75fr)]">
        <!-- Equipment: piece + its skills side by side per row -->
        <section
          class="border-b border-gold-600/25 p-3 sm:p-4 md:border-r md:border-b-0 xl:border-b-0"
          :aria-label="$t('loadout.equipment')"
        >
          <h4 class="mb-2 font-display text-xs tracking-[0.2em] text-gold-400 uppercase">
            {{ $t("loadout.equipment") }}
          </h4>
          <div
            class="mb-1 hidden grid-cols-[2.25rem_minmax(0,1fr)_minmax(9.5rem,1fr)_auto] gap-x-2.5 sm:grid"
            aria-hidden="true"
          >
            <span />
            <span class="text-[9px] uppercase tracking-[0.18em] text-bone-300/80">
              {{ $t("loadout.pieceSkills") }}
            </span>
            <span class="border-l border-ink-700/60 pl-2.5 text-[9px] uppercase tracking-[0.18em] text-bone-300/80">
              {{ $t("loadout.decorations") }}
            </span>
            <span class="text-right text-[9px] uppercase tracking-[0.18em] text-bone-300/80">
              {{ $t("loadout.slots") }}
            </span>
          </div>
          <ul class="divide-y divide-ink-700/50">
            <li
              v-for="row in rows"
              :key="row.key"
              class="loadout-equip-row grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-start gap-x-2.5 gap-y-2 py-2.5 sm:grid-cols-[2.25rem_minmax(0,1fr)_minmax(9.5rem,1fr)_auto]"
            >
              <span
                class="equip-icon-tile mt-0.5"
                :style="rarityTileStyle(row.rarity)"
              >
                <GameIcon
                  :name="equipIconName(row.key)"
                  :size="28"
                  :label="$t(row.labelKey)"
                />
              </span>

              <!-- Piece + innate skills (weapon included) -->
              <div class="min-w-0 space-y-1.5">
                <div>
                  <p class="text-[10px] uppercase tracking-[0.16em] text-bone-300">
                    {{ $t(row.labelKey) }}
                  </p>
                  <p
                    class="truncate text-[15px] leading-snug text-bone-50"
                    :style="rarityNameStyle(row.rarity)"
                  >
                    {{ row.name }}<span
                      v-if="row.transcended"
                      class="ml-0.5 font-semibold text-gold-400"
                      :title="$t('loadout.transcended')"
                    >+</span>
                    <span
                      v-if="row.rarity !== undefined"
                      class="ml-1 text-[10px] font-medium tracking-wide opacity-80"
                      :title="$t('loadout.rarity', { n: row.rarity })"
                    >R{{ row.rarity }}</span>
                  </p>
                </div>

                <template v-if="row.key === 'weapon' && (gogma || reinforcements.length)">
                  <div class="space-y-1 rounded-sm bg-ink-950/50 px-2 py-1.5">
                    <template v-if="gogma">
                      <p
                        v-if="gogma.focusLabel"
                        class="truncate text-[11px] text-ember-400"
                      >
                        {{ gogma.focusLabel }}
                        <span
                          v-if="gogma.mechanic"
                          class="text-bone-300"
                        >· {{ gogma.mechanic }}</span>
                      </p>
                      <p
                        v-if="gogma.setName !== '—'"
                        class="truncate text-[11px] text-gold-400"
                      >
                        {{ gogma.setName }}
                        <span class="tabular-nums text-bone-300">Lv {{ gogma.setLevel }}</span>
                      </p>
                      <p
                        v-if="gogma.groupName !== '—'"
                        class="truncate text-[11px] text-gold-400"
                      >
                        {{ gogma.groupName }}
                        <span class="tabular-nums text-bone-300">Lv {{ gogma.groupLevel }}</span>
                      </p>
                    </template>
                    <div
                      v-if="reinforcements.length"
                      class="space-y-0.5"
                    >
                      <p class="text-[9px] uppercase tracking-[0.18em] text-ember-500">
                        {{ $t("loadout.reinforcements") }}
                        <span class="text-bone-300">· {{ $t("loadout.unverified") }}</span>
                      </p>
                      <ul class="reinforcement-list space-y-0.5">
                        <li
                          v-for="(r, ri) in reinforcements"
                          :key="`reinf-${ri}`"
                          class="reinforcement-row flex items-baseline justify-between gap-2 text-[11px] leading-tight text-bone-100"
                        >
                          <span>{{ r.label }}</span>
                          <span
                            v-if="r.detail"
                            class="tabular-nums text-ember-400"
                          >{{ r.detail }}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </template>

                <ul
                  v-if="row.innateSkills.length"
                  class="space-y-1"
                  :aria-label="$t('loadout.pieceSkills')"
                >
                  <li
                    v-for="sk in row.innateSkills"
                    :key="`${row.key}-innate-${sk.skillId}`"
                    class="piece-skill-row flex items-center gap-1.5 text-[12px] leading-tight text-bone-100"
                  >
                    <GameIcon
                      :name="skillIconName(sk.iconKind, sk.kind)"
                      :skill-name="sk.nameEn"
                      :size="16"
                    />
                    <span class="min-w-0 leading-snug">
                      <span
                        v-if="sk.kind === 'set' || sk.kind === 'group'"
                        class="mr-1 inline-block rounded-sm bg-gold-600/20 px-1 py-px text-[9px] uppercase tracking-wide text-gold-400"
                      >{{ sk.kind }}</span>
                      {{ sk.name }}
                      <span class="ml-1 tabular-nums font-medium text-ember-400">
                        Lv {{ sk.level }}
                      </span>
                    </span>
                  </li>
                </ul>
              </div>

              <!-- Gems column: jewel + skills it grants -->
              <div
                class="loadout-piece-gems order-4 col-span-2 col-start-2 min-w-0 border-t border-ink-700/40 pt-2 sm:order-3 sm:col-span-1 sm:col-start-auto sm:border-t-0 sm:border-l sm:border-ink-700/60 sm:pt-0 sm:pl-2.5"
                :aria-label="$t('loadout.decorations')"
              >
                <p class="mb-1 text-[9px] uppercase tracking-[0.18em] text-gold-500/90 sm:hidden">
                  {{ $t("loadout.decorations") }}
                </p>
                <ul
                  v-if="row.jewels.length"
                  class="space-y-1"
                >
                  <li
                    v-for="(j, ji) in row.jewels"
                    :key="`${row.key}-${j.id}-${ji}`"
                    class="piece-gem-row space-y-1 text-[11px] leading-snug"
                    :class="j.comfort ? 'border border-dashed border-moss-500/55 bg-moss-500/10' : ''"
                  >
                    <div class="flex items-center gap-1.5">
                      <img
                        class="deco-slot-icon is-filled h-4 w-4 shrink-0"
                        :class="j.comfort ? 'is-comfort' : undefined"
                        :src="decoSlotIcon(j.slot)"
                        :alt="`[${j.slot}]`"
                        width="16"
                        height="16"
                        draggable="false"
                      >
                      <span class="min-w-0 truncate text-bone-300">{{ j.name }}</span>
                      <span
                        v-if="j.comfort"
                        class="shrink-0 rounded-sm bg-moss-500/25 px-1 py-px text-[9px] font-medium uppercase tracking-wide text-moss-400"
                        :title="$t('loadout.comfortJewelHint')"
                      >{{ $t("loadout.comfortJewel") }}</span>
                    </div>
                    <ul
                      v-if="j.skills.length"
                      class="space-y-0.5"
                    >
                      <li
                        v-for="sk in j.skills"
                        :key="`${row.key}-gem-${j.id}-${ji}-${sk.skillId}`"
                        class="flex items-center gap-1.5 text-[12px] leading-tight text-bone-100"
                      >
                        <GameIcon
                          :name="skillIconName(sk.iconKind, sk.kind)"
                          :skill-name="sk.nameEn"
                          :size="16"
                        />
                        <span class="min-w-0 leading-snug">
                          {{ sk.name }}
                          <span class="ml-1 tabular-nums font-medium text-ember-400">
                            Lv {{ sk.level }}
                          </span>
                        </span>
                      </li>
                    </ul>
                  </li>
                </ul>
                <p
                  v-else
                  class="text-[11px] text-bone-300/70"
                >
                  —
                </p>
              </div>

              <DecorationSlots
                class="mt-0.5 justify-self-end order-3 sm:order-4"
                :slots="row.slots"
                :filled="row.filled"
                :comfort-filled="row.comfortFilled"
              />
            </li>
          </ul>
        </section>

        <!-- Skills totals (beside equipment from md up) -->
        <section
          class="border-b border-gold-600/25 p-3 sm:p-4 xl:border-r xl:border-b-0"
          :aria-label="$t('loadout.skills')"
        >
          <h4 class="mb-2 font-display text-xs tracking-[0.2em] text-gold-400 uppercase">
            {{ $t("loadout.skills") }}
          </h4>
          <ul class="space-y-1">
            <li
              v-for="s in skills.regular"
              :key="s.skillId"
              class="grid grid-cols-[1.25rem_1fr_auto_auto] items-center gap-2 border-b border-ink-700/50 py-1.5 last:border-0"
            >
              <GameIcon
                :name="skillIconName(s.iconKind, s.kind)"
                :skill-name="s.nameEn"
                :size="18"
              />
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
                  <span class="flex min-w-0 items-center gap-1.5">
                    <GameIcon
                      :name="skillIconName(s.iconKind, s.kind)"
                      :skill-name="s.nameEn"
                      :size="18"
                    />
                    <span class="truncate text-sm text-bone-50">{{ s.name }}</span>
                  </span>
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
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-bone-300">
                  <GameIcon
                    name="stat-attack"
                    :size="16"
                  />
                  {{ $t("loadout.attackStat") }}
                </span>
                <span class="tabular-nums text-bone-50">{{ status.attackDisplay ?? "—" }}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-bone-300">
                  <GameIcon
                    name="stat-affinity"
                    :size="16"
                  />
                  {{ $t("loadout.affinity") }}
                </span>
                <span class="tabular-nums text-bone-50">
                  {{ status.affinity === null ? "—" : `${status.affinity}%` }}
                </span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-bone-300">
                  <GameIcon
                    name="skill-element"
                    :size="16"
                  />
                  {{ $t("loadout.element") }}
                </span>
                <span class="tabular-nums text-bone-50">
                  <template v-if="status.elementLabel">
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
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-bone-300">
                  <GameIcon
                    name="stat-defense"
                    :size="16"
                  />
                  {{ $t("loadout.defenseStat") }}
                </span>
                <span class="tabular-nums text-bone-50">{{ status.defense ?? "—" }}</span>
              </div>
              <ul
                v-if="status.resists"
                class="mt-2 grid grid-cols-5 gap-1 text-center text-[10px]"
              >
                <li class="flex flex-col items-center gap-0.5">
                  <GameIcon
                    name="resist-fire"
                    :size="16"
                  />
                  <span class="text-resist-fire">Fire</span>
                  <span class="tabular-nums text-bone-50">{{ status.resists.fire }}</span>
                </li>
                <li class="flex flex-col items-center gap-0.5">
                  <GameIcon
                    name="resist-water"
                    :size="16"
                  />
                  <span class="text-resist-water">Water</span>
                  <span class="tabular-nums text-bone-50">{{ status.resists.water }}</span>
                </li>
                <li class="flex flex-col items-center gap-0.5">
                  <GameIcon
                    name="resist-thunder"
                    :size="16"
                  />
                  <span class="text-resist-thunder">Thun.</span>
                  <span class="tabular-nums text-bone-50">{{ status.resists.thunder }}</span>
                </li>
                <li class="flex flex-col items-center gap-0.5">
                  <GameIcon
                    name="resist-ice"
                    :size="16"
                  />
                  <span class="text-resist-ice">Ice</span>
                  <span class="tabular-nums text-bone-50">{{ status.resists.ice }}</span>
                </li>
                <li class="flex flex-col items-center gap-0.5">
                  <GameIcon
                    name="resist-dragon"
                    :size="16"
                  />
                  <span class="text-resist-dragon">Drag.</span>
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
    </template>
  </article>
</template>
