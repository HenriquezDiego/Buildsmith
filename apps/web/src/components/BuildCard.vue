<script setup lang="ts">
import { computed } from "vue";
import type { ScoredBuild } from "@buildsmith/engine";
import { useCatalogStore } from "../stores/catalog";

const props = defineProps<{
  title: string;
  subtitle?: string;
  build: ScoredBuild | undefined;
  emptyHint?: string;
  badge?: string;
}>();

const catalog = useCatalogStore();

const weaponName = computed(() => {
  const id = props.build?.build.weaponId;
  if (id === undefined || !catalog.catalog) return "—";
  return catalog.catalog.weapons.get(id)?.name ?? `#${id}`;
});

const isArtian = computed(() => {
  const id = props.build?.build.weaponId;
  if (id === undefined || !catalog.catalog) return false;
  return catalog.catalog.weapons.get(id)?.isArtian === true;
});

const armorLines = computed(() => {
  const b = props.build?.build;
  if (!b || !catalog.catalog) return [];
  return (["head", "chest", "arms", "waist", "legs"] as const).map((slot) => {
    const id = b.armor[slot];
    const name =
      id === undefined
        ? "—"
        : (catalog.catalog?.armor.get(id)?.name ?? `#${id}`);
    return { slot, name };
  });
});

const skillLines = computed(() => {
  const skills = props.build?.skills ?? [];
  if (!catalog.catalog) return [];
  return skills
    .filter((s) => s.level > 0)
    .slice(0, 8)
    .map((s) => ({
      name: catalog.catalog?.skills.get(s.skillId)?.name ?? `#${s.skillId}`,
      level: s.level,
    }));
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
  <article
    class="flex flex-col gap-3 rounded border border-ink-700/90 bg-ink-900/70 p-4"
  >
    <header class="space-y-1">
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-display text-xl text-bone-100">
          {{ title }}
        </h3>
        <span
          v-if="badge"
          class="shrink-0 text-xs uppercase tracking-wide text-ember-500"
        >{{ badge }}</span>
      </div>
      <p
        v-if="subtitle"
        class="text-sm text-bone-300"
      >
        {{ subtitle }}
      </p>
    </header>

    <template v-if="build">
      <p class="text-sm text-bone-100">
        <span class="text-bone-300">Score:</span>
        {{ build.score.toFixed(1) }}
        <span class="text-bone-300">(skills)</span>
      </p>
      <div>
        <p class="text-xs uppercase tracking-wide text-moss-500">
          Weapon
        </p>
        <p class="text-bone-100">
          {{ weaponName }}
          <span
            v-if="isArtian"
            class="ml-2 text-xs text-ember-500"
          >Artian/Gogma</span>
        </p>
      </div>
      <ul class="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
        <li
          v-for="line in armorLines"
          :key="line.slot"
          class="text-bone-300"
        >
          <span class="text-bone-100 capitalize">{{ line.slot }}:</span>
          {{ line.name }}
        </li>
      </ul>
      <ul class="flex flex-wrap gap-2 text-sm">
        <li
          v-for="s in skillLines"
          :key="s.name"
          class="border border-ink-700 px-2 py-0.5 text-bone-100"
        >
          {{ s.name }} {{ s.level }}
        </li>
      </ul>

      <div
        v-if="gogmaOdds || build.difficulty?.usesUnpinnedArtian || build.difficulty?.transcendence.assumed"
        class="space-y-1 border border-ember-600/30 bg-ink-950/60 p-2 text-xs text-bone-300"
      >
        <p
          v-if="gogmaOdds"
          class="text-bone-100"
        >
          Gogma set+group exact:
          ~{{ gogmaOdds.pct }}%
          (≈{{ gogmaOdds.expected }} rolls)
          <span class="text-ember-500">{{ gogmaOdds.tag }}</span>
          <span v-if="!gogmaOdds.pinned"> — unpinned</span>
        </p>
        <p v-if="build.difficulty?.usesUnpinnedArtian">
          {{ $t('bow.artianWarning') }}
        </p>
        <p v-if="build.difficulty?.transcendence">
          {{ build.difficulty.transcendence.reason }}
        </p>
      </div>
    </template>
    <p
      v-else
      class="text-sm text-bone-300"
    >
      {{ emptyHint ?? "—" }}
    </p>
  </article>
</template>
