// PSX Copilot — DPS (PSX Data Portal) live layer (server-side only).
//
// LICENSING FLAG — read before reusing this data:
// DPS (dps.psx.com.pk) has NO official public API. PSX sells market data
// commercially (licensing contact: marketdatarequest@psx.com.pk), and
// independent coverage reports PSX's position that dissemination or
// commercial use of PSX market data, live or delayed, without a licence is
// prohibited. The endpoints below are unauthenticated page fragments the
// DPS site itself loads in its own browser pages. We use them as a data
// source labelled "PSX Data Portal (dps.psx.com.pk)" and do NOT present
// the data as licensed or official. Raise the licensing question with PSX
// in parallel before any commercial use.
//
// VERIFIED live 3 Dec 2026 (see ~/workspace/trading/dps-exploration-2026-12-03.md):
// - Homepage returns 200; token is JSON `window.__ps = {"lc":"en",
//   "tz":"Asia/Karachi","_k":"<43-char token>","rv":"1"}`. The old
//   `window.__ps._k = "..."` pattern does NOT match.
// - Data calls without the token return 403 with 0 bytes. Token TTL ~240s;
//   on 403 re-fetch the homepage for a fresh token and retry once.
// - Headers: Chrome 122 UA, Referer https://dps.psx.com.pk/,
//   X-Requested-With: XMLHttpRequest, X-Req-Id: <token>.
// - Self-limit 2 req/s; 30s timeout; 429 = stop (never retry a 429).
// - DPS Market Watch has NO auto-refresh (no setInterval); it is a fresh
//   snapshot per load. Our 5-min server cache is the honest equivalent.
// - Bid/offer depth is session-only: after the 15:30 PKT close it is
//   0 / 0.00 — depth is shown only when non-zero.
// - Screener P/E 0.00 = missing, never a real 0.
// - GEM = symbol starts with `GEM` (client-side filter on DPS; one
//   /market-watch fetch covers both boards).
//
// Fallback order: DPS -> PSX Lens (src/lib/live.ts) -> labelled snapshot.
// No env vars except the optional DPS_ENABLED kill-switch ("0"/"false"
// disables DPS and goes straight to the fallback). The client never calls
// DPS directly; it calls our /api/* routes, which share the cache here —
// no route hits DPS more than the rate limit allows.

import * as cheerio from "cheerio";
import { fetchLiveIndices, fetchLiveQuotes } from "./live";
import { TICKERS } from "@/data/tickers";

export const DPS_SOURCE =
  "PSX Data Portal (dps.psx.com.pk) — near-real-time during the session, 5-min cache; not tick-level real-time";
export const DPS_LICENCE_NOTE =
  "DPS has no official public API. PSX sells market data commercially (marketdatarequest@psx.com.pk); this data is shown as sourced from the PSX Data Portal and is not presented as licensed or official.";

export type DpsSource = "dps" | "psx-lens" | "snapshot" | "unavailable";

export interface DpsMarketRow {
  symbol: string;
  name: string | null;
  sectorCode: string | null;
  sectorName: string | null;
  listedIn: string[];
  ldcp: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  current: number | null;
  change: number | null;
  changePct: number | null;
  volume: number | null;
  /** Debt board only. */
  yieldPct?: number | null;
  /** NC = Shariah non-compliant tag on DPS (39 rows on 3 Dec 2026). */
  nc: boolean;
  /** GEM board = symbol starts with GEM. */
  gem: boolean;
}

export interface DpsScreenerRow {
  symbol: string;
  sectorCode: string | null;
  sectorName: string | null;
  listedIn: string[];
  marketCap: number | null;
  price: number | null;
  changePct: number | null;
  oneYearChangePct: number | null;
  /** 0.00 on DPS = missing; normalised to null here. */
  pe: number | null;
  dividendYield: number | null;
  freeFloat: number | null;
  avgVolume30d: number | null;
}

export interface DpsIndexConstituent {
  symbol: string;
  name: string | null;
  ldcp: number | null;
  current: number | null;
  change: number | null;
  changePct: number | null;
  indexWeightPct: number | null;
  indexPoints: number | null;
  volume: number | null;
  freeFloatM: number | null;
  marketCapM: number | null;
}

