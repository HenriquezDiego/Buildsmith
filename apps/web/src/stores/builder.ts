import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import {
  CHARM_RNG_PROFILE,
  GOGMA_RNG_PROFILE,
  TRANSCENDENCE_PROFILE,
  augmentTargetsWithPins,
  gogmaExcludeNameSubstringsFor,
  idealReinforcementsFor,
  mergeGogmaSkillPreferences,
  weaponExpertPackFor,
  weaponSkillPriorityFor,
  type HbgSpecialAmmo,
  type MetaProfile,
} from "@buildsmith/data";
import {
  enabledPlugins,
  getPlugin,
  type GogmaFocus,
  type MarginalGain,
  type OptimizeRequest,
  type OptimizeResult,
  type RandomPins,
  type ScoredBuild,
  type WeaponKind,
} from "@buildsmith/engine";
import {
  effectivePriorityRows,
  findSkillIdByName,
  targetsForElement,
  wantsElementSkills,
  type ObjectiveKey,
} from "../lib/objectives";
import { readStoredPins, writeStoredPins } from "../lib/catalog-cache";
import {
  addRow,
  createCustomList,
  columnRole,
  essentialDeviations,
  isRequired,
  moveToColumn,
  parseCustomList,
  priorityKey,
  removeRow,
  setRowLevel,
  setRowRequired,
  targetsFromCustomList,
  type CustomPriorityList,
  type CustomPriorityRow,
} from "../lib/priority-edit";
import {
  CHARM_PIN_MAX_SKILLS,
  CHARM_PIN_MAX_SLOTS,
  clampPinnedCharmSkillLevel,
  emptyCharmSkillPins,
  emptyCharmSlots,
  normalizeCharmSlotPin,
  type CharmSkillPin,
  type CharmSlotPin,
} from "../lib/charm-pins";
import {
  bumpOptimizeGeneration,
  currentOptimizeGeneration,
  ensureOptimizeWorkerReady,
  optimizeInWorker,
} from "../workers/optimize-client";
import { useCatalogStore } from "./catalog";

const PRIORITY_STORAGE_KEY = "buildsmith.priority.custom";

