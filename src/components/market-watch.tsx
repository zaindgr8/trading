"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Search } from "lucide-react";
import { RequireAuth } from "./SiteShell";
import { Section, fmt } from "./shared";
import { ChangeText, DPS_LABEL, Num, SourceNote } from "./dps-shared";
import { DPS_INDICES, SECTOR_NAMES, type DpsIndexSummary, type DpsMarketRow } from "@/lib/dps";

type Board = "main" | "gem" | "debt";
type Market = "regular" | "futures" | "csf";

const MARKET_LABELS: Record<Market, string> = {
  regular: "Regular Market",
  futures: "Deliverable Futures Contract",
  csf: "Cash Settled Futures Contract",
};

type SortKey = "symbol" | "sectorName" | "ldcp" | "open" | "high" | "low" | "current" | "change" | "changePct" | "volume";

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "symbol", label: "Symbol" },
  { key: "sectorName", label: "Sector" },
  { key: "ldcp", label: "LDCP", numeric: true },
  { key: "open", label: "Open", numeric: true },
  { key: "high", label: "High", numeric: true },
  { key: "low", label: "Low", numeric: true },
  { key: "current", label: "Current", numeric: true },
  { key: "change", label: "Change", numeric: true },
  { key: "changePct", label: "Change (%)", numeric: true },
  { key: "volume", label: "Volume", numeric: true },
];

