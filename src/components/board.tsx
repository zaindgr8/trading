"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "./SiteShell";
import { Section, fmt } from "./shared";
import { DPS_LABEL, Num, SourceNote } from "./dps-shared";
import type { DpsBoardRow } from "@/lib/dps";

function Depth({ label, vol, price }: { label: string; vol: number | null; price: number | null }) {
  if (!vol || vol === 0 || !price || price === 0) return null;
  return (
    <span className="text-xs text-stone-500">
      {label} {vol.toLocaleString("en-PK")} @ Rs {fmt(price)}
    </span>
  );
}

function TopList({ title, rows, by }: { title: string; rows: DpsBoardRow[]; by: "gainers" | "losers" | "volume" }) {
  const sorted = useMemo(() => {
    if (by === "gainers") return [...rows].sort((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity)).slice(0, 10);
    if (by === "losers") return [...rows].sort((a, b) => (a.change ?? Infinity) - (b.change ?? Infinity)).slice(0, 10);
    return [...rows].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)).slice(0, 10);
  }, [rows, by]);
  return (
    <div className="rounded-xl border border-stone-200 p-4">
      <h4 className="font-medium">{title}</h4>
      <ol className="mt-2 space-y-1.5 text-sm">
        {sorted.map((r) => (
          <li key={r.symbol} className="flex items-baseline justify-between gap-2">
            <Link href={`/analyser?symbol=${r.symbol}`} className="font-medium text-emerald-800 hover:underline">
              {r.symbol}
            </Link>
            <span className="text-xs text-stone-500">{r.name ?? ""}</span>
            <span className={`ml-auto tabular-nums ${(r.change ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>
              {by === "volume"
                ? `${r.volume?.toLocaleString("en-PK") ?? "—"} shares`
                : `${r.change !== null ? `${r.change >= 0 ? "+" : ""}${fmt(r.change)}` : "—"} · LDCP ${fmt(r.ldcp)}`}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Board() {
  const [rows, setRows] = useState<DpsBoardRow[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [source, setSource] = useState("dps");
  const [note, setNote] = useState(DPS_LABEL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  useEffect(() => {
    fetch("/api/board")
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

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    const out = q ? rows.filter((r) => r.symbol.includes(q) || (r.name ?? "").toUpperCase().includes(q)) : rows;
    return [...out].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0));
  }, [rows, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const anyDepth = rows.some((r) => (r.bidVol ?? 0) > 0 || (r.offerVol ?? 0) > 0);

  return (
    <div>
      <p className="text-sm text-stone-600">
        Regular-market trading board (REG / main). Bid/offer depth is session-only — after the 15:30 PKT close it is
        0 / 0.00 on DPS, so depth is shown only when non-zero.
        {!anyDepth && rows.length > 0 && " No session depth is available in this snapshot (market closed)."}
      </p>

      {loading ? (
        <p className="py-10 text-center text-sm text-stone-500">Loading trading board…</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-700">Trading board unavailable ({error}). No figures invented — try again later.</p>
      ) : (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <TopList title="Top gainers — by change" rows={rows} by="gainers" />
            <TopList title="Top losers — by change" rows={rows} by="losers" />
            <TopList title="Most active — by volume" rows={rows} by="volume" />
          </div>

          <div className="mt-4">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search symbol or company"
              aria-label="Search symbol or company"
              className="min-h-12 w-full rounded-lg border border-stone-300 bg-stone-50 px-4 py-3 text-base outline-none focus:border-emerald-700 sm:text-sm"
            />
          </div>

          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-100 text-left text-xs text-stone-500">
                  <th className="px-3 py-2.5 font-medium">Symbol</th>
                  <th className="px-3 py-2.5 text-right font-medium">LDCP</th>
                  <th className="px-3 py-2.5 text-right font-medium">Change</th>
                  <th className="px-3 py-2.5 text-right font-medium">Volume</th>
                  <th className="px-3 py-2.5 font-medium">Session depth</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr key={r.symbol} className="border-b border-stone-100 last:border-0 hover:bg-stone-100/60">
                    <td className="px-3 py-2">
                      <Link href={`/analyser?symbol=${r.symbol}`} className="font-medium text-emerald-800 hover:underline">
                        {r.symbol}
                      </Link>
                      <span className="block max-w-52 truncate text-xs text-stone-500">{r.name ?? ""}</span>
                    </td>
                    <td className="px-3 py-2 text-right"><Num v={r.ldcp} /></td>
                    <td className={`px-3 py-2 text-right tabular-nums ${(r.change ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                      {r.change !== null ? `${r.change >= 0 ? "+" : ""}${fmt(r.change)}` : "—"}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.volume?.toLocaleString("en-PK") ?? "—"}</td>
                    <td className="px-3 py-2">
                      <span className="flex flex-col gap-0.5">
                        <Depth label="Bid" vol={r.bidVol} price={r.bidPrice} />
                        <Depth label="Offer" vol={r.offerVol} price={r.offerPrice} />
                        {(r.bidVol ?? 0) === 0 && (r.offerVol ?? 0) === 0 && (
                          <span className="text-xs text-stone-400">No depth — session closed</span>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center gap-3 text-sm">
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

export function BoardRoute() {
  return (
    <RequireAuth target="/board">
      <Section
        id="board"
        kicker="Tools · Trading Board"
        title="Trading board"
        sub="Top movers by change and by volume from the DPS regular-market board, with session bid/offer depth where it exists."
      >
        <Board />
      </Section>
    </RequireAuth>
  );
}
