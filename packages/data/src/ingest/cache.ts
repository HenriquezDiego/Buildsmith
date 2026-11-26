import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import type { GameSnapshot } from "../schemas/snapshot.js";
import { GameSnapshotSchema } from "../schemas/snapshot.js";

async function findWorkspaceRoot(start = process.cwd()): Promise<string> {
  let dir = start;
  for (;;) {
    try {
      await access(path.join(dir, "pnpm-workspace.yaml"));
      return dir;
    } catch {
      const parent = path.dirname(dir);
      if (parent === dir) {
        return start;
      }
      dir = parent;
    }
  }
}

/** Local-only cache root (gitignored). Never publish mhdb payloads. */
export async function defaultCacheRoot(cwd = process.cwd()): Promise<string> {
  const root = await findWorkspaceRoot(cwd);
  return path.join(root, ".cache", "mhdb");
}

export function versionDirName(mhdbVersion: string): string {
  return mhdbVersion.replace(/[:.]/g, "-");
}

export async function writeSnapshotCache(
  snapshot: GameSnapshot,
  cacheRoot?: string,
): Promise<string> {
  const root = cacheRoot ?? (await defaultCacheRoot());
  const dir = path.join(root, versionDirName(snapshot.manifest.mhdbVersion));
  await mkdir(dir, { recursive: true });

  const files: Array<[string, unknown]> = [
    ["manifest.json", snapshot.manifest],
    ["skills.json", snapshot.skills],
    ["weapons.json", snapshot.weapons],
    ["armor.json", snapshot.armor],
    ["decorations.json", snapshot.decorations],
    ["charms.json", snapshot.charms],
    ["monsters.json", snapshot.monsters],
  ];

  for (const [name, data] of files) {
    await writeFile(path.join(dir, name), JSON.stringify(data, null, 2), "utf8");
  }

  await writeFile(
    path.join(dir, "snapshot.json"),
    JSON.stringify(snapshot, null, 2),
    "utf8",
  );

  return dir;
}

export async function readSnapshotCache(dir: string): Promise<GameSnapshot> {
  const raw = JSON.parse(
    await readFile(path.join(dir, "snapshot.json"), "utf8"),
  );
  return GameSnapshotSchema.parse(raw);
}
