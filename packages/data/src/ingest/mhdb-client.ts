/**
 * HTTP client for https://wilds.mhdb.io — runtime/API consumption only.
 * Does not redistribute mhdb-wilds-data dumps (see ADR 0001).
 */

export const MHDB_BASE_URL = "https://wilds.mhdb.io";

export type MhdbLocale = "en" | "es" | "ja" | "fr" | "de" | "it" | "ko" | "zh-Hans" | "zh-Hant";

export type MhdbClientOptions = {
  baseUrl?: string;
  locale?: MhdbLocale;
  fetchImpl?: typeof fetch;
};

export class MhdbClient {
  readonly baseUrl: string;
  readonly locale: MhdbLocale;
  private readonly fetchImpl: typeof fetch;

  constructor(options: MhdbClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? MHDB_BASE_URL;
    this.locale = options.locale ?? "en";
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  /** API data revision timestamp (no locale prefix). */
  async getVersion(): Promise<{ version: string }> {
    const res = await this.fetchImpl(`${this.baseUrl}/version`);
    if (!res.ok) {
      throw new Error(`mhdb /version failed: ${res.status}`);
    }
    return (await res.json()) as { version: string };
  }

  async list<T>(path: string, query?: Record<string, string>): Promise<T[]> {
    const url = new URL(`${this.baseUrl}/${this.locale}/${path.replace(/^\//, "")}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        url.searchParams.set(k, v);
      }
    }
    const res = await this.fetchImpl(url);
    if (!res.ok) {
      throw new Error(`mhdb ${url.pathname} failed: ${res.status}`);
    }
    return (await res.json()) as T[];
  }
}
