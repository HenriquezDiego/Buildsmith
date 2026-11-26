/**
 * HTTP client for https://wilds.mhdb.io — runtime/API consumption only.
 * Does not redistribute mhdb-wilds-data dumps (see ADR 0001).
 */

export const MHDB_BASE_URL = "https://wilds.mhdb.io";

export type MhdbLocale =
  | "en"
  | "es"
  | "ja"
  | "fr"
  | "de"
  | "it"
  | "ko"
  | "zh-Hans"
  | "zh-Hant";

export type MhdbClientOptions = {
  baseUrl?: string;
  locale?: MhdbLocale;
  fetchImpl?: typeof fetch;
  pageSize?: number;
};

export class MhdbClient {
  readonly baseUrl: string;
  readonly locale: MhdbLocale;
  readonly pageSize: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: MhdbClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? MHDB_BASE_URL;
    this.locale = options.locale ?? "en";
    this.pageSize = options.pageSize ?? 100;
    // Bind: bare `fetch` as a method loses Window/`this` → Illegal invocation in browsers.
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  /** API data revision timestamp (no locale prefix). */
  async getVersion(): Promise<{ version: string }> {
    const res = await this.fetchImpl(`${this.baseUrl}/version`);
    if (!res.ok) {
      throw new Error(`mhdb /version failed: ${res.status}`);
    }
    return (await res.json()) as { version: string };
  }

  async listPage<T>(
    path: string,
    options: { limit: number; offset: number; q?: string },
  ): Promise<T[]> {
    const url = new URL(
      `${this.baseUrl}/${this.locale}/${path.replace(/^\//, "")}`,
    );
    url.searchParams.set("limit", String(options.limit));
    url.searchParams.set("offset", String(options.offset));
    if (options.q) {
      url.searchParams.set("q", options.q);
    }
    const res = await this.fetchImpl(url);
    if (!res.ok) {
      throw new Error(`mhdb ${url.pathname} failed: ${res.status}`);
    }
    return (await res.json()) as T[];
  }

  /** Paginates until a short page is returned. */
  async listAll<T>(path: string, q?: string): Promise<T[]> {
    const out: T[] = [];
    let offset = 0;
    for (;;) {
      const page = await this.listPage<T>(
        path,
        q === undefined
          ? { limit: this.pageSize, offset }
          : { limit: this.pageSize, offset, q },
      );
      out.push(...page);
      if (page.length < this.pageSize) {
        break;
      }
      offset += this.pageSize;
    }
    return out;
  }
}