function readStoredPriority(): {
  advanced: boolean;
  lists: Record<string, CustomPriorityList>;
} {
  const empty = { advanced: false, lists: {} };
  try {
    if (typeof localStorage === "undefined") return empty;
    const raw = localStorage.getItem(PRIORITY_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as {
      advanced?: unknown;
      lists?: Record<string, unknown>;
    };
    const lists: Record<string, CustomPriorityList> = {};
    for (const [key, value] of Object.entries(parsed.lists ?? {})) {
      const list = parseCustomList(value);
      if (list) lists[key] = list;
    }
    return { advanced: parsed.advanced === true, lists };
  } catch {
    return empty;
  }
}

/** Objective is element-only in the primary flow (ADR flow redesign). */
export type ObjectiveMode = "element";

/** Which single build case to calculate. */
export type BuildMode = "ideal" | "reachable" | "pinned";

export const useBuilderStore = defineStore("builder", () => {
  const weaponKind = ref<WeaponKind>("bow");
  const objectiveMode = ref<ObjectiveMode>("element");
  const element = ref<ObjectiveKey>("fire");
  /** Gogma Tarred Device Focus — drives weapon row + ammo/coating overlay. */
  const gogmaFocus = ref<GogmaFocus>("element");
  /** HBG Ignition Mode primary special — Wyvernblast / Heart / Piercer / none. */
  /** Default none — ignition package is opt-in (Artillery/SAB/Focus). */
  const hbgSpecialAmmo = ref<HbgSpecialAmmo>("none");
  const buildMode = ref<BuildMode>("ideal");

  // Advanced skill priority: the user's edited list replaces the baseline
  // targets while the switch is on (lists are kept per weapon + objective).
  const storedPriority = readStoredPriority();
  const advancedPriority = ref(storedPriority.advanced);
  const customLists = ref<Record<string, CustomPriorityList>>(
    storedPriority.lists,
  );

  /** Up to 3 RNG talisman skills (1st = weapon skill, Lv ≤3). */
  const pinCharmSkills = ref<CharmSkillPin[]>(emptyCharmSkillPins());
  /** Up to 3 decoration holes (size + weapon/armor kind). */
  const pinCharmSlots = ref<CharmSlotPin[]>(emptyCharmSlots());
  const pinGogmaSetId = ref<number | null>(null);
  const pinGogmaGroupId = ref<number | null>(null);

  const result = ref<OptimizeResult | null>(null);
  const running = ref(false);
  const runError = ref<string | null>(null);
  /** Ideal assumes deterministic transcendence (rules.md); community slot rule. */
  const assumeTranscendence = ref(true);

  const plugins = computed(() => enabledPlugins());
  const activePlugin = computed(() => getPlugin(weaponKind.value));
  const skillPriority = computed(() =>
    weaponSkillPriorityFor(weaponKind.value as MetaProfile["weaponKind"]),
  );

  const hbgSpecialKey = computed(() =>
    weaponKind.value === "heavy-bowgun" ? hbgSpecialAmmo.value : "-",
  );
  const priorityStorageKey = computed(() =>
    priorityKey(
      weaponKind.value,
      element.value,
      gogmaFocus.value,
      hbgSpecialKey.value,
    ),
  );
  /** Community baseline as an editable list (what "Restore" returns to). */
  const baselineList = computed((): CustomPriorityList | null => {
    const cat = useCatalogStore().catalog;
    if (!cat) return null;
    return createCustomList(cat, baselineTargets());
  });
  const activeCustomList = computed(
    (): CustomPriorityList | null =>
      customLists.value[priorityStorageKey.value] ?? null,
  );
  const baselineRows = computed(() =>
    effectivePriorityRows(
      weaponKind.value,
      element.value,
      gogmaFocus.value,
      weaponKind.value === "heavy-bowgun" ? hbgSpecialAmmo.value : undefined,
    ),
  );
  /** Column each baseline skill is shown in (Core, Weapon, Comfort…). */
  const baselineRoles = computed(
    () => new Map(baselineRows.value.map((r) => [r.skillName, r.role])),
  );
  /** Hard floors from the weapon expert pack (Gunlance Artillery 3, …). */
  const packFloors = computed(
    (): Record<string, number> =>
      weaponExpertPackFor(weaponKind.value)?.minLevels ?? {},
  );
  /** Whether the optimizer must reach this row's level. */
  function isRowRequired(row: CustomPriorityRow): boolean {
    return isRequired(row, packFloors.value);
  }
  /** Skills the community treats as essential for this objective (notices only). */
  const essentialSkillNames = computed(
    () =>
      new Set(
        baselineRows.value
          .filter(
            (r) =>
              r.minLevel !== undefined ||
              r.role === "core" ||
              r.role === "weapon",
          )
          .map((r) => r.skillName),
      ),
  );
  /** Editable rows grouped by column, each with its global rank. */
  const priorityColumns = computed(() => {
    const list = activeCustomList.value;
    const out = new Map<string, Array<{ row: CustomPriorityRow; rank: number }>>();
    if (!list) return out;
    list.rows.forEach((row, i) => {
      const role = columnRole(row, baselineRoles.value);
      const col = out.get(role) ?? [];
      col.push({ row, rank: i + 1 });
      out.set(role, col);
    });
    return out;
  });
  const priorityDeviations = computed(() => {
    const list = activeCustomList.value;
    const base = baselineList.value;
    if (!advancedPriority.value || !list || !base) return [];
    return essentialDeviations(
      list,
      base,
      essentialSkillNames.value,
      packFloors.value,
    );
  });

  function persistPriority(): void {
    try {
      localStorage.setItem(
        PRIORITY_STORAGE_KEY,
        JSON.stringify({
          advanced: advancedPriority.value,
          lists: customLists.value,
        }),
      );
    } catch {
      /* storage unavailable — edits still work for this session */
    }
  }

  /** Make sure the current objective has a list to edit (seeded from baseline). */
  function ensureCustomList(): void {
    if (!advancedPriority.value) return;
    if (customLists.value[priorityStorageKey.value]) return;
    const base = baselineList.value;
    if (!base) return;
    customLists.value = { ...customLists.value, [priorityStorageKey.value]: base };
  }

  function setAdvancedPriority(on: boolean): void {
    advancedPriority.value = on;
    ensureCustomList();
    persistPriority();
  }

  function editCustomList(
    edit: (list: CustomPriorityList) => CustomPriorityList,
  ): void {
    const current = activeCustomList.value ?? baselineList.value;
    if (!current) return;
    customLists.value = {
      ...customLists.value,
      [priorityStorageKey.value]: edit(current),
    };
    persistPriority();
  }

  /** Drop `skillName` at `index` of column `role` (drag-and-drop and arrows). */
  function moveCustomRowToColumn(
    skillName: string,
    role: string,
    index: number,
  ): void {
    editCustomList((l) =>
      moveToColumn(l, skillName, role, index, baselineRoles.value),
    );
  }
  function removeCustomRow(skillName: string): void {
    editCustomList((l) => removeRow(l, skillName));
  }
  function addCustomRow(skillName: string): void {
    const cat = useCatalogStore().catalog;
    if (!cat) return;
    editCustomList((l) => addRow(cat, l, skillName));
  }
  function setCustomLevel(skillName: string, level: number): void {
    const cat = useCatalogStore().catalog;
    if (!cat) return;
    editCustomList((l) =>
      setRowLevel(cat, l, skillName, level, packFloors.value),
    );
  }
  function setCustomRequired(skillName: string, required: boolean): void {
    editCustomList((l) => setRowRequired(l, skillName, required));
  }
  function restoreCustomList(): void {
    const next = { ...customLists.value };
    delete next[priorityStorageKey.value];
    customLists.value = next;
    ensureCustomList();
    persistPriority();
  }

  // Seed the list when the switch is on and the objective / catalog changes.
  watch([advancedPriority, priorityStorageKey, baselineList], ensureCustomList, {
    immediate: true,
  });

  const hasCharmPin = computed(
    () =>
      pinCharmSkills.value.some((s) => s.skillId !== null) ||
      pinCharmSlots.value.some((s) => s.size > 0),
  );

  const hasPins = computed(
    () =>
      hasCharmPin.value ||
      pinGogmaSetId.value !== null ||
      pinGogmaGroupId.value !== null,
  );

  function clearOptimizeOutcome(): void {
    bumpOptimizeGeneration();
    result.value = null;
    runError.value = null;
  }

  function normalizeSkillId(id: number | null | undefined): number | null {
    if (id === null || id === undefined) return null;
    if (!Number.isFinite(id) || id <= 0) return null;
    return id;
  }

  function normalizeCharmPinsInPlace(): void {
    const catalogStore = useCatalogStore();
    const cat = catalogStore.catalog;
    const skills = emptyCharmSkillPins();
    for (let i = 0; i < CHARM_PIN_MAX_SKILLS; i++) {
      const raw = pinCharmSkills.value[i];
      const skillId = normalizeSkillId(raw?.skillId ?? null);
      skills[i] = {
        skillId,
        level: clampPinnedCharmSkillLevel(cat, skillId, i, raw?.level ?? 1),
      };
    }
    pinCharmSkills.value = skills;

    const slots = emptyCharmSlots();
    for (let i = 0; i < CHARM_PIN_MAX_SLOTS; i++) {
      slots[i] = normalizeCharmSlotPin(pinCharmSlots.value[i]);
    }
    pinCharmSlots.value = slots;
  }

  function loadPinsFromStorage(): void {
    const stored = readStoredPins();
    if (!stored) return;
    const catalogStore = useCatalogStore();
    const cat = catalogStore.catalog;
    const skills = emptyCharmSkillPins();
    for (let i = 0; i < CHARM_PIN_MAX_SKILLS; i++) {
      const raw = stored.charmSkills[i];
      const skillId = normalizeSkillId(raw?.skillId ?? null);
      skills[i] = {
        skillId,
        level: clampPinnedCharmSkillLevel(cat, skillId, i, raw?.level ?? 1),
      };
    }
    pinCharmSkills.value = skills;

    const slots = emptyCharmSlots();
    const storedSlots = stored.charmSlots ?? [];
    for (let i = 0; i < CHARM_PIN_MAX_SLOTS; i++) {
      slots[i] = normalizeCharmSlotPin(storedSlots[i]);
    }
    pinCharmSlots.value = slots;

    pinGogmaSetId.value = normalizeSkillId(stored.gogmaSetSkillId);
    pinGogmaGroupId.value = normalizeSkillId(stored.gogmaGroupSkillId);
  }

  function persistPins(): void {
    pinGogmaSetId.value = normalizeSkillId(pinGogmaSetId.value);
    pinGogmaGroupId.value = normalizeSkillId(pinGogmaGroupId.value);
    normalizeCharmPinsInPlace();
    writeStoredPins({
      charmSkills: pinCharmSkills.value
        .filter((s) => s.skillId !== null)
        .map((s) => ({ skillId: s.skillId!, level: s.level })),
      charmSlots: pinCharmSlots.value
        .filter((s) => s.size > 0)
        .map((s) => ({ size: s.size, kind: s.kind })),
      gogmaSetSkillId: pinGogmaSetId.value,
      gogmaGroupSkillId: pinGogmaGroupId.value,
    });
  }

  function clearCharmPins(): void {
    pinCharmSkills.value = emptyCharmSkillPins();
    pinCharmSlots.value = emptyCharmSlots();
  }

  /** Explicitly pin a charm with skills but zero decoration holes. */
  function clearCharmSlotsOnly(): void {
    pinCharmSlots.value = emptyCharmSlots();
    persistPins();
  }

  function currentPins(): RandomPins | undefined {
    const pins: RandomPins = {};
    const setId = normalizeSkillId(pinGogmaSetId.value);
    const groupId = normalizeSkillId(pinGogmaGroupId.value);

    const catalogStore = useCatalogStore();
    const cat = catalogStore.catalog;
    const skills = pinCharmSkills.value
      .map((s, i) => {
        const skillId = normalizeSkillId(s.skillId);
        return {
          skillId,
          level: clampPinnedCharmSkillLevel(cat, skillId, i, s.level),
        };
      })
      .filter((s) => s.skillId !== null)
      .map((s) => ({ skillId: s.skillId!, level: s.level }));
    const slots = pinCharmSlots.value
      .map(normalizeCharmSlotPin)
      .filter((s) => s.size > 0);
    if (skills.length > 0 || slots.length > 0) {
      pins.charm = { skills, slots };
    }
    // Either half may be "none" so a bad roll does not skew the calc.
    if (setId !== null || groupId !== null) {
      pins.gogma = {
        ...(setId !== null ? { setSkillId: setId } : {}),
        ...(groupId !== null ? { groupSkillId: groupId } : {}),
      };
    }
    if (!pins.charm && !pins.gogma) return undefined;
    return pins;
  }

  function baselineTargets() {
    const cat = useCatalogStore().catalog;
    if (!cat) return [];
    return targetsForElement(
      cat,
      element.value,
      weaponKind.value,
      gogmaFocus.value,
      weaponKind.value === "heavy-bowgun" ? hbgSpecialAmmo.value : undefined,
    );
  }

  function resolveTargets() {
    const cat = useCatalogStore().catalog;
    if (!cat) return [];
    const custom = advancedPriority.value ? activeCustomList.value : null;
    if (custom) {
      const targets = targetsFromCustomList(cat, custom, packFloors.value);
      if (targets.length > 0) return targets;
    }
    return baselineTargets();
  }

  function buildBaseRequest(
    targets: OptimizeRequest["targets"],
  ): OptimizeRequest {
    const reinforcementFocus =
      gogmaFocus.value === "element" ? "element" : "raw";
    return {
      weaponKind: weaponKind.value,
      targets,
      // Wider beam so high-WEX pieces with set tags (Arkvulcan γ) still compete
      // with "clean" flex heads (Analytic E.Y.E.) instead of falling off early.
      beamPerSlot: 6,
      topN: 3,
      mode: "ideal",
      gogmaFocus: gogmaFocus.value,
      idealReinforcements: idealReinforcementsFor(
        weaponKind.value,
        reinforcementFocus,
      ),
      assumeTranscendence: assumeTranscendence.value,
      transcendenceEntries: TRANSCENDENCE_PROFILE.entries.map((e) => {
        const row: {
          armorId?: number;
          rarity?: number;
          slotsAfter?: number[];
          defenseBonus?: number;
        } = {};
        if (e.armorId !== undefined) row.armorId = e.armorId;
        if (e.rarity !== undefined) row.rarity = e.rarity;
        if (e.slotsAfter !== undefined) row.slotsAfter = e.slotsAfter;
        if (e.defenseBonus !== undefined) row.defenseBonus = e.defenseBonus;
        return row;
      }),
      ...(TRANSCENDENCE_PROFILE.slotUpgradeRule
        ? { transcendenceSlotRule: TRANSCENDENCE_PROFILE.slotUpgradeRule }
        : {}),
      gogmaRng: {
        setPoolSize: GOGMA_RNG_PROFILE.setPoolSize,
        groupPoolSize: GOGMA_RNG_PROFILE.groupPoolSize,
        excludeNameSubstrings: gogmaExcludeNameSubstringsFor(
          weaponKind.value,
          GOGMA_RNG_PROFILE.excludeNameSubstrings,
        ),
        skillPreferences: mergeGogmaSkillPreferences(
          Object.fromEntries(
            GOGMA_RNG_PROFILE.skillPreferences.map((p) => [
              p.skillName,
              p.weight,
            ]),
          ),
          weaponKind.value,
        ),
        attribution: {
          tag: GOGMA_RNG_PROFILE.attribution.tag,
          source: [
            GOGMA_RNG_PROFILE.attribution.source,
            ...(weaponExpertPackFor(weaponKind.value)?.sources ?? []),
          ].join(" ; "),
        },
      },
      charmRng: {
        tiers: CHARM_RNG_PROFILE.tiers.map((t) => ({
          name: t.name,
          probability: t.probability,
        })),
        attribution: {
          tag: CHARM_RNG_PROFILE.attribution.tag,
          source: CHARM_RNG_PROFILE.attribution.source,
        },
      },
    };
  }

  async function runOptimize(): Promise<void> {
    const catalogStore = useCatalogStore();
    if (!catalogStore.catalog || !catalogStore.snapshot) return;

    const generation = bumpOptimizeGeneration();
    running.value = true;
    runError.value = null;
    result.value = null;

    try {
      const targets = resolveTargets();
      if (targets.length === 0) {
        runError.value = "No skill targets resolved for this objective.";
        return;
      }

      const cat = catalogStore.catalog;
      const snap = catalogStore.snapshot;
      const baseReq = buildBaseRequest(targets);

      if (buildMode.value === "pinned") {
        const pins = currentPins();
        if (!pins) {
          runError.value =
            "Fijá un talismán y/o al menos un skill Gogma (set o group) para calcular.";
          result.value = {
            mode: "pinned",
            objective: "weighted-skills",
            builds: [],
          };
          return;
        }

        const includeElement = wantsElementSkills(
          element.value,
          weaponKind.value,
          gogmaFocus.value,
        );
        const pinnedTargets = augmentTargetsWithPins(
          (name) => findSkillIdByName(cat, name),
          (id) => cat.skills.get(id)?.name,
          targets,
          pins,
          { includeElementSynergies: includeElement },
        );

        await ensureOptimizeWorkerReady(cat, snap);
        if (generation !== currentOptimizeGeneration()) return;
        const optimized = await optimizeInWorker({
          mode: "pinned",
          generation,
          request: {
            ...baseReq,
            mode: "pinned",
            pins,
            targets: pinnedTargets,
          },
        });
        if (generation !== currentOptimizeGeneration()) return;
        result.value = optimized;
        return;
      }

      await ensureOptimizeWorkerReady(cat, snap);
      if (generation !== currentOptimizeGeneration()) return;

      const optimized = await optimizeInWorker({
        mode: buildMode.value,
        generation,
        request: baseReq,
      });
      if (generation !== currentOptimizeGeneration()) return;
      result.value = optimized;
    } catch (e) {
      if (generation !== currentOptimizeGeneration()) return;
      const message = e instanceof Error ? e.message : String(e);
      if (message === "Optimize cancelled") return;
      runError.value = message;
    } finally {
      if (generation === currentOptimizeGeneration()) {
        running.value = false;
      }
    }
  }

  const farmFirst = computed((): MarginalGain[] => {
    if (buildMode.value !== "pinned") return [];
    return result.value?.marginal ?? [];
  });

  const bestBuild = computed(
    (): ScoredBuild | undefined => result.value?.builds[0],
  );

  /**
   * Required skills (user choice or weapon floor) the best build could not
   * reach — it is the closest one found, so say so instead of staying silent.
   */
  const unmetRequirements = computed(
    (): Array<{ skillName: string; required: number; got: number }> => {
      const build = bestBuild.value;
      const cat = useCatalogStore().catalog;
      if (!build || !cat) return [];
      const out: Array<{ skillName: string; required: number; got: number }> = [];
      for (const t of resolveTargets()) {
        if (t.minLevel === undefined) continue;
        const got = build.skills.find((s) => s.skillId === t.skillId)?.level ?? 0;
        const name = cat.skills.get(t.skillId)?.name;
        if (got < t.minLevel && name) {
          out.push({ skillName: name, required: t.minLevel, got });
        }
      }
      return out;
    },
  );

  // Clear stale loadout when objectives / pins change; invalidate in-flight runs.
  // Does NOT auto-run optimize — user must click Calcular.
  watch(
    [
      weaponKind,
      element,
      gogmaFocus,
      hbgSpecialAmmo,
      advancedPriority,
      customLists,
      assumeTranscendence,
      pinCharmSkills,
      pinCharmSlots,
      pinGogmaSetId,
      pinGogmaGroupId,
      buildMode,
    ],
    () => {
      clearOptimizeOutcome();
      running.value = false;
    },
    { deep: true },
  );

  return {
    weaponKind,
    objectiveMode,
    element,
    gogmaFocus,
    hbgSpecialAmmo,
    advancedPriority,
    activeCustomList,
    priorityDeviations,
    setAdvancedPriority,
    priorityColumns,
    moveCustomRowToColumn,
    removeCustomRow,
    addCustomRow,
    setCustomLevel,
    setCustomRequired,
    isRowRequired,
    restoreCustomList,
    buildMode,
    pinCharmSkills,
    pinCharmSlots,
    pinGogmaSetId,
    pinGogmaGroupId,
    result,
    running,
    runError,
    assumeTranscendence,
    plugins,
    activePlugin,
    skillPriority,
    hasCharmPin,
    hasPins,
    farmFirst,
    bestBuild,
    unmetRequirements,
    loadPinsFromStorage,
    persistPins,
    clearCharmPins,
    clearCharmSlotsOnly,
    runOptimize,
  };
});