export function MarketWatch() {
  const [board, setBoard] = useState<Board>("main");
  const [market, setMarket] = useState<Market>("regular");
  // Default view is the KSE-100 (100 rows); "All stocks" clears the filter.
  const [indexFilter, setIndexFilter] = useState<string>("KSE100");
  const [sectorFilter, setSectorFilter] = useState<string>("");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("volume");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [rows, setRows] = useState<DpsMarketRow[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [source, setSource] = useState("dps");
  const [note, setNote] = useState(DPS_LABEL);
  const [summary, setSummary] = useState<DpsIndexSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const marketParam = board === "debt" ? "debt" : market;

  useEffect(() => {
    let cancelled = false;
    setTimeout(() => { setLoading(true); setError(null); }, 0);
    fetch(`/api/market-watch?market=${marketParam}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        if (cancelled) return;
        setRows(d.rows ?? []);
        setFetchedAt(d.fetchedAt ?? null);
        setSource(d.source ?? "dps");
        setNote(d.note ?? DPS_LABEL);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [marketParam]);

  useEffect(() => {
    fetch("/api/kse100")
      .then((r) => r.json())
      .then((d) => setSummary(d.summary ?? null))
      .catch(() => {});
  }, []);

  // Reset to page 1 whenever the view changes.
  useEffect(() => {
    setTimeout(() => setPage(1), 0);
  }, [board, market, indexFilter, sectorFilter, query, pageSize]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    let out = rows;
    if (board === "gem") out = out.filter((r) => r.gem);
    if (board === "main") out = out.filter((r) => !r.gem);
    if (indexFilter) out = out.filter((r) => r.listedIn.includes(indexFilter));
    if (sectorFilter) out = out.filter((r) => r.sectorCode === sectorFilter);
    if (q) out = out.filter((r) => r.symbol.includes(q) || (r.name ?? "").toUpperCase().includes(q));
    const dir = sortDir === "asc" ? 1 : -1;
    return [...out].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (typeof av === "string") return av.localeCompare(bv as string) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [rows, board, indexFilter, sectorFilter, query, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const adv = filtered.filter((r) => (r.change ?? 0) > 0).length;
  const dec = filtered.filter((r) => (r.change ?? 0) < 0).length;

  const onSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "symbol" || key === "sectorName" ? "asc" : "desc");
    }
  };

  return (
    <div>
      {summary && summary.current !== null && (
        <div className="mb-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-medium text-stone-500">KSE-100 Index</p>
          <p className="mt-1 text-2xl font-medium tabular-nums">Rs {fmt(summary.current, 2)}</p>
          <p className="text-sm">
            <ChangeText change={summary.change} changePct={summary.changePct} />
            {summary.high !== null && summary.low !== null && (
              <span className="text-stone-500"> · High {fmt(summary.high)} · Low {fmt(summary.low)}</span>
            )}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Board">
        {(["main", "gem", "debt"] as Board[]).map((b) => (
          <button
            key={b}
            onClick={() => {
              setBoard(b);
              setSectorFilter("");
              if (b === "debt") setIndexFilter("");
              if (b !== "main") setMarket("regular");
            }}
            aria-pressed={board === b}
            className={`min-h-10 rounded-lg border px-4 py-2 text-xs font-medium ${
              board === b
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-700"
            }`}
          >
            {b === "main" ? "Main Board" : b === "gem" ? "GEM Board" : "Debt"}
          </button>
        ))}
        <span className="self-center text-xs text-stone-500">
          {board === "debt"
            ? "Debt securities — includes a Yield % column on DPS."
            : board === "gem"
              ? "Growth Enterprise Market — symbols starting with GEM."
              : "Main Board — one DPS fetch covers both boards; GEM rows are filtered client-side."}
        </span>
      </div>

      {board === "main" && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Market">
          {(Object.keys(MARKET_LABELS) as Market[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMarket(m);
                setSectorFilter("");
              }}
              aria-pressed={market === m}
              className={`min-h-10 rounded-lg border px-4 py-2 text-xs font-medium ${
                market === m
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-700"
              }`}
            >
              {MARKET_LABELS[m]}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" strokeWidth={1.5} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol or company"
            aria-label="Search symbol or company"
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 py-3 pl-10 pr-4 text-base outline-none focus:border-emerald-700 sm:text-sm"
          />
        </div>
        <select
          value={indexFilter}
          onChange={(e) => setIndexFilter(e.target.value)}
          aria-label="Filter by index"
          className="min-h-12 rounded-lg border border-stone-300 bg-stone-50 px-3 py-3 text-sm"
        >
          <option value="">All indices</option>
          {DPS_INDICES.map((i) => (
            <option key={i} value={i}>{i === "KSE100" ? "KSE-100" : i}</option>
          ))}
        </select>
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          aria-label="Filter by sector"
          disabled={board === "debt" || market !== "regular"}
          title={board === "debt" || market !== "regular" ? "Sector filter applies to the regular Main Board view" : undefined}
          className="min-h-12 rounded-lg border border-stone-300 bg-stone-50 px-3 py-3 text-sm disabled:opacity-40"
        >
          <option value="">All sectors</option>
          {Object.entries(SECTOR_NAMES).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setIndexFilter("")}
          className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-medium text-stone-700 hover:border-emerald-700"
        >
          All stocks
        </button>
        <button
          onClick={() => setIndexFilter("KSE100")}
          className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-medium text-stone-700 hover:border-emerald-700"
        >
          KSE-100 only
        </button>
        <span className="self-center text-xs text-stone-500">
          {filtered.length} rows
          {indexFilter === "KSE100" ? " · KSE-100 view" : ""}
          {filtered.length > 0 && ` · ${adv} up / ${dec} down`}
        </span>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-stone-500">Loading Market Watch…</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-700">Market Watch unavailable ({error}). No prices invented — try again later.</p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">
          No rows match this view. {market === "csf" ? "Cash-settled futures had no rows on DPS today." : "Try clearing a filter."}
        </p>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-100 text-left text-xs text-stone-500">
                  {COLUMNS.map((c) => (
                    <th key={c.key} className={`px-3 py-2.5 font-medium ${c.numeric ? "text-right" : ""}`}>
                      <button onClick={() => onSort(c.key)} className="inline-flex items-center gap-1 hover:text-emerald-800">
                        {c.label}
                        <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} aria-hidden />
                        {sortKey === c.key && <span aria-hidden>{sortDir === "asc" ? "↑" : "↓"}</span>}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr key={r.symbol} className="border-b border-stone-100 last:border-0 hover:bg-stone-100/60">
                    <td className="px-3 py-2">
                      <Link href={`/analyser?symbol=${r.symbol}`} className="font-medium text-emerald-800 hover:underline">
                        {r.symbol}
                      </Link>
                      {r.nc && (
                        <span className="ml-1.5 rounded border border-stone-300 px-1 py-px text-[10px] font-medium text-stone-500" title="Shariah non-compliant tag on DPS">
                          NC
                        </span>
                      )}
                      <span className="block max-w-44 truncate text-xs text-stone-500" title={r.name ?? ""}>{r.name ?? ""}</span>
                    </td>
                    <td className="px-3 py-2 text-xs text-stone-600">{r.sectorName ?? r.sectorCode ?? "—"}</td>
                    <td className="px-3 py-2 text-right"><Num v={r.ldcp} /></td>
                    <td className="px-3 py-2 text-right"><Num v={r.open} /></td>
                    <td className="px-3 py-2 text-right"><Num v={r.high} /></td>
                    <td className="px-3 py-2 text-right"><Num v={r.low} /></td>
                    <td className="px-3 py-2 text-right font-medium"><Num v={r.current} /></td>
                    <td className="px-3 py-2 text-right"><ChangeText change={r.change} changePct={null} /></td>
                    <td className={`px-3 py-2 text-right tabular-nums ${(r.changePct ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                      {r.changePct !== null ? `${r.changePct >= 0 ? "+" : ""}${fmt(r.changePct)}%` : "—"}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.volume?.toLocaleString("en-PK") ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2 text-xs text-stone-600">
              Show
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                aria-label="Rows per page"
                className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm"
              >
                {[25, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} entries</option>
                ))}
              </select>
            </label>
            <span className="text-xs text-stone-500">
              Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} entries
            </span>
            <span className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-stone-500">Page {safePage} of {pageCount}</span>
              <button
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={safePage >= pageCount}
                className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </span>
          </div>
        </>
      )}

      <div className="mt-4">
        <SourceNote fetchedAt={fetchedAt} source={source} note={note} />
      </div>
    </div>
  );
}

export function MarketWatchRoute() {
  return (
    <RequireAuth target="/market-watch">
      <Section
        id="market-watch"
        kicker="Tools · Market Watch"
        title="Market Watch"
        sub="The full PSX board from the PSX Data Portal — LDCP, open, high, low, current, change and volume. Defaults to the KSE-100; switch to All stocks for the whole board."
      >
        <MarketWatch />
      </Section>
    </RequireAuth>
  );
}
