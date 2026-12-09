<script setup lang="ts">
import { computed } from "vue";
import decoLevel1 from "../assets/deco-slots/level-1.webp";
import decoLevel2 from "../assets/deco-slots/level-2.webp";
import decoLevel3 from "../assets/deco-slots/level-3.webp";

const props = defineProps<{
  /** Hole sizes, largest → smallest. */
  slots: number[];
  /** Parallel to slots — deco id or empty. */
  filled: (number | undefined)[];
  /** Parallel to slots — comfort/utility reserved jewels. */
  comfortFilled?: boolean[];
}>();

/** Official MHWilds decoration-level icons (monsterhunterwiki Decoration Level N). */
const DECO_BY_LEVEL: Record<number, string> = {
  1: decoLevel1,
  2: decoLevel2,
  3: decoLevel3,
};

function iconFor(size: number): string {
  const clamped = Math.min(3, Math.max(1, Math.round(size) || 1));
  return DECO_BY_LEVEL[clamped] ?? decoLevel1;
}

const entries = computed(() =>
  props.slots.map((size, i) => {
    const filled = props.filled[i] !== undefined;
    const comfort = props.comfortFilled?.[i] === true;
    return {
      size,
      filled,
      comfort,
      src: iconFor(size),
      title: comfort
        ? `Comfort jewel · slot ${size} (swappable)`
        : filled
          ? `Jewel #${props.filled[i]} · slot ${size}`
          : `Empty [${size}]`,
    };
  }),
);
</script>

<template>
  <div
    class="deco-slot-stack flex min-w-[1.35rem] flex-col items-center gap-0.5"
    aria-hidden="true"
  >
    <img
      v-for="(slot, i) in entries"
      :key="i"
      class="deco-slot-icon"
      :class="{
        'is-filled': slot.filled,
        'is-empty': !slot.filled,
        'is-comfort': slot.comfort,
      }"
      :src="slot.src"
      :alt="`[${slot.size}]`"
      :title="slot.title"
      width="22"
      height="22"
      draggable="false"
    >
  </div>
</template>
