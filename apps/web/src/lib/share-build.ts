/**
 * Share links carry the build setup (weapon, objective, mode, pins), not the
 * solved armor. There is no backend: the friend's client decodes `?b=` and
 * runs the optimizer again. `dataVersion` is the mhdb snapshot the link was
 * made with, so the UI can warn when catalogs differ.
 *
 * Wire format is versioned JSON in base64url. Key order is part of the
 * contract — existing links must keep decoding.
 */
import type { HbgSpecialAmmo } from "@buildsmith/data";
import type { GogmaFocus, WeaponKind } from "@buildsmith/engine";
import type { ObjectiveKey } from "./objectives";
import {
  CHARM_PIN_MAX_SKILLS,
  CHARM_PIN_MAX_SLOTS,
  clampCharmSkillLevel,
  type CharmSlotKind,
} from "./charm-pins";

export const SHARE_QUERY_KEY = "b";

const WEAPON_KINDS = {
  bow: true,
  "light-bowgun": true,
  "great-sword": true,
  "long-sword": true,
  "sword-shield": true,
  "dual-blades": true,
  hammer: true,
  "hunting-horn": true,
  lance: true,
  gunlance: true,
  "switch-axe": true,
  "charge-blade": true,
  "insect-glaive": true,
  "heavy-bowgun": true,
} as const satisfies Record<WeaponKind, true>;

const OBJECTIVES = {
  fire: true,
  water: true,
  thunder: true,
  ice: true,
  dragon: true,
  raw: true,
  poison: true,
  paralysis: true,
  sleep: true,
  blast: true,
} as const satisfies Record<ObjectiveKey, true>;

const GOGMA_FOCI = {
  attack: true,
  affinity: true,
  element: true,
} as const satisfies Record<GogmaFocus, true>;

const HBG_SPECIALS = {
  none: true,
  wyvernblast: true,
  wyvernheart: true,
  wyvernpiercer: true,
  wyverncounter: true,
} as const satisfies Record<HbgSpecialAmmo, true>;

const BUILD_MODES = {
  ideal: true,
  reachable: true,
  pinned: true,
} as const;

export type SharedBuildMode = keyof typeof BUILD_MODES;

export type SharedCharmSkill = {
  index: number;
  skillId: number;
  level: number;
};

export type SharedCharmSlot = {
  index: number;
  size: number;
  kind: CharmSlotKind;
};

export type SharedBuild = {
  weapon: WeaponKind;
  element: ObjectiveKey;
  focus: GogmaFocus;
  hbg: HbgSpecialAmmo;
  mode: SharedBuildMode;
  charmSkills: SharedCharmSkill[];
  charmSlots: SharedCharmSlot[];
  gogmaSetId: number | null;
  gogmaGroupId: number | null;
  dataVersion?: string;
};

const MAX_TOKEN_LENGTH = 2500;
const DATA_VERSION = /^[\w:.+-]{1,64}$/;

type WireV1 = {
  v: 1;
  w: WeaponKind;
  e: ObjectiveKey;
  f: GogmaFocus;
  m: SharedBuildMode;
  h?: HbgSpecialAmmo;
  /** [index, skillId, level] */
  cs?: [number, number, number][];
  /** [index, size, kind] */
  sl?: [number, number, CharmSlotKind][];
  gs?: number;
  gg?: number;
  d?: string;
};

function isKey<T extends string>(
  map: Record<T, true>,
  value: string,
): value is T {
  return Object.prototype.hasOwnProperty.call(map, value);
}

