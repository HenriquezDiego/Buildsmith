<script setup lang="ts">
import { ref } from "vue";
import { useDraggable } from "vue-draggable-plus";
import { useBuilderStore } from "../stores/builder";
import type { CustomPriorityRow } from "../lib/priority-edit";
import GameIcon from "./icons/GameIcon.vue";

const props = defineProps<{
  role: string;
  entries: ReadonlyArray<{ row: CustomPriorityRow; rank: number }>;
  skillLabel: (englishName: string) => string;
  maxLevel: (englishName: string) => number;
}>();

const builder = useBuilderStore();
const listEl = ref<HTMLElement | null>(null);

// No list model on purpose: Sortable only reports the drop, the store owns the
// order, and we put the dragged node back so Vue stays the one rendering it.
useDraggable(listEl, {
  group: "priority-skills",
  animation: 150,
  handle: ".priority-drag-handle",
  ghostClass: "opacity-40",
  onEnd: (evt) => {
    const { item, from, oldIndex, to } = evt;
    item.remove();
    from.insertBefore(item, from.children[oldIndex ?? 0] ?? null);
    const skill = item.dataset.skill;
    const role = to.dataset.role;
    if (!skill || !role) return;
    builder.moveCustomRowToColumn(
      skill,
      role,
      evt.newDraggableIndex ?? evt.newIndex ?? 0,
    );
  },
});

function nudge(index: number, delta: number, skillName: string): void {
  builder.moveCustomRowToColumn(skillName, props.role, index + delta);
}
</script>

<template>
  <ul
    ref="listEl"
    :data-role="role"
    class="min-h-9 space-y-1"
  >
    <li
      v-for="(entry, i) in entries"
      :key="entry.row.skillName"
      :data-skill="entry.row.skillName"
      class="space-y-1 border border-ink-700/70 bg-ink-950/60 px-1.5 py-1 text-xs text-bone-100"
    >
      <div class="flex items-center gap-1.5">
        <span
          class="priority-drag-handle cursor-grab select-none px-0.5 text-bone-300"
          :title="$t('priority.dragHint')"
          aria-hidden="true"
        >⋮⋮</span>
        <span class="w-5 shrink-0 tabular-nums text-gold-500">{{ entry.rank }}.</span>
        <GameIcon
          name="skill-utility"
          :skill-name="entry.row.skillName"
          :size="16"
        />
        <span class="min-w-0 flex-1 truncate">{{ skillLabel(entry.row.skillName) }}</span>
        <button
          type="button"
          class="h-5 w-5 shrink-0 border border-ember-500/50 text-ember-400"
          :aria-label="$t('priority.remove', { skill: skillLabel(entry.row.skillName) })"
          @click="builder.removeCustomRow(entry.row.skillName)"
        >
          ×
        </button>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-1 pl-6">
        <span class="flex items-center gap-1">
          <button
            type="button"
            class="h-5 w-5 border border-ink-700/80 text-bone-100 disabled:opacity-30"
            :disabled="entry.row.level <= 1"
            :aria-label="$t('priority.levelDown', { skill: skillLabel(entry.row.skillName) })"
            @click="builder.setCustomLevel(entry.row.skillName, entry.row.level - 1)"
          >−</button>
          <span
            class="w-10 text-center tabular-nums text-ember-400"
            :title="$t('priority.levelHint', { max: maxLevel(entry.row.skillName) })"
          >{{ entry.row.level }}/{{ maxLevel(entry.row.skillName) }}</span>
          <button
            type="button"
            class="h-5 w-5 border border-ink-700/80 text-bone-100 disabled:opacity-30"
            :disabled="entry.row.level >= maxLevel(entry.row.skillName)"
            :aria-label="$t('priority.levelUp', { skill: skillLabel(entry.row.skillName) })"
            @click="builder.setCustomLevel(entry.row.skillName, entry.row.level + 1)"
          >+</button>
          <button
            type="button"
            class="h-5 border px-1.5 text-[10px] uppercase tracking-wide"
            :class="
              builder.isRowRequired(entry.row)
                ? 'border-gold-500 bg-gold-500/15 text-gold-500'
                : 'border-ink-700/80 text-bone-300'
            "
            :aria-pressed="builder.isRowRequired(entry.row)"
            :title="$t('priority.requiredHint', { level: entry.row.level })"
            @click="builder.setCustomRequired(entry.row.skillName, !builder.isRowRequired(entry.row))"
          >
            {{
              builder.isRowRequired(entry.row)
                ? $t("priority.requiredOn", { level: entry.row.level })
                : $t("priority.required")
            }}
          </button>
        </span>
        <span class="flex items-center gap-1">
          <button
            type="button"
            class="h-5 w-5 border border-ink-700/80 text-bone-100 disabled:opacity-30"
            :disabled="i === 0"
            :aria-label="$t('priority.moveUp', { skill: skillLabel(entry.row.skillName) })"
            @click="nudge(i, -1, entry.row.skillName)"
          >↑</button>
          <button
            type="button"
            class="h-5 w-5 border border-ink-700/80 text-bone-100 disabled:opacity-30"
            :disabled="i === entries.length - 1"
            :aria-label="$t('priority.moveDown', { skill: skillLabel(entry.row.skillName) })"
            @click="nudge(i, 1, entry.row.skillName)"
          >↓</button>
        </span>
      </div>
    </li>
  </ul>
</template>
