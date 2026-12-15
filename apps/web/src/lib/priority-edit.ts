import { maxSkillLevel, type EquipmentCatalog } from "@buildsmith/engine";
import { findSkillIdByName, type ResolvedSkillTarget } from "./objectives";

/**
 * Advanced skill-priority editing.
 *
 * The user edits an ordered list of skills with a level each. Weights are never
 * typed: they come from the position in the list (see {@link weightAt}).
 */

export type CustomPriorityRow = {
  skillName: string;
  /** Target level, always within [1, max rank of the skill]. */
  level: number;
  /**
   * Display column the user moved the skill to (Core, Weapon…). When absent
   * the skill stays in the community baseline's column. Only grouping — the
   * weight still comes from the global position.
   */
  role?: string;
  /**
   * The build must reach `level` of this skill. Explicit user choice; when
   * absent, a weapon-pack floor applies only while the level equals the floor
   * (lists saved before this option existed).
   */
  required?: boolean;
};

/** Whether the optimizer must reach this row's level (user choice or pack floor). */
export function isRequired(
  row: CustomPriorityRow,
  floors: Readonly<Record<string, number>> = {},
): boolean {
  return row.required ?? floors[row.skillName] === row.level;
}

/** Column order of the skill-priority grid. */
export const PRIORITY_ROLES = [
  "core",
  "weapon",
  "element",
  "comfort",
  "filler",
] as const;
export type PriorityRole = (typeof PRIORITY_ROLES)[number];

/** Column a row is shown in: its own role, else the baseline's, else Core. */
export function columnRole(
  row: CustomPriorityRow,
  baseRoles: ReadonlyMap<string, string>,
): string {
  return row.role ?? baseRoles.get(row.skillName) ?? "core";
}

export type CustomPriorityList = {
  rows: CustomPriorityRow[];
  /**
   * Base weights sorted descending, captured when the list was created.
   * Position i uses slot i, so moving a skill never changes the set of numbers.
   */
  slots: number[];
};

const WEIGHT_STEP = 0.1;
const WEIGHT_FLOOR = 0.1;

