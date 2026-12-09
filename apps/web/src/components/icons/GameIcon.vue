<script lang="ts">
import type { SkillIconKind, WeaponKind } from "@buildsmith/engine";

export type GameIconName =
  | "weapon-bow"
  | "weapon-light-bowgun"
  | "weapon-heavy-bowgun"
  | "weapon-gunlance"
  | "weapon-long-sword"
  | "weapon-dual-blades"
  | "weapon-sword-shield"
  | "slot-weapon"
  | "slot-head"
  | "slot-chest"
  | "slot-arms"
  | "slot-waist"
  | "slot-legs"
  | "slot-charm"
  | "stat-attack"
  | "stat-affinity"
  | "stat-defense"
  | "resist-fire"
  | "resist-water"
  | "resist-thunder"
  | "resist-ice"
  | "resist-dragon"
  | `skill-${SkillIconKind}`;

export function skillIconName(
  iconKind: SkillIconKind | undefined,
  skillKind?: string,
): GameIconName {
  if (iconKind) return `skill-${iconKind}`;
  if (skillKind === "set") return "skill-set";
  if (skillKind === "group") return "skill-group";
  return "skill-utility";
}

export function weaponIconName(kind: WeaponKind): GameIconName {
  if (kind === "bow") return "weapon-bow";
  if (kind === "light-bowgun") return "weapon-light-bowgun";
  if (kind === "heavy-bowgun") return "weapon-heavy-bowgun";
  if (kind === "gunlance") return "weapon-gunlance";
  if (kind === "long-sword") return "weapon-long-sword";
  if (kind === "dual-blades") return "weapon-dual-blades";
  if (kind === "sword-shield") return "weapon-sword-shield";
  return "slot-weapon";
}

export function slotIconName(key: string): GameIconName {
  if (key === "weapon") return "slot-weapon";
  if (key === "head") return "slot-head";
  if (key === "chest") return "slot-chest";
  if (key === "arms") return "slot-arms";
  if (key === "waist") return "slot-waist";
  if (key === "legs") return "slot-legs";
  if (key === "charm") return "slot-charm";
  return "slot-weapon";
}
</script>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { wikiIconUrl } from "../../lib/wiki-icons";

const props = withDefaults(
  defineProps<{
    name: GameIconName;
    size?: number;
    label?: string;
    /** English skill name → Fextralife wiki skill icon when available. */
    skillName?: string;
  }>(),
  { size: 20, label: undefined, skillName: undefined },
);

const imgFailed = ref(false);

const wikiSrc = computed(() =>
  imgFailed.value ? undefined : wikiIconUrl(props.name, props.skillName),
);

watch(
  () => [props.name, props.skillName] as const,
  () => {
    imgFailed.value = false;
  },
);

const tone = computed(() => {
  if (wikiSrc.value) return "wiki";
  const n = props.name;
  if (n.startsWith("resist-")) return n.slice("resist-".length);
  if (n === "stat-attack" || n === "skill-attack") return "attack";
  if (n === "stat-affinity" || n === "skill-affinity") return "affinity";
  if (n === "stat-defense" || n === "skill-defense") return "defense";
  if (n === "skill-offense") return "offense";
  if (n === "skill-element") return "element";
  if (n === "skill-stamina") return "stamina";
  if (n === "skill-health") return "health";
  if (n === "skill-set" || n === "skill-group") return "set";
  if (n.startsWith("weapon-") || n.startsWith("slot-")) return "gear";
  return "neutral";
});

function onImgError() {
  imgFailed.value = true;
}
</script>

