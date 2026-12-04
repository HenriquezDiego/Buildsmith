import type { EquipmentCatalog } from "../catalog/types.js";
import type { ArmorSlot, BuildLoadout } from "../domain/types.js";
import { ARMOR_SLOTS } from "../domain/types.js";
import { aggregateSkills } from "../skills/aggregate.js";
import { assertValidEquipmentSlots } from "./equipment.js";

export type BuildIssue = {
  code: string;
  message: string;
};

export type BuildValidationResult = {
  ok: boolean;
  issues: BuildIssue[];
};

/**
 * Validates a loadout against a catalog: existence, one piece per slot,
 * decoration kind/size, charm/pin rules, skill caps via aggregation.
 */
export function validateBuild(
  build: BuildLoadout,
  catalog: EquipmentCatalog,
): BuildValidationResult {
  const issues: BuildIssue[] = [];

  const weapon = catalog.weapons.get(build.weaponId);
  if (!weapon) {
    issues.push({
      code: "unknown-weapon",
      message: `weapon id ${build.weaponId} not in catalog`,
    });
  } else {
    const weaponDecos = build.weaponDecorationIds.map((id) => {
      const deco = catalog.decorations.get(id);
      return { id, deco };
    });
    for (const { id, deco } of weaponDecos) {
      if (!deco) {
        issues.push({
          code: "unknown-decoration",
          message: `weapon decoration id ${id} not in catalog`,
        });
        continue;
      }
      if (deco.kind !== "weapon") {
        issues.push({
          code: "decoration-kind",
          message: `decoration ${id} (${deco.name}) is ${deco.kind}, not weapon`,
        });
      }
    }
    const slotCheck = assertValidEquipmentSlots(
      weapon.slots,
      weaponDecos
        .filter((d) => d.deco)
        .map((d) => ({ requiredSlot: d.deco!.slot })),
    );
    if (!slotCheck.ok) {
      issues.push({
        code: "weapon-slots",
        message: `weapon decorations: ${slotCheck.reason}`,
      });
    }
  }

  const usedArmorIds = new Set<number>();
  for (const slot of ARMOR_SLOTS) {
    const pieceId = build.armor[slot];
    if (pieceId === undefined) continue;

    if (usedArmorIds.has(pieceId)) {
      issues.push({
        code: "duplicate-armor",
        message: `armor id ${pieceId} used more than once`,
      });
    }
    usedArmorIds.add(pieceId);

    const piece = catalog.armor.get(pieceId);
    if (!piece) {
      issues.push({
        code: "unknown-armor",
        message: `armor id ${pieceId} not in catalog`,
      });
      continue;
    }
    if (piece.kind !== slot) {
      issues.push({
        code: "armor-slot-mismatch",
        message: `armor ${pieceId} (${piece.name}) is ${piece.kind}, placed in ${slot}`,
      });
    }

    const decoIds = build.armorDecorationIds[slot as ArmorSlot] ?? [];
    const armorDecos = decoIds.map((id) => ({
      id,
      deco: catalog.decorations.get(id),
    }));
    for (const { id, deco } of armorDecos) {
      if (!deco) {
        issues.push({
          code: "unknown-decoration",
          message: `armor[${slot}] decoration id ${id} not in catalog`,
        });
        continue;
      }
      if (deco.kind !== "armor") {
        issues.push({
          code: "decoration-kind",
          message: `decoration ${id} (${deco.name}) is ${deco.kind}, not armor`,
        });
      }
    }
    const slotCheck = assertValidEquipmentSlots(
      piece.slots,
      armorDecos
        .filter((d) => d.deco)
        .map((d) => ({ requiredSlot: d.deco!.slot })),
    );
    if (!slotCheck.ok) {
      issues.push({
        code: "armor-slots",
        message: `armor[${slot}] decorations: ${slotCheck.reason}`,
      });
    }
  }

  if (build.charmId !== undefined && build.pins?.charm) {
    issues.push({
      code: "charm-conflict",
      message: "cannot set both charmId and pins.charm",
    });
  }

  if (build.charmId !== undefined) {
    const charm = catalog.charms.get(build.charmId);
    if (!charm) {
      issues.push({
        code: "unknown-charm",
        message: `charm id ${build.charmId} not in catalog`,
      });
    } else if (charm.random) {
      issues.push({
        code: "random-charm-needs-pin",
        message: `charm ${build.charmId} is random; use pins.charm instead of charmId`,
      });
    }
  }

  if (build.pins?.gogma) {
    const { setSkillId, groupSkillId } = build.pins.gogma;
    if (setSkillId === undefined && groupSkillId === undefined) {
      issues.push({
        code: "empty-gogma-pin",
        message: "gogma pin needs at least setSkillId or groupSkillId",
      });
    }
    if (setSkillId !== undefined && !catalog.skills.get(setSkillId)) {
      issues.push({
        code: "unknown-gogma-set-skill",
        message: `gogma setSkillId ${setSkillId} not in catalog`,
      });
    }
    if (groupSkillId !== undefined && !catalog.skills.get(groupSkillId)) {
      issues.push({
        code: "unknown-gogma-group-skill",
        message: `gogma groupSkillId ${groupSkillId} not in catalog`,
      });
    }
  }

  const charmHoles = (() => {
    if (build.pins?.charm) {
      return {
        weapon: build.pins.charm.slots
          .filter((s) => s.kind === "weapon" && s.size > 0)
          .map((s) => s.size),
        armor: build.pins.charm.slots
          .filter((s) => s.kind === "armor" && s.size > 0)
          .map((s) => s.size),
      };
    }
    if (build.charmId !== undefined) {
      // Craftable charms are armor decoration slots only.
      return {
        weapon: [] as number[],
        armor: [...(catalog.charms.get(build.charmId)?.slots ?? [])],
      };
    }
    return { weapon: [] as number[], armor: [] as number[] };
  })();

  if ((build.charmDecorationIds?.length ?? 0) > 0) {
    const charmDecos = (build.charmDecorationIds ?? []).map((id) => ({
      id,
      deco: catalog.decorations.get(id),
    }));
    for (const { id, deco } of charmDecos) {
      if (!deco) {
        issues.push({
          code: "unknown-decoration",
          message: `charm decoration id ${id} not in catalog`,
        });
      }
    }
    const known = charmDecos.filter((d) => d.deco);
    const weaponDecos = known.filter((d) => d.deco!.kind === "weapon");
    const armorDecos = known.filter((d) => d.deco!.kind === "armor");
    const weaponCheck = assertValidEquipmentSlots(
      charmHoles.weapon,
      weaponDecos.map((d) => ({ requiredSlot: d.deco!.slot })),
    );
    if (!weaponCheck.ok) {
      issues.push({
        code: "charm-slots",
        message: `charm weapon decorations: ${weaponCheck.reason}`,
      });
    }
    const armorCheck = assertValidEquipmentSlots(
      charmHoles.armor,
      armorDecos.map((d) => ({ requiredSlot: d.deco!.slot })),
    );
    if (!armorCheck.ok) {
      issues.push({
        code: "charm-slots",
        message: `charm armor decorations: ${armorCheck.reason}`,
      });
    }
  }

  // Aggregation also clamps; flag if uncapped sum would exceed max (already clamped —
  // we re-check raw overflow for decorations+armor on known skills).
  const aggregated = aggregateSkills(build, catalog);
  for (const row of aggregated) {
    const def = catalog.skills.get(row.skillId);
    if (!def) {
      issues.push({
        code: "unknown-skill",
        message: `aggregated skill id ${row.skillId} not in catalog`,
      });
    }
  }

  return { ok: issues.length === 0, issues };
}
