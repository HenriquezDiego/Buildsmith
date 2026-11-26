import { describe, expect, it, vi } from "vitest";
import { MhdbClient } from "./mhdb-client.js";

describe("MhdbClient.listAll", () => {
  it("paginates until a short page", async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      const offset = Number(url.searchParams.get("offset") ?? "0");
      const limit = Number(url.searchParams.get("limit") ?? "100");
      const total = 150;
      const slice = Array.from(
        { length: Math.max(0, Math.min(limit, total - offset)) },
        (_, i) => ({ id: offset + i }),
      );
      return new Response(JSON.stringify(slice), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });

    const client = new MhdbClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      pageSize: 100,
    });
    const rows = await client.listAll<{ id: number }>("skills");
    expect(rows).toHaveLength(150);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("reads /version", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(JSON.stringify({ version: "2026-04-15T01:28:18+00:00" }), {
          status: 200,
        }),
    );
    const client = new MhdbClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(client.getVersion()).resolves.toEqual({
      version: "2026-04-15T01:28:18+00:00",
    });
  });
});