export interface DpsIndexSummary {
  code: string;
  name: string;
  high: number | null;
  low: number | null;
  current: number | null;
  change: number | null;
  changePct: number | null;
}

export interface DpsSector {
  code: string;
  name: string;
  advance: number | null;
  decline: number | null;
  unchange: number | null;
  turnover: number | null;
  marketCapB: number | null;
}

export interface DpsBoardRow {
  symbol: string;
  name: string | null;
  bidVol: number | null;
  bidPrice: number | null;
  offerVol: number | null;
  offerPrice: number | null;
  ldcp: number | null;
  change: number | null;
  volume: number | null;
}

export interface DpsHistoricalBar {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume: number | null;
}

export interface DpsSymbol {
  symbol: string;
  name: string;
  sectorName: string;
  isETF: boolean;
  isDebt: boolean;
}

/** 38 DPS sector codes (no 0817), verified 3 Dec 2026. */
export const SECTOR_NAMES: Record<string, string> = {
  "0801": "Automobile Assembler",
  "0802": "Automobile Parts & Accessories",
  "0803": "Cable & Electrical Goods",
  "0804": "Cement",
  "0805": "Chemical",
  "0806": "Close-End Mutual Fund",
  "0807": "Commercial Banks",
  "0808": "Engineering",
  "0809": "Fertilizer",
  "0810": "Food & Personal Care",
  "0811": "Glass & Ceramics",
  "0812": "Insurance",
  "0813": "Inv. Banks / Inv. Cos. / Securities Cos.",
  "0814": "Jute",
  "0815": "Leasing Companies",
  "0816": "Leather & Tanneries",
  "0818": "Miscellaneous",
  "0819": "Modarabas",
  "0820": "Oil & Gas Exploration",
  "0821": "Oil & Gas Marketing",
  "0822": "Paper, Board & Packaging",
  "0823": "Pharmaceuticals",
  "0824": "Power Generation & Distribution",
  "0825": "Refinery",
  "0826": "Sugar & Allied",
  "0827": "Synthetic & Rayon",
  "0828": "Technology & Communication",
  "0829": "Textile Composite",
  "0830": "Textile Spinning",
  "0831": "Textile Weaving",
  "0832": "Tobacco",
  "0833": "Transport",
  "0834": "Vanaspati & Allied",
  "0835": "Woollen",
  "0836": "Real Estate Investment Trust",
  "0837": "Exchange Traded Funds",
  "0838": "Property",
  "0839": "Apparel",
};

/** 18 DPS indices, verified 3 Dec 2026. */
export const DPS_INDICES = [
  "KSE100", "KSE100PR", "ALLSHR", "KSE30", "KMI30", "BKTI", "OGTI",
  "KMIALLSHR", "PSXDIV20", "UPP9", "NITPGI", "NBPPGI", "MZNPI", "JSMFI",
  "ACI", "JSGBKTI", "HBLTTI", "MII30",
];

/** KSE-100 close, 3 Dec 2026 — labelled snapshot, used only when both
 *  DPS and PSX Lens are unreachable. Never presented as live. */
export const KSE100_SNAPSHOT = {
  value: 174242.79,
  change: -2852.09,
  changePct: -1.61,
  asOf: "3 Dec 2026 close (DPS)",
};

const DPS_BASE = "https://dps.psx.com.pk";
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const DPS_ENABLED = process.env.DPS_ENABLED !== "0" && process.env.DPS_ENABLED !== "false";

// Cache TTLs (ms): board/screener/indices 5 min, /symbols 24h, /historical 15 min.
const TTL = {
  market: 5 * 60 * 1000,
  screener: 5 * 60 * 1000,
  indices: 5 * 60 * 1000,
  sectors: 5 * 60 * 1000,
  board: 5 * 60 * 1000,
  symbols: 24 * 60 * 60 * 1000,
  historical: 15 * 60 * 1000,
};

interface CacheEntry {
  at: number;
  ttl: number;
  data: unknown;
}
const cache = new Map<string, CacheEntry>();

