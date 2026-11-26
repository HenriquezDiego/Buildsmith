import { MhdbClient, type MhdbLocale } from "./mhdb-client.js";
import { parseGameSnapshot } from "./parse-snapshot.js";
import { writeSnapshotCache } from "./cache.js";
import { validateSnapshotIntegrity } from "../integrity/validate-snapshot.js";
import type { GameSnapshot } from "../schemas/snapshot.js";

export type IngestResult = {
  snapshot: GameSnapshot;
  cacheDir: string;
};

export async function runIngest(options: {
  locale?: MhdbLocale;
  cacheRoot?: string;
  client?: MhdbClient;
}): Promise<IngestResult> {
  const client = options.client ?? new MhdbClient({ locale: options.locale ?? "en" });
  const { version } = await client.getVersion();

  const [skills, weapons, armor, decorations, charms, monsters] =
    await Promise.all([
      client.listAll("skills"),
      client.listAll("weapons"),
      client.listAll("armor"),
      client.listAll("decorations"),
      client.listAll("charms"),
      client.listAll("monsters"),
    ]);

  const snapshot = parseGameSnapshot({
    manifest: {
      schemaVersion: 1,
      source: "wilds.mhdb.io",
      mhdbVersion: version,
      locale: client.locale,
      fetchedAt: new Date().toISOString(),
      counts: {
        skills: 0,
        weapons: 0,
        armor: 0,
        decorations: 0,
        charms: 0,
        monsters: 0,
      },
    },
    skills,
    weapons,
    armor,
    decorations,
    charms,
    monsters,
  });

  const report = validateSnapshotIntegrity(snapshot);
  if (!report.ok) {
    const detail = report.issues
      .slice(0, 10)
      .map((i) => `- ${i.code}: ${i.message}`)
      .join("\n");
    throw new Error(
      `Snapshot integrity failed (${report.issues.length} issues):\n${detail}`,
    );
  }

  const cacheDir = await writeSnapshotCache(snapshot, options.cacheRoot);
  return { snapshot, cacheDir };
}