<template>
  <span
    class="game-icon"
    :class="[`tone-${tone}`, wikiSrc ? 'has-wiki' : undefined]"
    :style="{ width: `${size}px`, height: `${size}px` }"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  >
    <img
      v-if="wikiSrc"
      class="game-icon-img"
      :src="wikiSrc"
      alt=""
      decoding="async"
      @error="onImgError"
    >
    <svg
      v-else
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- Weapons -->
      <template v-if="name === 'weapon-bow' || name === 'slot-weapon'">
        <path
          d="M5 19 L12 4 L19 19"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <path
          d="M7.5 14 H16.5"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <circle
          cx="12"
          cy="11"
          r="1.4"
          fill="currentColor"
        />
      </template>
      <template v-else-if="name === 'weapon-light-bowgun'">
        <rect
          x="4"
          y="9"
          width="12"
          height="6"
          rx="1"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M16 10 H20 V14 H16"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <circle
          cx="8"
          cy="12"
          r="1.2"
          fill="currentColor"
        />
      </template>
      <template v-else-if="name === 'weapon-heavy-bowgun'">
        <rect
          x="3"
          y="8"
          width="14"
          height="8"
          rx="1"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M17 9 H21 V15 H17"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M6 8 V6 H10 V8"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </template>
      <template v-else-if="name === 'weapon-gunlance'">
        <path
          d="M5 19 L11 5 H13 L19 19"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <rect
          x="14"
          y="8"
          width="5"
          height="7"
          rx="0.8"
          stroke="currentColor"
          stroke-width="1.4"
        />
        <path
          d="M8 14 H12"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </template>
      <template v-else-if="name === 'weapon-long-sword'">
        <path
          d="M12 3 L12 19"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
        />
        <path
          d="M9 6 L12 3 L15 6"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <path
          d="M9 19 H15"
          stroke="currentColor"
          stroke-width="1.5"
        />
      </template>
      <template v-else-if="name === 'weapon-dual-blades'">
        <path
          d="M8 4 L8 18"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <path
          d="M16 4 L16 18"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <path
          d="M6 7 L8 4 L10 7 M14 7 L16 4 L18 7"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linejoin="round"
        />
        <path
          d="M6 18 H10 M14 18 H18"
          stroke="currentColor"
          stroke-width="1.3"
        />
      </template>
      <template v-else-if="name === 'weapon-sword-shield'">
        <path
          d="M9 4 L9 17"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <path
          d="M7 7 L9 4 L11 7"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linejoin="round"
        />
        <path
          d="M14 7 H18 V16 H14 Z"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
        <path
          d="M7 17 H11"
          stroke="currentColor"
          stroke-width="1.3"
        />
      </template>

      <!-- Armor slots -->
      <template v-else-if="name === 'slot-head'">
        <path
          d="M6 14 C6 8 9 5 12 5 C15 5 18 8 18 14 V17 H6 Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <path
          d="M9 17 V19 M15 17 V19"
          stroke="currentColor"
          stroke-width="1.5"
        />
      </template>
      <template v-else-if="name === 'slot-chest'">
        <path
          d="M8 6 L12 8 L16 6 L18 9 V19 H6 V9 Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <path
          d="M12 8 V14"
          stroke="currentColor"
          stroke-width="1.3"
        />
      </template>
      <template v-else-if="name === 'slot-arms'">
        <path
          d="M8 5 H14 V10 L16 18 H6 L8 10 Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <path
          d="M8 10 H14"
          stroke="currentColor"
          stroke-width="1.3"
        />
      </template>
      <template v-else-if="name === 'slot-waist'">
        <path
          d="M5 9 H19 V13 H5 Z"
          stroke="currentColor"
          stroke-width="1.6"
        />
        <path
          d="M7 13 L8 18 H16 L17 13"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'slot-legs'">
        <path
          d="M8 5 H16 V10 L18 20 H13 L12 12 L11 20 H6 L8 10 Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'slot-charm'">
        <path
          d="M12 4 L15 10 L21 11 L16.5 15.5 L18 21 L12 18 L6 21 L7.5 15.5 L3 11 L9 10 Z"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
      </template>

      <!-- Stats / resists -->
      <template v-else-if="name === 'stat-attack' || name === 'skill-attack'">
        <path
          d="M14 4 L20 10 L10 20 L4 14 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <path
          d="M8 12 L12 16"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </template>
      <template v-else-if="name === 'stat-affinity' || name === 'skill-affinity'">
        <path
          d="M12 3 L14.5 9.5 L21 10 L16 14.5 L17.5 21 L12 17.5 L6.5 21 L8 14.5 L3 10 L9.5 9.5 Z"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'stat-defense' || name === 'skill-defense'">
        <path
          d="M12 3 L19 6 V12 C19 16.5 15.5 20 12 21 C8.5 20 5 16.5 5 12 V6 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name.startsWith('resist-')">
        <path
          d="M12 3 L20 8 V14 C20 18 16 21 12 22 C8 21 4 18 4 14 V8 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <circle
          cx="12"
          cy="12"
          r="2.2"
          fill="currentColor"
        />
      </template>

      <!-- Skill kinds -->
      <template v-else-if="name === 'skill-offense'">
        <path
          d="M7 17 L12 4 L17 17 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <path
          d="M9.5 12 H14.5"
          stroke="currentColor"
          stroke-width="1.3"
        />
      </template>
      <template v-else-if="name === 'skill-element'">
        <path
          d="M12 3 C16 8 18 11 18 14 C18 17.3 15.3 20 12 20 C8.7 20 6 17.3 6 14 C6 11 8 8 12 3 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'skill-stamina'">
        <path
          d="M13 3 L7 13 H12 L11 21 L17 11 H12 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'skill-health'">
        <path
          d="M12 20 C12 20 4 14 4 9 C4 6.5 6 5 8 5 C10 5 11.2 6.2 12 7.5 C12.8 6.2 14 5 16 5 C18 5 20 6.5 20 9 C20 14 12 20 12 20 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      </template>
      <template v-else-if="name === 'skill-set'">
        <rect
          x="5"
          y="5"
          width="14"
          height="14"
          rx="2"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path
          d="M9 12 H15 M12 9 V15"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </template>
      <template v-else-if="name === 'skill-group'">
        <circle
          cx="9"
          cy="10"
          r="3"
          stroke="currentColor"
          stroke-width="1.4"
        />
        <circle
          cx="15"
          cy="10"
          r="3"
          stroke="currentColor"
          stroke-width="1.4"
        />
        <path
          d="M7 16 C8 18 16 18 17 16"
          stroke="currentColor"
          stroke-width="1.4"
        />
      </template>
      <template v-else-if="name === 'skill-ranged' || name === 'skill-handicraft'">
        <circle
          cx="12"
          cy="12"
          r="7"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <circle
          cx="12"
          cy="12"
          r="2.5"
          fill="currentColor"
        />
      </template>
      <template v-else>
        <circle
          cx="12"
          cy="12"
          r="7"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path
          d="M12 8 V13 L15 15"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </template>
    </svg>
  </span>
</template>
