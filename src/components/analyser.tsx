"use client";

import { RequireAuth, useSite } from "./SiteShell";
import { Section } from "./shared";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Search, X } from "lucide-react";
import {
  TICKERS,
  getTicker,
  killSwitchFailed,
  type Ticker,
} from "@/data/tickers";
import { UIN } from "@/data/tape";
import { SIX_STAGES, TICKER_LEVELS } from "@/data/reference";
import { ScoreRing, VerdictPill, fmt, type LiveQuote } from "./shared";
import { CHART_RANGES, ChangeText, DPS_LABEL, PriceChart, SourceNote } from "./dps-shared";
import type { DpsHistoricalBar, DpsMarketRow, DpsSymbol } from "@/lib/dps";

/** Exact label for any ticker the 12-phase system has not been run on. */
export const NOT_RESEARCHED_LABEL =
  "Not researched yet — live data only, no verdict. The 12-phase system has not been run on this ticker.";

export function Analyser({ liveMap }: { liveMap: Map<string, LiveQuote> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "core" | "satellite" | "accumulate" | "avoid">("all");
  const [selectedSymbol, setSelectedSymbol] = useState<string>(TICKERS[0].symbol);
  const [symbols, setSymbols] = useState<DpsSymbol[]>([]);
  const [dpsRows, setDpsRows] = useState<DpsMarketRow[]>([]);
  const [dpsFetchedAt, setDpsFetchedAt] = useState<string | null>(null);
  const [dpsSource, setDpsSource] = useState("dps");
  const [bars, setBars] = useState<DpsHistoricalBar[]>([]);
  const [chartRange, setChartRange] = useState<(typeof CHART_RANGES)[number]["key"]>("1Y");
  const [chartLoading, setChartLoading] = useState(false);

  const selected: Ticker | undefined = getTicker(selectedSymbol);
  const symbolInfo = useMemo(
    () => symbols.find((s) => s.symbol === selectedSymbol),
    [symbols, selectedSymbol],
  );
  const dpsRow = useMemo(
    () => dpsRows.find((r) => r.symbol === selectedSymbol),
    [dpsRows, selectedSymbol],
  );

  // Deep link from Market Watch / Screener / Board / Sectors: /analyser?symbol=BOP
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("symbol")?.trim().toUpperCase();
    if (s) setTimeout(() => setSelectedSymbol(s), 0);
  }, []);

  // Full DPS symbol list (1,076) + Market Watch rows for the live price row.
  useEffect(() => {
    fetch("/api/symbols")
      .then((r) => r.json())
      .then((d) => setSymbols(d.symbols ?? []))
      .catch(() => {});
    fetch("/api/market-watch?market=regular")
      .then((r) => r.json())
      .then((d) => {
        setDpsRows(d.rows ?? []);
        setDpsFetchedAt(d.fetchedAt ?? null);
        setDpsSource(d.source ?? "dps");
      })
      .catch(() => {});
  }, []);

  // Historical OHLCV for the chart, on every selection change.
  useEffect(() => {
    let cancelled = false;
    setTimeout(() => setChartLoading(true), 0);
    fetch(`/api/historical?symbol=${selectedSymbol}`)
      .then((r) => (r.ok ? r.json() : { bars: [] }))
      .then((d) => {
        if (!cancelled) setBars(d.bars ?? []);
      })
      .catch(() => {
        if (!cancelled) setBars([]);
      })
      .finally(() => {
        if (!cancelled) setChartLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSymbol]);

  const researchedMatches = useMemo(() => {
    const q = query.trim().toUpperCase();
    return TICKERS.filter((t) => {
      if (filter === "core" && t.sleeve !== "core") return false;
      if (filter === "satellite" && t.sleeve !== "satellite") return false;
      if (filter === "accumulate" && t.verdict !== "Accumulate") return false;
      if (filter === "avoid" && t.verdict !== "Avoid" && t.verdict !== "Strict Avoid") return false;
      if (!q) return true;
      return t.symbol.includes(q) || t.name.toUpperCase().includes(q);
    });
  }, [query, filter]);

  // Unresearched matches from the full DPS universe (search only; the
  // 30 researched tickers keep their verdicts — nothing is invented here).
  const unresearchedMatches = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return [];
    const researched = new Set(TICKERS.map((t) => t.symbol));
    return symbols
      .filter((s) => !researched.has(s.symbol) && (s.symbol.includes(q) || s.name.toUpperCase().includes(q)))
      .slice(0, 60);
  }, [query, symbols]);

  const allOptions = useMemo(() => {
    const opts: { symbol: string; label: string }[] = researchedMatches.map((t) => ({
      symbol: t.symbol,
      label: `${t.symbol} — ${t.name}`,
    }));
    for (const s of unresearchedMatches) {
      opts.push({ symbol: s.symbol, label: `${s.symbol} — ${s.name} (not researched)` });
    }
    if (!opts.some((o) => o.symbol === selectedSymbol)) {
      const name = symbolInfo?.name ?? selected?.name ?? selectedSymbol;
      opts.unshift({ symbol: selectedSymbol, label: `${selectedSymbol} — ${name}` });
    }
    return opts;
  }, [researchedMatches, unresearchedMatches, selectedSymbol, symbolInfo, selected]);

  const live = liveMap.get(selectedSymbol);
  const uin = selected ? UIN[selected.symbol] : undefined;
  const fails = selected ? killSwitchFailed(selected) : [];
  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All 30" },
    { key: "core", label: "Core" },
    { key: "satellite", label: "Satellite" },
    { key: "accumulate", label: "Accumulate" },
    { key: "avoid", label: "Avoid" },
  ];

  const rangeDays = CHART_RANGES.find((r) => r.key === chartRange)?.days ?? 262;
  const chartBars = bars.slice(-rangeDays);

  const livePriceRow = (
    <div className="rounded-xl border border-zinc-200 p-4">
      <p className="text-xs font-medium text-zinc-500">Live price — PSX Data Portal</p>
      {dpsRow && dpsRow.current !== null ? (
        <div className="mt-1 text-sm">
          <p className="text-2xl font-medium tabular-nums">Rs {fmt(dpsRow.current)}</p>
          <p>
            <ChangeText change={dpsRow.change} changePct={dpsRow.changePct} />
            <span className="text-zinc-600"> · Vol {dpsRow.volume?.toLocaleString("en-PK") ?? "—"}</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Open {fmt(dpsRow.open)} · High {fmt(dpsRow.high)} · Low {fmt(dpsRow.low)} · LDCP {fmt(dpsRow.ldcp)}
            {dpsRow.nc ? " · NC" : ""}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {DPS_LABEL}
            {dpsFetchedAt ? ` · Snapshot ${new Date(dpsFetchedAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT` : ""}
            {dpsSource !== "dps" ? ` · Source: ${dpsSource}` : ""}
          </p>
        </div>
      ) : live && live.status === "ok" && live.price != null ? (
        <div className="mt-1 text-sm">
          <p className="text-2xl font-medium tabular-nums">Rs {fmt(live.price)}</p>
          <p className={live.change != null && live.change >= 0 ? "text-emerald-700" : "text-red-700"}>
            {live.change != null ? `${live.change >= 0 ? "+" : ""}${fmt(live.change)} (${fmt(live.changePct)}%)` : "—"} · Vol {live.volume?.toLocaleString("en-PK") ?? "—"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">As of {live.timestamp ?? "—"} · PSX Lens / PSX (delayed)</p>
        </div>
      ) : (
        <p className="mt-1 text-sm text-zinc-500">
          Live quote unavailable — last known: see tape snapshot (UIN 13 Nov–3 Dec 2026). No price invented.
        </p>
      )}
    </div>
  );

  const chartCard = (
    <div className="mt-4 rounded-xl border border-zinc-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium">Price history</h4>
        <div className="flex gap-1.5" role="group" aria-label="Chart range">
          {CHART_RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setChartRange(r.key)}
              aria-pressed={chartRange === r.key}
              className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                chartRange === r.key
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-700"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3">
        {chartLoading ? (
          <p className="py-8 text-center text-sm text-stone-500">Loading history…</p>
        ) : bars.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500">No history available for this ticker right now.</p>
        ) : (
          <PriceChart bars={chartBars} />
        )}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" strokeWidth={1.5} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticker or company — 30 researched, plus the full 1,076-symbol DPS universe"
            aria-label="Search ticker or company"
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 py-3 pl-10 pr-4 text-base outline-none focus:border-emerald-700 focus:bg-stone-50 sm:text-sm"
          />
        </div>
        <select
          value={selectedSymbol}
          onChange={(e) => setSelectedSymbol(e.target.value)}
          aria-label="Choose a ticker"
          className="min-h-12 rounded-lg border border-stone-300 bg-stone-50 px-3 py-3 text-sm"
        >
          {allOptions.map((o) => (
            <option key={o.symbol} value={o.symbol}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter tickers">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`min-h-10 rounded-lg border px-4 py-2 text-xs font-medium ${
              filter === f.key
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-700"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="self-center text-xs text-stone-500">
          {researchedMatches.length} of 30 researched tickers
          {query ? ` matching “${query.trim()}”` : ""}
          {unresearchedMatches.length > 0 && ` · + ${unresearchedMatches.length} unresearched symbols`}
        </span>
      </div>

      {!selected ? (
        <div className="mt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 p-4 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-medium">
                  {selectedSymbol} — {symbolInfo?.name ?? "Unknown company"}
                </h3>
                <span className="rounded-md border border-zinc-300 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {symbolInfo?.sectorName ?? "PSX"}
                </span>
              </div>
              <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {NOT_RESEARCHED_LABEL}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                This ticker is in the PSX Data Portal universe, but the 12-phase system has not been run on it — so
                there is no verdict, score, kill-switch audit or thesis here. What you see below is live market data
                only: the current price row and the price history.
              </p>
            </div>
            <div className="space-y-3">{livePriceRow}</div>
          </div>
          {chartCard}
          <div className="mt-4">
            <SourceNote fetchedAt={dpsFetchedAt} source={dpsSource} />
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 p-4 lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-medium">
                  {selected.symbol} — {selected.name}
                </h3>
                <VerdictPill verdict={selected.verdict} />
                <span className="rounded-md border border-zinc-300 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {selected.classification}
                </span>
                <span className="rounded-md border border-zinc-300 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {selected.sleeve === "core" ? "Core" : "Satellite"} · {selected.sector}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700">{selected.thesis}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-zinc-500">Valuation</p>
                  <p className="text-sm">{selected.valuationMetric}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500">Entry idea</p>
                  <p className="text-sm">{selected.entryIdea}</p>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-zinc-500">Risks</p>
                <ul className="mt-1 list-disc pl-5 text-sm text-zinc-700">
                  {selected.risks.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <ScoreRing score={selected.score} verdict={selected.verdict} />
              </div>
              {livePriceRow}
              <div className="rounded-xl border border-zinc-200 p-4">
                <p className="text-xs font-medium text-zinc-500">Live quote (delayed) — PSX Lens</p>
                {live && live.status === "ok" && live.price != null ? (
                  <div className="mt-1 text-sm">
                    <p className="text-2xl font-medium tabular-nums">Rs {fmt(live.price)}</p>
                    <p className={live.change != null && live.change >= 0 ? "text-emerald-700" : "text-red-700"}>
                      {live.change != null ? `${live.change >= 0 ? "+" : ""}${fmt(live.change)} (${fmt(live.changePct)}%)` : "—"} · Vol {live.volume?.toLocaleString("en-PK") ?? "—"}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">As of {live.timestamp ?? "—"} · PSX Lens / PSX (delayed)</p>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-zinc-500">
                    Live quote unavailable — last known: see tape snapshot (UIN 13 Nov–3 Dec 2026). No price invented.
                  </p>
                )}
              </div>
              {uin && (
                <div className="rounded-xl border border-zinc-200 p-4">
                  <p className="text-xs font-medium text-zinc-500">Tape — UIN % (15-day series)</p>
                  <p className="mt-1 text-sm">
                    3 Dec: <span className="font-medium">{uin.series[14]}%</span> · MA4 (30 Nov–3 Dec): <span className="font-medium">{uin.ma4}%</span> · 13 Nov:{" "}
                    <span className="font-medium">{uin.series[0]}%</span> · Change:{" "}
                    <span className="font-medium">{uin.chg >= 0 ? "+" : ""}{uin.chg}pp</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    NCCPL daily files, 13 Nov–3 Dec 2026. Judge the 3–4 day average, not one day. Not live — published ~5 PM daily.
                  </p>
                </div>
              )}
              {TICKER_LEVELS[selected.symbol] && (
                <div className="rounded-xl border border-zinc-200 p-4">
                  <p className="text-xs font-medium text-zinc-500">
                    Technical levels — AKD, 2 Dec 2026 (close Rs {TICKER_LEVELS[selected.symbol].close})
                  </p>
                  <p className="mt-1 text-sm">
                    Support: <span className="font-medium">{TICKER_LEVELS[selected.symbol].s1} / {TICKER_LEVELS[selected.symbol].s2} / {TICKER_LEVELS[selected.symbol].s3}</span>
                  </p>
                  <p className="text-sm">
                    Pivot: <span className="font-medium">{TICKER_LEVELS[selected.symbol].pivot}</span> · Resistance:{" "}
                    <span className="font-medium">{TICKER_LEVELS[selected.symbol].r1} / {TICKER_LEVELS[selected.symbol].r2} / {TICKER_LEVELS[selected.symbol].r3}</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">AKD Technical Daily 02-12-26, synopsis table. Levels only — not a call.</p>
                </div>
              )}
              {selected.analystNote && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                  <p className="text-xs font-medium text-amber-700">Analyst flag — note, not a verdict change</p>
                  <p className="mt-1 text-sm text-amber-900">{selected.analystNote}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Kill-switch — 12-minute forensic audit</h4>
              <span className={`rounded-lg px-2.5 py-0.5 text-xs font-medium ${fails.length === 0 ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
                {fails.length === 0 ? "Passed — no automatic reject" : `${fails.length} automatic reject${fails.length > 1 ? "s" : ""}`}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {selected.killSwitch.map((k) => (
                <div key={k.label} className={`rounded-lg border px-3 py-2 text-sm ${k.status === "fail" ? "border-red-300 bg-red-50" : k.status === "watch" ? "border-amber-300 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
                  <p className="flex items-center gap-1.5 font-medium">
                    {k.status === "fail" ? (
                      <X className="h-4 w-4 shrink-0 text-red-700" strokeWidth={1.5} aria-hidden />
                    ) : k.status === "watch" ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={1.5} aria-hidden />
                    ) : (
                      <Check className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={1.5} aria-hidden />
                    )}
                    {k.label}
                  </p>
                  <p className="text-xs text-zinc-600">{k.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <h4 className="font-medium">6-stage breakdown for this ticker</h4>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {SIX_STAGES.map((s) => (
                <div key={s.stage} className="rounded-xl border border-zinc-200 p-3 text-sm">
                  <p className="font-semibold">{s.stage}: {s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {chartCard}

          <div className="mt-4">
            <h4 className="font-medium">All 30 tickers</h4>
            <p className="text-xs text-stone-500">Tap any ticker to open its full report. The list follows your search and filters above.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {researchedMatches.map((t) => (
                <button
                  key={t.symbol}
                  onClick={() => setSelectedSymbol(t.symbol)}
                  className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-semibold ${t.symbol === selectedSymbol ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300 bg-stone-50 hover:border-emerald-700"}`}
                >
                  {t.symbol} · {t.score}
                </button>
              ))}
              {researchedMatches.length === 0 && (
                <p className="text-sm text-stone-500">No researched tickers match that search. Try a symbol like OGDC or a name like Meezan.</p>
              )}
            </div>
            {unresearchedMatches.length > 0 && (
              <>
                <p className="mt-3 text-xs text-stone-500">Unresearched symbols matching your search — live data only, no verdict:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {unresearchedMatches.map((s) => (
                    <button
                      key={s.symbol}
                      onClick={() => setSelectedSymbol(s.symbol)}
                      className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-semibold ${s.symbol === selectedSymbol ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300 bg-stone-50 hover:border-emerald-700"}`}
                    >
                      {s.symbol}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** /analyser — the ticker analyser, gated behind log-in. */
export function AnalyserRoute() {
  const { liveMap } = useSite();
  return (
    <RequireAuth target="/analyser">
      <Section
        id="analyser"
        kicker="Step 1 · Analyser"
        title="Ticker analyser"
        sub="30 researched tickers with the full verdict, score, kill-switch audit and entry idea — plus live data for every KSE-100 constituent and the full 1,076-symbol DPS universe. Unresearched tickers show live data only, never an invented verdict."
      >
        <Analyser liveMap={liveMap} />
      </Section>
    </RequireAuth>
  );
}
