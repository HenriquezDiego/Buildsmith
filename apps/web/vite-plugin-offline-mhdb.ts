// Dev-only: serve the latest gitignored .cache/mhdb snapshot.json
// when wilds.mhdb.io is unreachable (ADR 0001 — not published).
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const WORKSPACE_ROOT = path.resolve(
  fileURLToPath(new URL("../..", import.meta.url)),
);
const CACHE_ROOT = path.join(WORKSPACE_ROOT, ".cache", "mhdb");
export const OFFLINE_SNAPSHOT_PATH = "/__buildsmith/offline-snapshot.json";

function resolveLatestSnapshotFile(): string | null {
  if (!existsSync(CACHE_ROOT)) return null;
  const dirs = readdirSync(CACHE_ROOT)
    .map((name) => path.join(CACHE_ROOT, name))
    .filter((dir) => {
      try {
        return statSync(dir).isDirectory();
      } catch {
        return false;
      }
    })
    .map((dir) => ({
      dir,
      snapshot: path.join(dir, "snapshot.json"),
      mtime: (() => {
        try {
          return statSync(path.join(dir, "snapshot.json")).mtimeMs;
        } catch {
          return 0;
        }
      })(),
    }))
    .filter((row) => row.mtime > 0 && existsSync(row.snapshot))
    .sort((a, b) => b.mtime - a.mtime);

  return dirs[0]?.snapshot ?? null;
}

export function offlineMhdbSnapshotPlugin(): Plugin {
  return {
    name: "buildsmith-offline-mhdb",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== OFFLINE_SNAPSHOT_PATH) {
          next();
          return;
        }
        const file = resolveLatestSnapshotFile();
        if (!file) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(
            "No local .cache/mhdb snapshot. Run pnpm ingest:mhdb while mhdb is online.",
          );
          return;
        }
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        createReadStream(file).pipe(res);
      });
    },
  };
}
