import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import {
  CHARM_RNG_PROFILE,
  GOGMA_RNG_PROFILE,
  TRANSCENDENCE_PROFILE,
  augmentTargetsWithPins,
  idealReinforcementsFor,
  weaponSkillPriorityFor,
  type HbgSpecialAmmo,
  type MetaProfile,
} from "@buildsmith/data";
import {
  enabledPlugins,
  getPlugin,
  idealCharmFromTargets,
  optimizeBuild,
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
  reachableCatalog,
  targetsForElement,
  wantsElementSkills,
  type ElementKey,
} from "../lib/objectives";
import { readStoredPins, writeStoredPins } from "../lib/catalog-cache";
import { useCatalogStore } from "./catalog";

/** Objective is element-only in the primary flow (ADR flow redesign). */
export type ObjectiveMode = "element";

/** Which single build case to calculate. */
export type BuildMode = "ideal" | "reachable" | "pinned";

export const useBuilderStore = defineStore("builder", () => {
  const weaponKind = ref<WeaponKind>("bow");
  const objectiveMode = ref<ObjectiveMode>("element");
  const element = ref<ElementKey>("fire");
  /** Gogma Tarred Device Focus — drives weapon row + ammo/coating overlay. */
  const gogmaFocus = ref<GogmaFocus>("element");
  /** HBG Ignition Mode primary special — Wyvernblast / Heart / Piercer / none. */
  const hbgSpecialAmmo = ref<HbgSpecialAmmo>("wyvernblast");
  const buildMode = ref<BuildMode>("ideal");

  const pinCharmSkillId = ref<number | null>(null);
  const pinCharmLevel = ref(1);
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

  const hasPins = computed(
    () =>
      pinCharmSkillId.value !== null ||
      (pinGogmaSetId.value !== null && pinGogmaGroupId.value !== null),
  );

  /** Set XOR group selected — Gogma pin needs both or it is silently dropped. */
  const gogmaPinIncomplete = computed(() => {
    const hasSet = pinGogmaSetId.value !== null;
    const hasGroup = pinGogmaGroupId.value !== null;
    return hasSet !== hasGroup;
  });

  function normalizeSkillId(id: number | null | undefined): number | null {
    if (id === null || id === undefined) return null;
    if (!Number.isFinite(id) || id <= 0) return null;
    return id;
  }

  function loadPinsFromStorage(): void {
    const stored = readStoredPins();
    if (!stored) return;
    const first = stored.charmSkills[0];
    pinCharmSkillId.value = normalizeSkillId(first?.skillId ?? null);
    pinCharmLevel.value = first?.level ?? 1;
    pinGogmaSetId.value = normalizeSkillId(stored.gogmaSetSkillId);
    pinGogmaGroupId.value = normalizeSkillId(stored.gogmaGroupSkillId);
  }

  function persistPins(): void {
    pinGogmaSetId.value = normalizeSkillId(pinGogmaSetId.value);
    pinGogmaGroupId.value = normalizeSkillId(pinGogmaGroupId.value);
    pinCharmSkillId.value = normalizeSkillId(pinCharmSkillId.value);
    writeStoredPins({
      charmSkills:
        pinCharmSkillId.value !== null
          ? [{ skillId: pinCharmSkillId.value, level: pinCharmLevel.value }]
          : [],
      gogmaSetSkillId: pinGogmaSetId.value,
      gogmaGroupSkillId: pinGogmaGroupId.value,
    });
  }

  function currentPins(): RandomPins | undefined {
    const pins: RandomPins = {};
    const charmId = normalizeSkillId(pinCharmSkillId.value);
    const setId = normalizeSkillId(pinGogmaSetId.value);
    const groupId = normalizeSkillId(pinGogmaGroupId.value);
    if (charmId !== null) {
      pins.charm = {
        skills: [{ skillId: charmId, level: pinCharmLevel.value }],
        slots: [],
      };
    }
    // Gogma Artian always rolls set+group together — both pins required.
    if (setId !== null && groupId !== null) {
      pins.gogma = { setSkillId: setId, groupSkillId: groupId };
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
      beamPerSlot: 3,
      topN: 1,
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
        excludeNameSubstrings: GOGMA_RNG_PROFILE.excludeNameSubstrings,
        skillPreferences: Object.fromEntries(
          GOGMA_RNG_PROFILE.skillPreferences.map((p) => [
            p.skillName,
            p.weight,
          ]),
        ),
        attribution: {
          tag: GOGMA_RNG_PROFILE.attribution.tag,
          source: GOGMA_RNG_PROFILE.attribution.source,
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

    running.value = true;
    runError.value = null;
    result.value = null;
    // Double rAF so the loader paints before the sync beam blocks the main thread.
    await new Promise<void>((r) => {
      requestAnimationFrame(() => requestAnimationFrame(() => r()));
    });
    try {
      const targets = resolveTargets();
      if (targets.length === 0) {
        runError.value = "No skill targets resolved for this objective.";
        return;
      }

      const cat = catalogStore.catalog;
      const snap = catalogStore.snapshot;
      const baseReq = buildBaseRequest(targets);

      if (buildMode.value === "ideal") {
        const idealCharm = idealCharmFromTargets(cat, targets);
        result.value = optimizeBuild(cat, {
          ...baseReq,
          mode: "ideal",
          pins: { charm: idealCharm },
          // After DPS gems, leftover holes get comfort jewels (marked swappable).
          fillLeftoverWithComfort: true,
        });
        return;
      }

      if (buildMode.value === "reachable") {
        // Top weapons OK; craftable talisman; reserve armor holes for comfort jewels.
        const reachCat = reachableCatalog(cat, snap);
        result.value = optimizeBuild(reachCat, {
          ...baseReq,
          mode: "ideal",
          reserveComfortSlots: 3,
        });
        return;
      }

      // pinned
      const pins = currentPins();
      if (!pins) {
        runError.value =
          "Fijá un talismán o el par Gogma set+group para calcular.";
        result.value = {
          mode: "pinned",
          objective: "weighted-skills",
          builds: [],
        };
        return;
      }
      if (gogmaPinIncomplete.value) {
        runError.value =
          "Gogma necesita set y group. Completá ambos o dejá los dos vacíos.";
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
      result.value = optimizeBuild(cat, {
        ...baseReq,
        mode: "pinned",
        pins,
        targets: pinnedTargets,
      });
    } catch (e) {
      runError.value = e instanceof Error ? e.message : String(e);
    } finally {
      running.value = false;
    }
  }

  const farmFirst = computed((): MarginalGain[] => {
    if (buildMode.value !== "pinned") return [];
    return result.value?.marginal ?? [];
  });

  const bestBuild = computed(
    (): ScoredBuild | undefined => result.value?.builds[0],
  );

  watch(buildMode, () => {
    // Clear stale result when switching modes; user recalculates.
    result.value = null;
    runError.value = null;
  });

  return {
    weaponKind,
    objectiveMode,
    element,
    gogmaFocus,
    hbgSpecialAmmo,
    buildMode,
    pinCharmSkillId,
    pinCharmLevel,
    pinGogmaSetId,
    pinGogmaGroupId,
    gogmaPinIncomplete,
    result,
    running,
    runError,
    assumeTranscendence,
    plugins,
    activePlugin,
    skillPriority,
    hasPins,
    farmFirst,
    bestBuild,
    loadPinsFromStorage,
    persistPins,
    runOptimize,
  };
});
