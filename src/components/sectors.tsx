"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "./SiteShell";
import { Section } from "./shared";
import { ChangeText, DPS_LABEL, Num, SourceNote } from "./dps-shared";
import type { DpsIndexConstituent, DpsSector } from "@/lib/dps";

export function Sectors() {
  const [sectors, setSectors] = useState<DpsSector[]>([]);
  const [constituents, setConstituents] = useState<DpsIndexConstituent[]>([]);
  const [kseCount, setKseCount] = useState(0);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [source, setSource] = useState("dps");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/sectors").then((r) => {
        if (!r.ok) throw new Error(`sectors HTTP ${r.status}`);
        return r.json();
      }),
      fetch("/api/kse100").then((r) => r.json()),
    ])
      .then(([s, k]) => {
        setSectors(s.sectors ?? []);
        setFetchedAt(s.fetchedAt ?? null);
        setSource(s.source ?? "dps");
        setConstituents(k.constituents ?? []);
        setKseCount(k.count ?? 0);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const sortedConstituents = useMemo(
    () => [...constituents].sort((a, b) => (b.indexWeightPct ?? 0) - (a.indexWeightPct ?? 0)),
    [constituents],
  );

  return (
    <div>
      {loading ? (
        <p className="py-10 text-center text-sm text-stone-500">Loading sectors…</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-700">Sectors unavailable ({error}). No figures invented — try again later.</p>
      ) : (
        <>
          <h3 className="font-medium">Sector summary — 38 sectors</h3>
          <p className="mt-1 text-sm text-stone-600">
            Advance / decline / unchanged, turnover and market cap from the PSX Data Portal. Tap a sector to open the
            screener filtered to it.
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-100 text-left text-xs text-stone-500">
                  <th className="px-3 py-2.5 font-medium">Sector</th>
                  <th className="px-3 py-2.5 text-right font-medium">Advance</th>
                  <th className="px-3 py-2.5 text-right font-medium">Decline</th>
                  <th className="px-3 py-2.5 text-right font-medium">Unchanged</th>
                  <th className="px-3 py-2.5 text-right font-medium">Turnover</th>
                  <th className="px-3 py-2.5 text-right font-medium">Market cap (B)</th>
                </tr>
              </thead>
              <tbody>
                {sectors.map((s) => (
                  <tr key={s.code} className="border-b border-stone-100 last:border-0 hover:bg-stone-100/60">
                    <td className="px-3 py-2">
                      <Link href={`/screener?sector=${s.code}`} className="font-medium text-emerald-800 hover:underline">
                        {s.name}
                      </Link>
                      <span className="block text-xs text-stone-500">{s.code}</span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-emerald-700">{s.advance ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-red-700">{s.decline ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{s.unchange ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{s.turnover?.toLocaleString("en-PK") ?? "—"}</td>
                    <td className="px-3 py-2 text-right"><Num v={s.marketCapB} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-8 font-medium">
            KSE-100 constituents &amp; weights {kseCount > 0 && <span className="text-sm font-normal text-stone-500">({kseCount} constituents)</span>}
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            Index weight (IDX WTG %) and index points (IDX POINT) from the PSX Data Portal. Tap a symbol to open its
            analyser view — constituents outside the 30 researched tickers show live data only, no verdict.
          </p>
          {sortedConstituents.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">Constituents unavailable in this snapshot (DPS unreachable — headline only). Try again later.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-100 text-left text-xs text-stone-500">
                    <th className="px-3 py-2.5 font-medium">Symbol</th>
                    <th className="px-3 py-2.5 text-right font-medium">Current</th>
                    <th className="px-3 py-2.5 text-right font-medium">Change</th>
                    <th className="px-3 py-2.5 text-right font-medium">Idx wtg (%)</th>
                    <th className="px-3 py-2.5 text-right font-medium">Idx points</th>
                    <th className="px-3 py-2.5 text-right font-medium">Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedConstituents.map((c) => (
                    <tr key={c.symbol} className="border-b border-stone-100 last:border-0 hover:bg-stone-100/60">
                      <td className="px-3 py-2">
                        <Link href={`/analyser?symbol=${c.symbol}`} className="font-medium text-emerald-800 hover:underline">
                          {c.symbol}
                        </Link>
                        <span className="block max-w-52 truncate text-xs text-stone-500">{c.name ?? ""}</span>
                      </td>
                      <td className="px-3 py-2 text-right font-medium"><Num v={c.current} /></td>
                      <td className="px-3 py-2 text-right"><ChangeText change={c.change} changePct={c.changePct} /></td>
                      <td className="px-3 py-2 text-right"><Num v={c.indexWeightPct} /></td>
                      <td className="px-3 py-2 text-right"><Num v={c.indexPoints} /></td>
                      <td className="px-3 py-2 text-right tabular-nums">{c.volume?.toLocaleString("en-PK") ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <div className="mt-4">
        <SourceNote fetchedAt={fetchedAt} source={source} note={DPS_LABEL} />
      </div>
    </div>
  );
}

export function SectorsRoute() {
  return (
    <RequireAuth target="/sectors">
      <Section
        id="sectors"
        kicker="Learn · Sectors"
        title="Sectors & KSE-100"
        sub="All 38 PSX sectors with advance/decline, turnover and market cap — plus the full KSE-100 constituent list with index weights."
      >
        <Sectors />
      </Section>
    </RequireAuth>
  );
}
