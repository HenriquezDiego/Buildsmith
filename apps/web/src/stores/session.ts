import { defineStore } from "pinia";
import { ref } from "vue";
import type { WeaponKind } from "@buildsmith/engine";

/** UI session state — pins persist later via IndexedDB (Fase 5). */
export const useSessionStore = defineStore("session", () => {
  const weaponKind = ref<WeaponKind>("bow");
  return { weaponKind };
});
