/**
 * Fetches mhdb via API, validates, writes gitignored cache under .cache/mhdb/.
 * See ADR 0001 — do not commit or publish these payloads.
 */
import { runIngest } from "./run-ingest.js";

async function main(): Promise<void> {
  const localeArg = process.argv.find((a) => a.startsWith("--locale="));
  const locale = (localeArg?.split("=")[1] ?? "en") as "en" | "es";

  const { snapshot, cacheDir } = await runIngest({ locale });
  console.log(
    JSON.stringify(
      {
        ok: true,
        mhdbVersion: snapshot.manifest.mhdbVersion,
        locale: snapshot.manifest.locale,
        counts: snapshot.manifest.counts,
        cacheDir,
      },
      null,
      2,
    ),
  );
}

main().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});
