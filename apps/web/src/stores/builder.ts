import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import {
  CHARM_RNG_PROFILE,
  GOGMA_RNG_PROFILE,
  TRANSCENDENCE_PROFILE,
  idealReinforcementsFor,
  metaProfilesForWeapon,
  weaponSkillPriorityFor,
  type MetaProfile,
} from "@buildsmith/data";
import {
  enabledPlugins,
  getPlugin,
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
  defaultPartWeights,
  elementFromMonster,
  reachableCatalog,
  targetsForElement,
  targetsFromMetaProfile,
  type ElementKey,
  type PartWeight,
} from "../lib/objectives";
import { readStoredPins, writeStoredPins } from "../lib/catalog-cache";
import { useCatalogStore } from "./catalog";

export type ObjectiveMode = "element" | "monster" | "meta";

export const useBuilderStore = defineStore("builder", () => {
  const weaponKind = ref<WeaponKind>("bow");
  const objectiveMode = ref<ObjectiveMode>("element");
  const element = ref<ElementKey>("fire");
  /** Gogma Tarred Device Focus — drives weapon row + ammo/coating overlay. */
  const gogmaFocus = ref<GogmaFocus>("element");
  const monsterId = ref<number | null>(null);
  const metaProfileId = ref<string | null>(null);
  const partWeights = ref<PartWeight[]>([]);

  const pinCharmSkillId = ref<number | null>(null);
  const pinCharmLevel = ref(1);
  const pinGogmaSetId = ref<number | null>(null);
  const pinGogmaGroupId = ref<number | null>(null);

  const ideal = ref<OptimizeResult | null>(null);
  const reachable = ref<OptimizeResult | null>(null);
  const pinned = ref<OptimizeResult | null>(null);
  const running = ref(false);
  const runError = ref<string | null>(null);
  /** Ideal assumes deterministic transcendence (rules.md); community slot rule. */
  const assumeTranscendence = ref(true);

  const plugins = computed(() => enabledPlugins());
  const activePlugin = computed(() => getPlugin(weaponKind.value));
  const metaProfiles = computed(() =>
    metaProfilesForWeapon(weaponKind.value as MetaProfile["weaponKind"]),
  );
  const skillPriority = computed(() =>
    weaponSkillPriorityFor(weaponKind.value as MetaProfile["weaponKind"]),
  );

  const hasPins = computed(
    () =>
      pinCharmSkillId.value !== null ||
      (pinGogmaSetId.value !== null && pinGogmaGroupId.value !== null),
  );

  function syncPartWeights(): void {
    const catalogStore = useCatalogStore();
    if (!catalogStore.snapshot || monsterId.value === null) {
      partWeights.value = [];
      return;
    }
    const dtype = activePlugin.value?.damageType ?? "pierce";
    partWeights.value = defaultPartWeights(
      catalogStore.snapshot,
      monsterId.value,
      dtype,
    );
  }

  watch([monsterId, weaponKind], () => {
    if (objectiveMode.value === "monster") syncPartWeights();
  });

  function loadPinsFromStorage(): void {
    const stored = readStoredPins();
    if (!stored) return;
    const first = stored.charmSkills[0];
    pinCharmSkillId.value = first?.skillId ?? null;
    pinCharmLevel.value = first?.level ?? 1;
    pinGogmaSetId.value = stored.gogmaSetSkillId;
    pinGogmaGroupId.value = stored.gogmaGroupSkillId;
  }

  function persistPins(): void {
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
    if (pinCharmSkillId.value !== null) {
      pins.charm = {
        skills: [
          { skillId: pinCharmSkillId.value, level: pinCharmLevel.value },
        ],
        slots: [],
      };
    }
    if (pinGogmaSetId.value !== null && pinGogmaGroupId.value !== null) {
      pins.gogma = {
        setSkillId: pinGogmaSetId.value,
        groupSkillId: pinGogmaGroupId.value,
      };
    }
    if (!pins.charm && !pins.gogma) return undefined;
    return pins;
  }

  function resolveTargets() {
    const catalogStore = useCatalogStore();
    const cat = catalogStore.catalog;
    const snap = catalogStore.snapshot;
    if (!cat || !snap) return [];

    if (objectiveMode.value === "meta" && metaProfileId.value) {
      const profile = metaProfiles.value.find(
        (p) => p.id === metaProfileId.value,
      );
      if (profile) return targetsFromMetaProfile(cat, profile);
    }

    if (objectiveMode.value === "monster" && monsterId.value !== null) {
      const ele = elementFromMonster(snap, monsterId.value);
      return targetsForElement(
        cat,
        ele,
        weaponKind.value,
        gogmaFocus.value,
      );
    }
    return targetsForElement(
      cat,
      element.value,
      weaponKind.value,
      gogmaFocus.value,
    );
  }

  async function runOptimize(): Promise<void> {
    const catalogStore = useCatalogStore();
    if (!catalogStore.catalog || !catalogStore.snapshot) return;

    running.value = true;
    runError.value = null;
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

      const reinforcementFocus =
        gogmaFocus.value === "element" ? "element" : "raw";
      const baseReq: OptimizeRequest = {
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

      const cat = catalogStore.catalog;
      const snap = catalogStore.snapshot;

      ideal.value = optimizeBuild(cat, {
        ...baseReq,
        mode: "ideal",
      });
      await new Promise<void>((r) => setTimeout(r, 0));

      const reachCat = reachableCatalog(cat, snap);
      reachable.value = optimizeBuild(reachCat, {
        ...baseReq,
        mode: "ideal",
      });
      await new Promise<void>((r) => setTimeout(r, 0));

      const pins = currentPins();
      if (pins) {
        pinned.value = optimizeBuild(cat, {
          ...baseReq,
          mode: "pinned",
          pins,
        });
      } else {
        pinned.value = {
          mode: "pinned",
          objective: "weighted-skills",
          builds: [],
        };
      }
    } catch (e) {
      runError.value = e instanceof Error ? e.message : String(e);
    } finally {
      running.value = false;
    }
  }

  const farmFirst = computed((): MarginalGain[] => {
    return pinned.value?.marginal ?? [];
  });

  const bestIdeal = computed(
    (): ScoredBuild | undefined => ideal.value?.builds[0],
  );
  const bestReachable = computed(
    (): ScoredBuild | undefined => reachable.value?.builds[0],
  );
  const bestPinned = computed(
    (): ScoredBuild | undefined => pinned.value?.builds[0],
  );

  return {
    weaponKind,
    objectiveMode,
    element,
    gogmaFocus,
    monsterId,
    metaProfileId,
    partWeights,
    pinCharmSkillId,
    pinCharmLevel,
    pinGogmaSetId,
    pinGogmaGroupId,
    ideal,
    reachable,
    pinned,
    running,
    runError,
    assumeTranscendence,
    plugins,
    activePlugin,
    metaProfiles,
    skillPriority,
    hasPins,
    farmFirst,
    bestIdeal,
    bestReachable,
    bestPinned,
    syncPartWeights,
    loadPinsFromStorage,
    persistPins,
    runOptimize,
  };
});
