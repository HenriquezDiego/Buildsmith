<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  level: number;
  max: number;
}>();

const pips = computed(() =>
  Array.from({ length: Math.max(props.max, 1) }, (_, i) => i < props.level),
);
</script>

<template>
  <div
    class="flex items-center gap-[3px]"
    :aria-label="`Lv ${level} / ${max}`"
  >
    <span
      v-for="(on, i) in pips"
      :key="i"
      class="skill-pip"
      :class="{ 'is-on': on }"
    />
  </div>
</template>
