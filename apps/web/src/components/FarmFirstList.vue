<script setup lang="ts">
import { useBuilderStore } from "../stores/builder";

const builder = useBuilderStore();
</script>

<template>
  <section
    v-if="builder.farmFirst.length > 0"
    class="space-y-3 rounded border border-ink-700/90 bg-ink-900/50 p-4"
  >
    <h2 class="font-display text-2xl text-bone-100">
      {{ $t("bow.farmTitle") }}
    </h2>
    <p class="text-sm text-bone-300">
      {{ $t("bow.farmHint") }}
    </p>
    <ol class="space-y-2">
      <li
        v-for="item in builder.farmFirst"
        :key="item.pin"
        class="flex items-center justify-between border border-ink-700 px-3 py-2 text-sm text-bone-100"
      >
        <span class="capitalize">{{ item.pin }}</span>
        <span>
          {{ $t("bow.farmDelta") }}:
          <strong :class="item.delta > 0 ? 'text-moss-500' : 'text-bone-300'">
            {{ item.delta >= 0 ? "+" : "" }}{{ item.delta.toFixed(1) }}
          </strong>
        </span>
      </li>
    </ol>
  </section>
</template>
