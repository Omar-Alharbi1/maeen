export type SearxngResult = {
  title: string;
  url: string;
  content: string;
  engine?: string;
  publishedDate?: string;
};

const SEARXNG_URL = process.env.SEARXNG_URL;

/**
 * Runs a single query against a self-hosted SearXNG instance and returns
 * its JSON results. SearXNG is the only search backend this project uses —
 * no commercial search API (Tavily, Brave, SerpAPI, Google, Bing) is called.
 *
 * Your SearXNG instance's settings.yml must include:
 *   search:
 *     formats: [html, json]
 */
export async function searchSearxng(
  query: string,
  opts: { timeoutMs?: number } = {}
): Promise<SearxngResult[]> {
  if (!SEARXNG_URL) {
    throw new Error(
      "SEARXNG_URL غير مضبوط. اضبط رابط خادم SearXNG في متغيرات البيئة."
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    opts.timeoutMs ?? 8000
  );

  try {
    const url = new URL("/search", SEARXNG_URL);
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("language", "ar-SA");

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`SearXNG returned status ${res.status}`);
    }

    const data = await res.json();
    const results: SearxngResult[] = (data.results ?? []).map(
      (r: Record<string, unknown>) => ({
        title: String(r.title ?? ""),
        url: String(r.url ?? ""),
        content: String(r.content ?? ""),
        engine: typeof r.engine === "string" ? r.engine : undefined,
        publishedDate:
          typeof r.publishedDate === "string" ? r.publishedDate : undefined,
      })
    );
    return results;
  } finally {
    clearTimeout(timeout);
  }
}

/** Runs several queries concurrently and returns deduplicated results by URL. */
export async function searchSearxngMany(
  queries: string[]
): Promise<SearxngResult[]> {
  const settled = await Promise.allSettled(
    queries.map((q) => searchSearxng(q))
  );

  const seen = new Set<string>();
  const merged: SearxngResult[] = [];

  for (const outcome of settled) {
    if (outcome.status !== "fulfilled") continue;
    for (const r of outcome.value) {
      if (!r.url || seen.has(r.url)) continue;
      seen.add(r.url);
      merged.push(r);
    }
  }

  // If literally every query failed (e.g. SearXNG is down), surface that.
  const allFailed = settled.every((s) => s.status === "rejected");
  if (allFailed && queries.length > 0) {
    throw new Error("تعذر الوصول إلى SearXNG.");
  }

  return merged;
}