/** Weight for position `index` (0-based); past the slots it keeps stepping down. */
export function weightAt(slots: readonly number[], index: number): number {
  if (index < slots.length) return slots[index]!;
  const last = slots[slots.length - 1] ?? 1;
  const steps = index - slots.length + 1;
  return Math.max(WEIGHT_FLOOR, round2(last - WEIGHT_STEP * steps));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function maxLevelByName(
  catalog: EquipmentCatalog,
  skillName: string,
): number | undefined {
  const id = findSkillIdByName(catalog, skillName);
  if (id === undefined) return undefined;
  const skill = catalog.skills.get(id);
  return skill ? maxSkillLevel(skill) : undefined;
}

export function clampLevel(level: number, max: number): number {
  const whole = Number.isFinite(level) ? Math.round(level) : 1;
  return Math.min(Math.max(whole, 1), Math.max(max, 1));
}

/** Build the starting list from the targets the optimizer would use by default. */
export function createCustomList(
  catalog: EquipmentCatalog,
  targets: readonly ResolvedSkillTarget[],
): CustomPriorityList {
  const sorted = [...targets].sort((a, b) => b.weight - a.weight);
  const rows: CustomPriorityRow[] = [];
  for (const t of sorted) {
    const skill = catalog.skills.get(t.skillId);
    if (!skill) continue;
    const max = maxSkillLevel(skill);
    const wanted = Math.max(t.minLevel ?? 0, t.usefulLevel ?? max);
    rows.push({ skillName: skill.name, level: clampLevel(wanted, max) });
  }
  return { rows, slots: sorted.map((t) => t.weight) };
}

/**
 * Move a skill to `targetIndex` inside column `targetRole` (index counted
 * without the moved skill). The global order — which sets the weights — puts
 * it right before the skill now at that spot, or after the column's last skill.
 */
export function moveToColumn(
  list: CustomPriorityList,
  skillName: string,
  targetRole: string,
  targetIndex: number,
  baseRoles: ReadonlyMap<string, string>,
): CustomPriorityList {
  const moving = list.rows.find((r) => r.skillName === skillName);
  if (!moving) return list;
  const rest = list.rows.filter((r) => r.skillName !== skillName);
  const column = rest.filter((r) => columnRole(r, baseRoles) === targetRole);
  const index = Math.min(Math.max(targetIndex, 0), column.length);

  let insertAt = rest.length;
  if (index < column.length) {
    insertAt = rest.indexOf(column[index]!);
  } else if (column.length > 0) {
    insertAt = rest.indexOf(column[column.length - 1]!) + 1;
  }
  const rows = [...rest];
  rows.splice(insertAt, 0, { ...moving, role: targetRole });
  return { rows, slots: list.slots };
}

export function removeRow(
  list: CustomPriorityList,
  skillName: string,
): CustomPriorityList {
  return {
    rows: list.rows.filter((r) => r.skillName !== skillName),
    slots: list.slots,
  };
}

/** Append a skill at the end of the list (lowest priority). */
export function addRow(
  catalog: EquipmentCatalog,
  list: CustomPriorityList,
  skillName: string,
  role: string = "filler",
): CustomPriorityList {
  if (list.rows.some((r) => r.skillName === skillName)) return list;
  const max = maxLevelByName(catalog, skillName);
  if (max === undefined) return list;
  return {
    rows: [...list.rows, { skillName, level: clampLevel(max, max), role }],
    slots: list.slots,
  };
}

export function setRowLevel(
  catalog: EquipmentCatalog,
  list: CustomPriorityList,
  skillName: string,
  level: number,
  floors: Readonly<Record<string, number>> = {},
): CustomPriorityList {
  const max = maxLevelByName(catalog, skillName);
  if (max === undefined) return list;
  const next = clampLevel(level, max);
  return {
    rows: list.rows.map((r) =>
      // A required skill stays required at the new level.
      r.skillName === skillName
        ? { ...r, level: next, ...(isRequired(r, floors) ? { required: true } : {}) }
        : r,
    ),
    slots: list.slots,
  };
}

/** Mark / unmark a skill as required at its current level. */
export function setRowRequired(
  list: CustomPriorityList,
  skillName: string,
  required: boolean,
): CustomPriorityList {
  return {
    rows: list.rows.map((r) =>
      r.skillName === skillName ? { ...r, required } : r,
    ),
    slots: list.slots,
  };
}

/**
 * Optimizer targets from the user's list. The user's level is the soft cap;
 * required rows (see {@link isRequired}) also become a hard floor at that level.
 */
export function targetsFromCustomList(
  catalog: EquipmentCatalog,
  list: CustomPriorityList,
  floors: Readonly<Record<string, number>> = {},
): ResolvedSkillTarget[] {
  const targets: ResolvedSkillTarget[] = [];
  list.rows.forEach((row, index) => {
    const id = findSkillIdByName(catalog, row.skillName);
    if (id === undefined) return;
    const target: ResolvedSkillTarget = {
      skillId: id,
      weight: weightAt(list.slots, index),
      usefulLevel: row.level,
    };
    if (isRequired(row, floors)) target.minLevel = row.level;
    targets.push(target);
  });
  return targets;
}

export type PriorityDeviation = {
  skillName: string;
  kind: "removed" | "lowered" | "relaxed";
  /** Level the community baseline uses (for "lowered"). */
  baseLevel?: number;
};

/**
 * Essential skills (floors + core/weapon roles) the user removed or lowered,
 * so the UI can show an informational notice. Never blocks anything.
 */
export function essentialDeviations(
  list: CustomPriorityList,
  base: CustomPriorityList,
  essential: ReadonlySet<string>,
  floors: Readonly<Record<string, number>> = {},
): PriorityDeviation[] {
  const out: PriorityDeviation[] = [];
  for (const row of base.rows) {
    if (!essential.has(row.skillName)) continue;
    const now = list.rows.find((r) => r.skillName === row.skillName);
    if (!now) {
      out.push({ skillName: row.skillName, kind: "removed" });
    } else if (now.level < row.level) {
      out.push({
        skillName: row.skillName,
        kind: "lowered",
        baseLevel: row.level,
      });
    } else if (floors[row.skillName] !== undefined && !isRequired(now, floors)) {
      // Community says "never below this", the user made it optional.
      out.push({ skillName: row.skillName, kind: "relaxed" });
    }
  }
  return out;
}

/** Skills the user may add: anything except set/group bonuses and listed ones. */
export function addableSkillNames(
  catalog: EquipmentCatalog,
  list: CustomPriorityList,
): string[] {
  const taken = new Set(list.rows.map((r) => r.skillName));
  const names: string[] = [];
  for (const skill of catalog.skills.values()) {
    if (skill.kind === "set" || taken.has(skill.name)) continue;
    names.push(skill.name);
  }
  return names.sort((a, b) => a.localeCompare(b));
}

export function priorityKey(
  weaponKind: string,
  objective: string,
  focus: string,
  hbgSpecial: string,
): string {
  return [weaponKind, objective, focus, hbgSpecial].join("|");
}

/** Validate a list read back from storage; returns null when it is unusable. */
export function parseCustomList(raw: unknown): CustomPriorityList | null {
  if (!raw || typeof raw !== "object") return null;
  const { rows, slots } = raw as Record<string, unknown>;
  if (!Array.isArray(rows) || !Array.isArray(slots)) return null;
  const okRows: CustomPriorityRow[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") return null;
    const { skillName, level, role, required } = r as Record<string, unknown>;
    if (typeof skillName !== "string" || typeof level !== "number") return null;
    okRows.push({
      skillName,
      level: Math.max(1, Math.round(level)),
      ...(typeof role === "string" ? { role } : {}),
      ...(typeof required === "boolean" ? { required } : {}),
    });
  }
  const okSlots = slots.filter(
    (s): s is number => typeof s === "number" && Number.isFinite(s),
  );
  if (okSlots.length === 0) return null;
  return { rows: okRows, slots: okSlots };
}
