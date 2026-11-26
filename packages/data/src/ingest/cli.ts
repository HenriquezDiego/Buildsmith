/**
 * Dev/CI helper: probes mhdb /version and prints it.
 * Cache files, if written later, must remain gitignored (ADR 0001).
 */
import { MhdbClient } from "./mhdb-client.js";

async function main(): Promise<void> {
  const client = new MhdbClient({ locale: "en" });
  const { version } = await client.getVersion();
  console.log(JSON.stringify({ ok: true, mhdbVersion: version }, null, 2));
}

main().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});
