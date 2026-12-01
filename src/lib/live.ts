// PSX Copilot — live market data layer (server-side only).
//
// VERIFIED 1 Dec 2026 by actually fetching the endpoints during the build:
//   GET https://api.psxlens.com/v1/quotes/OGDC  -> price 308.78, change +0.92
//     (+0.3%), volume 771,711, timestamp 2026-12-01T15:48 PKT, status "delayed"
//   GET https://api.psxlens.com/v1/quotes/PIBTL -> price 13.08, change +0.13
//     (+1.0%), volume 2,519,807, timestamp 2026-12-01T15:49 PKT, "delayed"
//   GET https://api.psxlens.com/v1/indices      -> KSE100 177,581.48 (+842.32),
//     ts 2026-12-01T12:09:15Z
//
// What "live" honestly means here:
// - PSX Lens is a free JSON API for PSX data (no key needed for market
//   endpoints; a free key raises the limit from 120 to 600 req/min).
// - Its own docs and responses say prices are DELAYED and published once a
//   day after the 15:30 PKT close — it is built for research/screening, NOT
//   for trading on live ticks. There is no real-time tick feed without a key.
// - There is NO official public PSX API. PSX states market-data reuse needs
//   a licence (marketdatarequest@psx.com.pk). For commercial use, get one.
// - Real-time ticks exist via pyPSX, but only with a free API key (signup at
//   markets.pypsx.com, PYPSX_API_KEY_ID / PYPSX_API_SECRET_KEY). That route
//   is documented in the README as the upgrade path; it is NOT wired here
//   because no key was supplied and inventing one is not an option.
// - NCCPL UIN settlement and FIPI/LIPI are daily files (published ~5 PM),
//   not real-time — they stay as the labelled Dec 2026 snapshot in
//   src/data/tape.ts and are NEVER presented as live.
//
// Every figure this layer returns carries its as-of timestamp and source,
// and the UI falls back to the snapshot with a "last known" label on failure.

export interface LiveQuote {
  symbol: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePct: number | null;
  volume: number | null;
  valueTraded: number | null;
  /** Exchange timestamp of the quote, as returned by the provider. */
  timestamp: string | null;
  status: "ok" | "unavailable";
  error?: string;
}

export interface LiveIndex {
  indexId: string;
  value: number;
  change: number | null;
  changePct: number | null;
  timestamp: string | null;
}

export const LIVE_SOURCE =
  "PSX Lens (api.psxlens.com) — source data: PSX. Prices delayed, published after the 15:30 PKT close; not real-time ticks.";

const BASE_URL =
  process.env.PSX_LIVE_BASE_URL ?? "https://api.psxlens.com";
const API_KEY = process.env.PSX_LENS_API_KEY ?? "";
const CACHE_SECONDS = Number(process.env.LIVE_CACHE_SECONDS ?? "60");

interface CacheEntry {
  at: number;
  data: unknown;
}

const cache = new Map<string, CacheEntry>();

function cacheGet(key: string): unknown | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_SECONDS * 1000) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function cacheSet(key: string, data: unknown) {
  cache.set(key, { at: Date.now(), data });
}

async function fetchJson(url: string): Promise<unknown> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "PSX-Copilot/1.0 (research tool; contact via repo)",
  };
  if (API_KEY) headers["X-API-Key"] = API_KEY;
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(8000),
    // Never serve a stale platform cache as if it were fresh.
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchLiveQuote(symbol: string): Promise<LiveQuote> {
  const key = `quote:${symbol}`;
  const cached = cacheGet(key) as LiveQuote | null;
  if (cached) return cached;
  try {
    const raw = (await fetchJson(
      `${BASE_URL}/v1/quotes/${encodeURIComponent(symbol)}`,
    )) as Record<string, unknown>;
    const quote: LiveQuote = {
      symbol,
      price: typeof raw.price === "number" ? raw.price : null,
      previousClose:
        typeof raw.previous_close === "number" ? raw.previous_close : null,
      change: typeof raw.change === "number" ? raw.change : null,
      changePct:
        typeof raw.change_pct === "number" ? raw.change_pct : null,
      volume: typeof raw.volume === "number" ? raw.volume : null,
      valueTraded:
        typeof raw.value_traded === "number" ? raw.value_traded : null,
      timestamp:
        typeof raw.timestamp === "string" ? raw.timestamp : null,
      status: "ok",
    };
    cacheSet(key, quote);
    return quote;
  } catch (err) {
    return {
      symbol,
      price: null,
      previousClose: null,
      change: null,
      changePct: null,
      volume: null,
      valueTraded: null,
      timestamp: null,
      status: "unavailable",
      error: err instanceof Error ? err.message : "fetch failed",
    };
  }
}

export async function fetchLiveIndices(): Promise<LiveIndex[]> {
  const cached = cacheGet("indices") as LiveIndex[] | null;
  if (cached) return cached;
  try {
    const raw = (await fetchJson(`${BASE_URL}/v1/indices`)) as {
      data?: Record<string, unknown>[];
    };
    const indices: LiveIndex[] = (raw.data ?? []).map((d) => ({
      indexId: String(d.index_id ?? ""),
      value: typeof d.value === "number" ? d.value : NaN,
      change: typeof d.change === "number" ? d.change : null,
      changePct:
        typeof d.change_pct === "number" ? d.change_pct : null,
      timestamp: typeof d.ts === "string" ? d.ts : null,
    }));
    cacheSet("indices", indices);
    return indices;
  } catch {
    return [];
  }
}

/** Fetch quotes in small batches so one slow symbol cannot stall the rest. */
export async function fetchLiveQuotes(
  symbols: string[],
): Promise<LiveQuote[]> {
  const out: LiveQuote[] = [];
  for (let i = 0; i < symbols.length; i += 10) {
    const batch = symbols.slice(i, i + 10);
    out.push(...(await Promise.all(batch.map(fetchLiveQuote))));
  }
  return out;
}
