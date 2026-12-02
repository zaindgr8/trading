"use client";

import { RequireAuth, useSite } from "./SiteShell";
import { Section } from "./shared";

import { useMemo, useState } from "react";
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

export function Analyser({ liveMap }: { liveMap: Map<string, LiveQuote> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "core" | "satellite" | "accumulate" | "avoid">("all");
  const [selected, setSelected] = useState<Ticker>(TICKERS[0]);
  const matches = useMemo(() => {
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
  const live = liveMap.get(selected.symbol);
  const uin = UIN[selected.symbol];
  const fails = killSwitchFailed(selected);
  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All 30" },
    { key: "core", label: "Core" },
    { key: "satellite", label: "Satellite" },
    { key: "accumulate", label: "Accumulate" },
    { key: "avoid", label: "Avoid" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" strokeWidth={1.5} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ticker or company"
            aria-label="Search ticker or company"
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 py-3 pl-10 pr-4 text-base outline-none focus:border-emerald-700 focus:bg-stone-50 sm:text-sm"
          />
        </div>
        <select
          value={selected.symbol}
          onChange={(e) => setSelected(getTicker(e.target.value) ?? TICKERS[0])}
          aria-label="Choose a ticker"
          className="min-h-12 rounded-lg border border-stone-300 bg-stone-50 px-3 py-3 text-sm"
        >
          {matches.map((t) => (
            <option key={t.symbol} value={t.symbol}>
              {t.symbol} — {t.name}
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
          {matches.length} of 30 tickers{query ? ` matching “${query.trim()}”` : ""}
        </span>
      </div>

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
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-medium text-zinc-500">Live quote (delayed)</p>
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
                Live quote unavailable — last known: see tape snapshot (UIN 13 Nov–2 Dec 2026). No price invented.
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-medium text-zinc-500">Tape — UIN % (14-day series)</p>
            <p className="mt-1 text-sm">
              2 Dec: <span className="font-medium">{uin.series[13]}%</span> · MA4 (27 Nov–2 Dec): <span className="font-medium">{uin.ma4}%</span> · 13 Nov:{" "}
              <span className="font-medium">{uin.series[0]}%</span> · Change:{" "}
              <span className="font-medium">{uin.chg >= 0 ? "+" : ""}{uin.chg}pp</span>
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              NCCPL daily files, 13 Nov–2 Dec 2026. Judge the 3–4 day average, not one day. Not live — published ~5 PM daily.
            </p>
          </div>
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

      <div className="mt-4">
        <h4 className="font-medium">All 30 tickers</h4>
        <p className="text-xs text-stone-500">Tap any ticker to open its full report. The list follows your search and filters above.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {matches.map((t) => (
            <button
              key={t.symbol}
              onClick={() => setSelected(t)}
              className={`min-h-10 rounded-lg border px-3 py-2 text-xs font-semibold ${t.symbol === selected.symbol ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300 bg-stone-50 hover:border-emerald-700"}`}
            >
              {t.symbol} · {t.score}
            </button>
          ))}
          {matches.length === 0 && (
            <p className="text-sm text-stone-500">No tickers match that search. Try a symbol like OGDC or a name like Meezan.</p>
          )}
        </div>
      </div>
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
        sub="30 tickers: 15 blue chips (core) + 15 penny vault (satellite). Scores are the app's own derivation — not lesson figures, not live prices."
      >
        <Analyser liveMap={liveMap} />
      </Section>
    </RequireAuth>
  );
}