function positiveInt(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  if (value <= 0 || value > 1_000_000) return null;
  return value;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(token: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return null;
  const padded = token + "=".repeat((4 - (token.length % 4)) % 4);
  const b64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

function encodeWire(wire: WireV1): string {
  const json = JSON.stringify(wire);
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export function encodeShareBuild(build: SharedBuild): string {
  const wire: WireV1 = {
    v: 1,
    w: build.weapon,
    e: build.element,
    f: build.focus,
    m: build.mode,
  };
  if (build.hbg !== "none") wire.h = build.hbg;

  const skills = [...build.charmSkills].sort((a, b) => a.index - b.index);
  if (skills.length > 0) {
    wire.cs = skills.map((skill) => [skill.index, skill.skillId, skill.level]);
  }
  const slots = [...build.charmSlots].sort((a, b) => a.index - b.index);
  if (slots.length > 0) {
    wire.sl = slots.map((slot) => [slot.index, slot.size, slot.kind]);
  }
  if (build.gogmaSetId !== null) wire.gs = build.gogmaSetId;
  if (build.gogmaGroupId !== null) wire.gg = build.gogmaGroupId;
  if (build.dataVersion && DATA_VERSION.test(build.dataVersion)) {
    wire.d = build.dataVersion;
  }
  return encodeWire(wire);
}

function parseCharmSkills(raw: unknown): SharedCharmSkill[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > CHARM_PIN_MAX_SKILLS) return null;
  const seen = new Set<number>();
  const skills: SharedCharmSkill[] = [];
  for (const row of raw) {
    if (!Array.isArray(row) || row.length !== 3) return null;
    const index = row[0];
    const skillId = positiveInt(row[1]);
    const level = row[2];
    if (
      typeof index !== "number" ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= CHARM_PIN_MAX_SKILLS ||
      skillId === null ||
      typeof level !== "number" ||
      !Number.isInteger(level) ||
      level < 1
    ) {
      return null;
    }
    if (seen.has(index)) return null;
    seen.add(index);
    skills.push({
      index,
      skillId,
      level: clampCharmSkillLevel(index, level),
    });
  }
  skills.sort((a, b) => a.index - b.index);
  return skills;
}

function parseCharmSlots(raw: unknown): SharedCharmSlot[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > CHARM_PIN_MAX_SLOTS) return null;
  const seen = new Set<number>();
  const slots: SharedCharmSlot[] = [];
  for (const row of raw) {
    if (!Array.isArray(row) || row.length !== 3) return null;
    const index = row[0];
    const size = row[1];
    const kind = row[2];
    if (
      typeof index !== "number" ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= CHARM_PIN_MAX_SLOTS ||
      typeof size !== "number" ||
      !Number.isInteger(size) ||
      size < 1 ||
      size > 3 ||
      (kind !== "weapon" && kind !== "armor")
    ) {
      return null;
    }
    if (seen.has(index)) return null;
    seen.add(index);
    slots.push({ index, size, kind });
  }
  slots.sort((a, b) => a.index - b.index);
  return slots;
}

export function decodeShareBuild(token: string): SharedBuild | null {
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) return null;
  const bytes = base64UrlToBytes(token);
  if (!bytes) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const row = parsed as Record<string, unknown>;
  if (row.v !== 1) return null;
  if (typeof row.w !== "string" || !isKey(WEAPON_KINDS, row.w)) return null;
  if (typeof row.e !== "string" || !isKey(OBJECTIVES, row.e)) return null;
  if (typeof row.f !== "string" || !isKey(GOGMA_FOCI, row.f)) return null;
  if (typeof row.m !== "string" || !isKey(BUILD_MODES, row.m)) return null;

  let hbg: HbgSpecialAmmo = "none";
  if (row.h !== undefined) {
    if (typeof row.h !== "string" || !isKey(HBG_SPECIALS, row.h)) return null;
    hbg = row.h;
  }

  const charmSkills = parseCharmSkills(row.cs);
  const charmSlots = parseCharmSlots(row.sl);
  if (!charmSkills || !charmSlots) return null;

  let gogmaSetId: number | null = null;
  if (row.gs !== undefined) {
    gogmaSetId = positiveInt(row.gs);
    if (gogmaSetId === null) return null;
  }
  let gogmaGroupId: number | null = null;
  if (row.gg !== undefined) {
    gogmaGroupId = positiveInt(row.gg);
    if (gogmaGroupId === null) return null;
  }

  const build: SharedBuild = {
    weapon: row.w,
    element: row.e,
    focus: row.f,
    hbg,
    mode: row.m,
    charmSkills,
    charmSlots,
    gogmaSetId,
    gogmaGroupId,
  };
  if (typeof row.d === "string" && DATA_VERSION.test(row.d)) {
    build.dataVersion = row.d;
  }
  return build;
}
