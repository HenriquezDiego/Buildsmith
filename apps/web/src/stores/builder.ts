import { defineStore } from "pinia";
import { computed, nextTick, ref, watch } from "vue";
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
  findSkillIdByName,
  targetsForElement,
  wantsElementSkills,
  type ObjectiveKey,
} from "../lib/objectives";
import { readStoredPins, writeStoredPins } from "../lib/catalog-cache";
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
import type { SharedBuild } from "../lib/share-build";
import {
  bumpOptimizeGeneration,
  currentOptimizeGeneration,
  ensureOptimizeWorkerReady,
  optimizeInWorker,
} from "../workers/optimize-client";
import { useCatalogStore } from "./catalog";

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

  function shareSnapshot(dataVersion: string | null): SharedBuild {
    return {
      weapon: weaponKind.value,
      element: element.value,
      focus: gogmaFocus.value,
      hbg: hbgSpecialAmmo.value,
      mode: buildMode.value,
      charmSkills: pinCharmSkills.value.flatMap((skill, index) =>
        skill.skillId === null
          ? []
          : [{ index, skillId: skill.skillId, level: skill.level }],
      ),
      charmSlots: pinCharmSlots.value.flatMap((slot, index) =>
        slot.size > 0 ? [{ index, size: slot.size, kind: slot.kind }] : [],
      ),
      gogmaSetId: pinGogmaSetId.value,
      gogmaGroupId: pinGogmaGroupId.value,
      ...(dataVersion ? { dataVersion } : {}),
    };
  }

  /**
   * Replace the current setup with a shared link. Does not write local pins.
   * Waits a tick so the stale-result watcher settles before a new optimize.
   */
  async function applySharedBuild(shared: SharedBuild): Promise<void> {
    weaponKind.value = shared.weapon;
    element.value = shared.element;
    gogmaFocus.value = shared.focus;
    hbgSpecialAmmo.value = shared.hbg;
    buildMode.value = shared.mode;

    const skills = emptyCharmSkillPins();
    for (const skill of shared.charmSkills) {
      skills[skill.index] = { skillId: skill.skillId, level: skill.level };
    }
    pinCharmSkills.value = skills;

    const slots = emptyCharmSlots();
    for (const slot of shared.charmSlots) {
      slots[slot.index] = { size: slot.size, kind: slot.kind };
    }
    pinCharmSlots.value = slots;

    pinGogmaSetId.value = shared.gogmaSetId;
    pinGogmaGroupId.value = shared.gogmaGroupId;
    normalizeCharmPinsInPlace();
    await nextTick();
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

  function resolveTargets() {
    const catalogStore = useCatalogStore();
    const cat = catalogStore.catalog;
    if (!cat) return [];
    return targetsForElement(
      cat,
      element.value,
      weaponKind.value,
      gogmaFocus.value,
      weaponKind.value === "heavy-bowgun" ? hbgSpecialAmmo.value : undefined,
    );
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

  // Clear stale loadout when objectives / pins change; invalidate in-flight runs.
  // Does NOT auto-run optimize — user must click Calcular.
  watch(
    [
      weaponKind,
      element,
      gogmaFocus,
      hbgSpecialAmmo,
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
    loadPinsFromStorage,
    shareSnapshot,
    applySharedBuild,
    persistPins,
    clearCharmPins,
    clearCharmSlotsOnly,
    runOptimize,
  };
});