function cacheGet<T>(key: string): T | null {
  const e = cache.get(key);
  if (!e) return null;
  if (Date.now() - e.at > e.ttl) {
    cache.delete(key);
    return null;
  }
  return e.data as T;
}
function cacheSet(key: string, ttl: number, data: unknown) {
  cache.set(key, { at: Date.now(), ttl, data });
}

// --- Token + rate-limited fetch -------------------------------------------

let token: string | null = null;
let tokenAt = 0;
let lastRequestAt = 0;
let requestChain: Promise<void> = Promise.resolve();

/** Self-limit: max 2 req/s — serialise DPS calls with a 500 ms gap. */
function throttle(): Promise<void> {
  const run = requestChain.then(async () => {
    const wait = 500 - (Date.now() - lastRequestAt);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequestAt = Date.now();
  });
  requestChain = run.catch(() => {});
  return run;
}

async function fetchToken(force = false): Promise<string> {
  if (!force && token && Date.now() - tokenAt < 200_000) return token;
  await throttle();
  const res = await fetch(`${DPS_BASE}/`, {
    headers: { Accept: "text/html", "User-Agent": UA },
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`DPS homepage HTTP ${res.status}`);
  const html = await res.text();
  const m = html.match(/window\.__ps\s*=\s*(\{[^}]*\})/);
  if (!m) throw new Error("DPS token pattern not found on homepage");
  const parsed = JSON.parse(m[1]) as { _k?: string };
  if (!parsed._k) throw new Error("DPS token missing in window.__ps");
  token = parsed._k;
  tokenAt = Date.now();
  return token;
}

export class DpsRateLimited extends Error {}

/**
 * Fetch a DPS fragment. Retries once with a fresh token on 403.
 * A 429 is a hard stop: it throws DpsRateLimited and is never retried.
 */
