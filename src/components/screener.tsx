"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Search } from "lucide-react";
import { RequireAuth } from "./SiteShell";
import { Section, fmt } from "./shared";
import { DPS_LABEL, Num, SourceNote } from "./dps-shared";
import { SECTOR_NAMES, type DpsScreenerRow } from "@/lib/dps";

type SortKey = "symbol" | "sectorName" | "marketCap" | "price" | "changePct" | "oneYearChangePct" | "pe" | "dividendYield" | "freeFloat" | "avgVolume30d";

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "symbol", label: "Symbol" },
  { key: "sectorName", label: "Sector" },
  { key: "marketCap", label: "Market cap", numeric: true },
  { key: "price", label: "Price", numeric: true },
  { key: "changePct", label: "Change (%)", numeric: true },
  { key: "oneYearChangePct", label: "1-yr ch. (%) *", numeric: true },
  { key: "pe", label: "P/E (TTM)", numeric: true },
  { key: "dividendYield", label: "Div. yield (%)", numeric: true },
  { key: "freeFloat", label: "Free float", numeric: true },
  { key: "avgVolume30d", label: "30d avg vol.", numeric: true },
];

function numInput(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function Screener() {
  const [rows, setRows] = useState<DpsScreenerRow[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [source, setSource] = useState("dps");
  const [note, setNote] = useState(DPS_LABEL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [minPe, setMinPe] = useState("");
  const [maxPe, setMaxPe] = useState("");
  const [minYield, setMinYield] = useState("");
  const [minFloat, setMinFloat] = useState("");
  const [minVol, setMinVol] = useState("");
  const [minChg, setMinChg] = useState("");
  const [minMcap, setMinMcap] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Deep link from the Sectors page: /screener?sector=0804
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("sector") ?? "";
    if (s && SECTOR_NAMES[s]) setTimeout(() => setSector(s), 0);
  }, []);

  useEffect(() => {
    fetch("/api/screener")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        setRows(d.rows ?? []);
        setFetchedAt(d.fetchedAt ?? null);
        setSource(d.source ?? "dps");
        setNote(d.note ?? DPS_LABEL);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setTimeout(() => setPage(1), 0);
  }, [query, sector, minPe, maxPe, minYield, minFloat, minVol, minChg, minMcap, pageSize]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    const loPe = numInput(minPe);
    const hiPe = numInput(maxPe);
    const loY = numInput(minYield);
    const loF = numInput(minFloat);
    const loV = numInput(minVol);
    const loC = numInput(minChg);
    const loM = numInput(minMcap);
    let out = rows;
    if (q) out = out.filter((r) => r.symbol.includes(q));
    if (sector) out = out.filter((r) => r.sectorCode === sector);
    if (loPe !== null) out = out.filter((r) => r.pe !== null && r.pe >= loPe);
    if (hiPe !== null) out = out.filter((r) => r.pe !== null && r.pe <= hiPe);
    if (loY !== null) out = out.filter((r) => (r.dividendYield ?? 0) >= loY);
    if (loF !== null) out = out.filter((r) => (r.freeFloat ?? 0) >= loF);
    if (loV !== null) out = out.filter((r) => (r.avgVolume30d ?? 0) >= loV);
    if (loC !== null) out = out.filter((r) => (r.changePct ?? 0) >= loC);
    if (loM !== null) out = out.filter((r) => (r.marketCap ?? 0) >= loM);
    const dir = sortDir === "asc" ? 1 : -1;
    return [...out].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (typeof av === "string") return av.localeCompare(bv as string) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [rows, query, sector, minPe, maxPe, minYield, minFloat, minVol, minChg, minMcap, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const onSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir(key === "symbol" || key === "sectorName" ? "asc" : "desc");
    }
  };

  const filterField = (label: string, value: string, set: (v: string) => void, placeholder: string) => (
    <label className="flex items-center gap-1.5 text-xs text-stone-600">
      {label}
      <input
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        inputMode="decimal"
        className="w-20 rounded-lg border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm outline-none focus:border-emerald-700"
      />
    </label>
  );

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" strokeWidth={1.5} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol"
            aria-label="Search symbol"
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 py-3 pl-10 pr-4 text-base outline-none focus:border-emerald-700 sm:text-sm"
          />
        </div>
        <select
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          aria-label="Filter by sector"
          className="min-h-12 rounded-lg border border-stone-300 bg-stone-50 px-3 py-3 text-sm"
        >
          <option value="">All sectors</option>
          {Object.entries(SECTOR_NAMES).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {filterField("P/E min", minPe, setMinPe, "e.g. 5")}
        {filterField("P/E max", maxPe, setMaxPe, "e.g. 15")}
        {filterField("Div. yield ≥ %", minYield, setMinYield, "e.g. 5")}
        {filterField("Free float ≥", minFloat, setMinFloat, "e.g. 0.3")}
        {filterField("30d avg vol. ≥", minVol, setMinVol, "e.g. 100000")}
        {filterField("Change ≥ %", minChg, setMinChg, "e.g. 0")}
        {filterField("Mkt cap ≥", minMcap, setMinMcap, "e.g. 1000")}
      </div>
      <p className="mt-2 text-xs text-stone-500">
        P/E 0.00 on DPS means missing — shown as “—”, never as a real 0. * 1-year change carries a DPS footnote. Rows link to the analyser; unresearched tickers show live data only, no verdict.
      </p>

      {loading ? (
        <p className="py-10 text-center text-sm text-stone-500">Loading screener…</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-700">Screener unavailable ({error}). No figures invented — try again later.</p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">No rows match these filters. Loosen a filter and try again.</p>
      ) : (
        <>
          <p className="mt-4 text-xs text-stone-500">{filtered.length} rows match</p>
          <div className="mt-2 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full min-w-[900px] text-sm">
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
                    </td>
                    <td className="px-3 py-2 text-xs text-stone-600">{r.sectorName ?? r.sectorCode ?? "—"}</td>
                    <td className="px-3 py-2 text-right"><Num v={r.marketCap} digits={0} /></td>
                    <td className="px-3 py-2 text-right font-medium"><Num v={r.price} /></td>
                    <td className={`px-3 py-2 text-right tabular-nums ${(r.changePct ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                      {r.changePct !== null ? `${r.changePct >= 0 ? "+" : ""}${fmt(r.changePct)}%` : "—"}
                    </td>
                    <td className={`px-3 py-2 text-right tabular-nums ${(r.oneYearChangePct ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                      {r.oneYearChangePct !== null ? `${r.oneYearChangePct >= 0 ? "+" : ""}${fmt(r.oneYearChangePct)}%` : "—"}
                    </td>
                    <td className="px-3 py-2 text-right"><Num v={r.pe} /></td>
                    <td className="px-3 py-2 text-right"><Num v={r.dividendYield} /></td>
                    <td className="px-3 py-2 text-right"><Num v={r.freeFloat} /></td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.avgVolume30d?.toLocaleString("en-PK") ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2 text-xs text-stone-600">
              Show
              <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} aria-label="Rows per page" className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm">
                {[25, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} entries</option>
                ))}
              </select>
            </label>
            <span className="text-xs text-stone-500">
              Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} entries
            </span>
            <span className="ml-auto flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium disabled:opacity-40">Previous</button>
              <span className="text-xs text-stone-500">Page {safePage} of {pageCount}</span>
              <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={safePage >= pageCount} className="min-h-10 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium disabled:opacity-40">Next</button>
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

export function ScreenerRoute() {
  return (
    <RequireAuth target="/screener">
      <Section
        id="screener"
        kicker="Tools · Screener"
        title="Screener"
        sub="Filter the traded universe by P/E, dividend yield, free float, 30-day average volume, change and market cap — from the PSX Data Portal."
      >
        <Screener />
      </Section>
    </RequireAuth>
  );
}
