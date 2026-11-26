<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { DAMAGE_SCORE_ENABLED } from "@buildsmith/engine";

const { t } = useI18n();
const damageEnabled = computed(() => DAMAGE_SCORE_ENABLED);
</script>

<template>
  <section class="space-y-4">
    <h1 class="font-display text-3xl text-bone-100">
      {{ t("home.headline") }}
    </h1>
    <p
      v-if="!damageEnabled"
      class="rounded border border-ember-600/40 bg-ink-900/80 px-3 py-2 text-sm text-bone-300"
    >
      {{ t("home.damageDeferred") }}
    </p>
    <p class="text-sm text-bone-300">
      {{ t("home.rngNotice") }}
    </p>
  </section>
</template>
