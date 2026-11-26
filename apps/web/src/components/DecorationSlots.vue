<script setup lang="ts">
defineProps<{
  slots: number[];
  filled: number[];
}>();
</script>

<template>
  <div
    class="flex min-w-[1.1rem] flex-col items-center gap-[3px]"
    aria-hidden="true"
  >
    <span
      v-for="(size, i) in slots"
      :key="i"
      class="deco-slot"
      :class="{ 'is-filled': filled[i] !== undefined }"
      :title="filled[i] !== undefined ? `Jewel #${filled[i]} · slot ${size}` : `Empty [${size}]`"
    />
  </div>
</template>