async function dpsFetch(
  path: string,
  init?: { method?: string; body?: URLSearchParams },
): Promise<string> {
  if (!DPS_ENABLED) throw new Error("DPS disabled (DPS_ENABLED=0)");
  for (let attempt = 0; attempt < 2; attempt++) {
    const tk = await fetchToken(attempt === 1);
    await throttle();
    const res = await fetch(`${DPS_BASE}${path}`, {
      method: init?.method ?? "GET",
      body: init?.body,
      headers: {
        Accept: "text/html,application/json",
        "User-Agent": UA,
        Referer: `${DPS_BASE}/`,
        "X-Requested-With": "XMLHttpRequest",
        "X-Req-Id": tk,
        ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      },
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    if (res.status === 429) throw new DpsRateLimited("DPS rate limit (429) — stopping");
    if (res.status === 403 && attempt === 0) {
      token = null; // stale token — re-fetch and retry once
      continue;
    }
    if (!res.ok) throw new Error(`DPS ${path} HTTP ${res.status}`);
    return res.text();
  }
  throw new Error(`DPS ${path} HTTP 403 after token refresh`);
}

// --- HTML table parsing ----------------------------------------------------
// Parse by <th> header text, never by column position (per exploration).

interface Cell {
  text: string;
  order: string | null;
  search: string | null;
  html: string;
}

function parseTables(html: string): { headers: string[]; rows: Cell[][] }[] {
  const $ = cheerio.load(html);
  const tables: { headers: string[]; rows: Cell[][] }[] = [];
  $("table").each((_, table) => {
    const $t = $(table);
    const headers: string[] = [];
    // Normalise: strip footnote asterisks (e.g. "1-YEAR CH. (%) *").
    const norm = (s: string) => s.replace(/\s*\*+\s*$/, "").trim().toUpperCase();
    $t.find("thead th").each((_, th) => {
      headers.push(norm($(th).text()));
    });
    if (headers.length === 0) {
      $t.find("tr").first().find("th").each((_, th) => {
        headers.push(norm($(th).text()));
      });
    }
    const rows: Cell[][] = [];
    $t.find("tbody tr").each((_, tr) => {
      const cells: Cell[] = [];
      $(tr)
        .find("td")
        .each((_, td) => {
          const $td = $(td);
          cells.push({
            text: $td.text().trim(),
            order: $td.attr("data-order") ?? null,
            search: $td.attr("data-search") ?? null,
            html: $td.html() ?? "",
          });
        });
      if (cells.length > 0) rows.push(cells);
    });
    if (headers.length > 0 && rows.length > 0) tables.push({ headers, rows });
  });
  return tables;
}

function cellMap(headers: string[], row: Cell[]): Map<string, Cell> {
  const m = new Map<string, Cell>();
  row.forEach((c, i) => {
    if (headers[i]) m.set(headers[i], c);
  });
  return m;
}

function num(c: Cell | undefined): number | null {
  if (!c) return null;
  const raw = (c.order ?? c.text).replace(/,/g, "").replace(/%/g, "").trim();
  if (raw === "" || raw === "-" || raw === "--") return null;
  const v = Number(raw);
  return Number.isFinite(v) ? v : null;
}

function txt(c: Cell | undefined): string | null {
  if (!c) return null;
  const t = c.text.trim();
  return t === "" || t === "-" ? null : t;
}

function sectorName(code: string | null): string | null {
  if (!code) return null;
  return SECTOR_NAMES[code.trim()] ?? null;
}

function listedIn(c: Cell | undefined): string[] {
  const t = txt(c);
  if (!t) return [];
  return t.split(",").map((s) => s.trim()).filter(Boolean);
}

function parseMarketRows(html: string): DpsMarketRow[] {
  const tables = parseTables(html);
  if (tables.length === 0) return [];
  const { headers, rows } = tables[0];
  return rows
    .map((row) => {
      const m = cellMap(headers, row);
      const symCell = m.get("SYMBOL");
      const symbol = symCell?.search ?? txt(symCell) ?? "";
      if (!symbol) return null;
      const sectorCode = txt(m.get("SECTOR"));
      const r: DpsMarketRow = {
        symbol,
        name: symCell ? (cheerio.load(symCell.html)("a").attr("data-title") ?? null) : null,
        sectorCode,
        sectorName: sectorName(sectorCode),
        listedIn: listedIn(m.get("LISTED IN")),
        ldcp: num(m.get("LDCP")),
        open: num(m.get("OPEN")),
        high: num(m.get("HIGH")),
        low: num(m.get("LOW")),
        current: num(m.get("CURRENT")),
        change: num(m.get("CHANGE")),
        changePct: num(m.get("CHANGE (%)")),
        volume: num(m.get("VOLUME")),
        yieldPct: num(m.get("YIELD %")) ?? undefined,
        nc: (symCell?.html ?? "").includes(">NC<"),
        gem: symbol.startsWith("GEM"),
      };
      return r;
    })
    .filter((r): r is DpsMarketRow => r !== null);
}

// --- DPS endpoints ---------------------------------------------------------

export type MarketKind = "regular" | "futures" | "csf" | "debt";

const MARKET_PATH: Record<MarketKind, string> = {
  regular: "/market-watch",
  futures: "/market-watch-futures",
  csf: "/market-watch-csf",
  debt: "/market-watch-debt",
};

export interface MarketWatchResult {
  rows: DpsMarketRow[];
  source: DpsSource;
  fetchedAt: string;
  note: string;
}

export async function getMarketWatch(kind: MarketKind = "regular"): Promise<MarketWatchResult> {
  const key = `mw:${kind}`;
  const cached = cacheGet<MarketWatchResult>(key);
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  try {
    const html = await dpsFetch(MARKET_PATH[kind]);
    const rows = parseMarketRows(html);
    const out: MarketWatchResult = {
      rows,
      source: "dps",
      fetchedAt,
      note: DPS_SOURCE,
    };
    cacheSet(key, TTL.market, out);
    return out;
  } catch (err) {
    if (err instanceof DpsRateLimited) throw err;
    // Fallback: PSX Lens quotes for the 30 researched tickers only.
    try {
      const quotes = await fetchLiveQuotes(TICKERS.map((t) => t.symbol));
      const rows: DpsMarketRow[] = quotes
        .filter((q) => q.status === "ok" && q.price != null)
        .map((q) => ({
          symbol: q.symbol,
          name: TICKERS.find((t) => t.symbol === q.symbol)?.name ?? null,
          sectorCode: null,
          sectorName: TICKERS.find((t) => t.symbol === q.symbol)?.sector ?? null,
          listedIn: [],
          ldcp: q.previousClose,
          open: null,
          high: null,
          low: null,
          current: q.price,
          change: q.change,
          changePct: q.changePct,
          volume: q.volume,
          nc: false,
          gem: false,
        }));
      if (rows.length > 0) {
        const out: MarketWatchResult = {
          rows,
          source: "psx-lens",
          fetchedAt,
          note: "DPS unreachable — showing delayed PSX Lens quotes for the 30 researched tickers only.",
        };
        cacheSet(key, 60_000, out);
        return out;
      }
    } catch {
      // fall through to unavailable
    }
    return { rows: [], source: "unavailable", fetchedAt, note: "DPS and PSX Lens both unreachable — no live rows. Try again later; no prices invented." };
  }
}

export interface SymbolsResult {
  symbols: DpsSymbol[];
  source: DpsSource;
  fetchedAt: string;
}

export async function getSymbols(): Promise<SymbolsResult> {
  const cached = cacheGet<SymbolsResult>("symbols");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const raw = await dpsFetch("/symbols");
  const list = JSON.parse(raw) as {
    symbol: string;
    name: string;
    sectorName: string;
    isETF: boolean;
    isDebt: boolean;
  }[];
  const symbols: DpsSymbol[] = list.map((s) => ({
    symbol: s.symbol,
    name: s.name,
    sectorName: s.sectorName,
    isETF: !!s.isETF,
    isDebt: !!s.isDebt,
  }));
  const out: SymbolsResult = { symbols, source: "dps", fetchedAt };
  cacheSet("symbols", TTL.symbols, out);
  return out;
}

export interface Kse100Result {
  summary: DpsIndexSummary | null;
  constituents: DpsIndexConstituent[];
  count: number;
  source: DpsSource;
  fetchedAt: string;
  note: string;
}

export async function getKse100(): Promise<Kse100Result> {
  const cached = cacheGet<Kse100Result>("kse100");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  try {
    const [idxHtml, listHtml] = await Promise.all([
      dpsFetch("/indices/KSE100"),
      dpsFetch("/indices"),
    ]);
    const tables = parseTables(idxHtml);
    const constituents: DpsIndexConstituent[] = [];
    if (tables.length > 0) {
      const { headers, rows } = tables[0];
      for (const row of rows) {
        const m = cellMap(headers, row);
        const symCell = m.get("SYMBOL");
        const symbol = symCell?.search ?? txt(symCell) ?? "";
        if (!symbol) continue;
        constituents.push({
          symbol,
          name: txt(m.get("NAME")),
          ldcp: num(m.get("LDCP")),
          current: num(m.get("CURRENT")),
          change: num(m.get("CHANGE")),
          changePct: num(m.get("CHANGE (%)")),
          indexWeightPct: num(m.get("IDX WTG (%)")),
          indexPoints: num(m.get("IDX POINT")),
          volume: num(m.get("VOLUME")),
          freeFloatM: num(m.get("FREEFLOAT (M)")),
          marketCapM: num(m.get("MARKET CAP (M)")),
        });
      }
    }
    // Summary row for KSE100 from /indices (first table: Index, High, Low, Current, Change, % Change).
    let summary: DpsIndexSummary | null = null;
    const idxTables = parseTables(listHtml);
    if (idxTables.length > 0) {
      const { headers, rows } = idxTables[0];
      for (const row of rows) {
        const m = cellMap(headers, row);
        const code = txt(m.get("INDEX")) ?? txt(m.get("INDEX NAME")) ?? "";
        if (code.replace(/\s.*$/, "").toUpperCase().startsWith("KSE100") && !code.includes("PR")) {
          summary = {
            code: "KSE100",
            name: code,
            high: num(m.get("HIGH")),
            low: num(m.get("LOW")),
            current: num(m.get("CURRENT")),
            change: num(m.get("CHANGE")),
            changePct: num(m.get("% CHANGE")) ?? num(m.get("CHANGE (%)")),
          };
          break;
        }
      }
    }
    const out: Kse100Result = {
      summary,
      constituents,
      count: constituents.length,
      source: "dps",
      fetchedAt,
      note: DPS_SOURCE,
    };
    cacheSet("kse100", TTL.indices, out);
    return out;
  } catch (err) {
    if (err instanceof DpsRateLimited) throw err;
    // Fallback: PSX Lens headline value; constituents unavailable.
    try {
      const indices = await fetchLiveIndices();
      const kse = indices.find((i) => i.indexId === "KSE100");
      if (kse && Number.isFinite(kse.value)) {
        return {
          summary: { code: "KSE100", name: "KSE-100", high: null, low: null, current: kse.value, change: kse.change, changePct: kse.changePct },
          constituents: [],
          count: 0,
          source: "psx-lens",
          fetchedAt,
          note: "DPS unreachable — KSE-100 headline from delayed PSX Lens; constituents unavailable.",
        };
      }
    } catch {
      // fall through
    }
    return {
      summary: {
        code: "KSE100",
        name: "KSE-100",
        high: null,
        low: null,
        current: KSE100_SNAPSHOT.value,
        change: KSE100_SNAPSHOT.change,
        changePct: KSE100_SNAPSHOT.changePct,
      },
      constituents: [],
      count: 0,
      source: "snapshot",
      fetchedAt,
      note: `DPS and PSX Lens both unreachable — labelled snapshot: ${KSE100_SNAPSHOT.asOf}. Not live.`,
    };
  }
}

export interface IndicesResult {
  indices: DpsIndexSummary[];
  source: DpsSource;
  fetchedAt: string;
}

export async function getIndices(): Promise<IndicesResult> {
  const cached = cacheGet<IndicesResult>("indices");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const html = await dpsFetch("/indices");
  const tables = parseTables(html);
  const indices: DpsIndexSummary[] = [];
  if (tables.length > 0) {
    const { headers, rows } = tables[0];
    for (const row of rows) {
      const m = cellMap(headers, row);
      const name = txt(m.get("INDEX")) ?? txt(m.get("INDEX NAME")) ?? "";
      if (!name) continue;
      indices.push({
        code: name.split(/\s+/)[0].toUpperCase(),
        name,
        high: num(m.get("HIGH")),
        low: num(m.get("LOW")),
        current: num(m.get("CURRENT")),
        change: num(m.get("CHANGE")),
        changePct: num(m.get("% CHANGE")) ?? num(m.get("CHANGE (%)")),
      });
    }
  }
  const out: IndicesResult = { indices, source: "dps", fetchedAt };
  cacheSet("indices", TTL.indices, out);
  return out;
}

export interface SectorsResult {
  sectors: DpsSector[];
  source: DpsSource;
  fetchedAt: string;
}

export async function getSectors(): Promise<SectorsResult> {
  const cached = cacheGet<SectorsResult>("sectors");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const html = await dpsFetch("/sector-summary/sectorwise");
  const tables = parseTables(html);
  const sectors: DpsSector[] = [];
  if (tables.length > 0) {
    const { headers, rows } = tables[0];
    for (const row of rows) {
      const m = cellMap(headers, row);
      const code = txt(m.get("SECTOR CODE")) ?? txt(m.get("CODE")) ?? "";
      const name = txt(m.get("SECTOR NAME")) ?? txt(m.get("SECTOR")) ?? "";
      if (!code || !name) continue;
      sectors.push({
        code,
        name,
        advance: num(m.get("ADVANCE")),
        decline: num(m.get("DECLINE")),
        unchange: num(m.get("UNCHANGE")),
        turnover: num(m.get("TURNOVER")),
        marketCapB: num(m.get("MARKET CAP. (B)")) ?? num(m.get("MARKET CAP (B)")),
      });
    }
  }
  const out: SectorsResult = { sectors, source: "dps", fetchedAt };
  cacheSet("sectors", TTL.sectors, out);
  return out;
}

export interface ScreenerResult {
  rows: DpsScreenerRow[];
  source: DpsSource;
  fetchedAt: string;
  note: string;
}

export async function getScreener(): Promise<ScreenerResult> {
  const cached = cacheGet<ScreenerResult>("screener");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const html = await dpsFetch("/screener");
  const tables = parseTables(html);
  const rows: DpsScreenerRow[] = [];
  if (tables.length > 0) {
    const { headers, rows: raw } = tables[0];
    for (const row of raw) {
      const m = cellMap(headers, row);
      const symCell = m.get("SYMBOL");
      const symbol = symCell?.search ?? txt(symCell) ?? "";
      if (!symbol) continue;
      const sectorCode = txt(m.get("SECTOR"));
      const peRaw = num(m.get("PE RATIO (TTM)"));
      rows.push({
        symbol,
        sectorCode,
        sectorName: sectorName(sectorCode),
        listedIn: listedIn(m.get("LISTED IN")),
        marketCap: num(m.get("MARKET CAP.")),
        price: num(m.get("PRICE")),
        changePct: num(m.get("CHANGE (%)")),
        oneYearChangePct: num(m.get("1-YEAR CH. (%)")),
        // DPS reports 0.00 for missing P/E — never display as a real 0.
        pe: peRaw === 0 ? null : peRaw,
        dividendYield: num(m.get("DIVIDEND YIELD (%)")),
        freeFloat: num(m.get("FREE FLOAT")),
        avgVolume30d: num(m.get("30D VOLUME AVG.")),
      });
    }
  }
  const out: ScreenerResult = { rows, source: "dps", fetchedAt, note: DPS_SOURCE };
  cacheSet("screener", TTL.screener, out);
  return out;
}

export interface BoardResult {
  rows: DpsBoardRow[];
  source: DpsSource;
  fetchedAt: string;
  note: string;
}

export async function getBoard(): Promise<BoardResult> {
  const cached = cacheGet<BoardResult>("board");
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const html = await dpsFetch("/trading-board/REG/main");
  const tables = parseTables(html);
  const rows: DpsBoardRow[] = [];
  if (tables.length > 0) {
    const { headers, rows: raw } = tables[0];
    for (const row of raw) {
      const m = cellMap(headers, row);
      const symCell = m.get("SYMBOL");
      const symbol = symCell?.search ?? txt(symCell) ?? "";
      if (!symbol) continue;
      rows.push({
        symbol,
        name: txt(m.get("NAME")),
        bidVol: num(m.get("BID VOL.")),
        bidPrice: num(m.get("BID PRICE")),
        offerVol: num(m.get("OFFER VOL.")),
        offerPrice: num(m.get("OFFER PRICE")),
        ldcp: num(m.get("LDCP")),
        change: num(m.get("CHANGE")),
        volume: num(m.get("VOLUME")),
      });
    }
  }
  const out: BoardResult = { rows, source: "dps", fetchedAt, note: DPS_SOURCE };
  cacheSet("board", TTL.board, out);
  return out;
}

export interface HistoricalResult {
  symbol: string;
  bars: DpsHistoricalBar[];
  source: DpsSource;
  fetchedAt: string;
}

export async function getHistorical(symbol: string): Promise<HistoricalResult> {
  const sym = symbol.trim().toUpperCase();
  const key = `hist:${sym}`;
  const cached = cacheGet<HistoricalResult>(key);
  if (cached) return cached;
  const fetchedAt = new Date().toISOString();
  const body = new URLSearchParams({ symbol: sym });
  const html = await dpsFetch("/historical", { method: "POST", body });
  const tables = parseTables(html);
  const bars: DpsHistoricalBar[] = [];
  if (tables.length > 0) {
    const { headers, rows } = tables[0];
    for (const row of rows) {
      const m = cellMap(headers, row);
      const date = txt(m.get("DATE"));
      if (!date) continue;
      bars.push({
        date,
        open: num(m.get("OPEN")),
        high: num(m.get("HIGH")),
        low: num(m.get("LOW")),
        close: num(m.get("CLOSE")),
        volume: num(m.get("VOLUME")),
      });
    }
  }
  // DPS returns newest-first; normalise to chronological order for charts.
  bars.reverse();
  const out: HistoricalResult = { symbol: sym, bars, source: "dps", fetchedAt };
  cacheSet(key, TTL.historical, out);
  return out;
}

/** Live DPS row for one ticker (from the cached Market Watch). */
export async function getDpsRow(symbol: string): Promise<DpsMarketRow | null> {
  const mw = await getMarketWatch("regular");
  return mw.rows.find((r) => r.symbol === symbol.toUpperCase()) ?? null;
}
