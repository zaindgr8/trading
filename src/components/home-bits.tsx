"use client";

import { ArrowRight } from "lucide-react";
import { TICKERS, getTicker, killSwitchFailed } from "@/data/tickers";
import { UIN } from "@/data/tape";
import { fmt, VERDICT_DOT, ScoreRing, VerdictPill, type LiveData } from "./shared";

export function TapeStrip() {
  return (
    <div className="rounded-2xl border border-stone-200/80 bg-stone-50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs tabular-nums">
        <span className="font-medium text-stone-500">Tape · 4-day UIN average to 10 Dec</span>
        {TICKERS.map((t) => (
          <span key={t.symbol} className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className={`h-1.5 w-1.5 rounded-lg ${VERDICT_DOT[t.verdict] ?? "bg-stone-400"}`} aria-hidden />
            <span className="font-medium text-stone-800">{t.symbol}</span>
            <span className="text-stone-500">{UIN[t.symbol].ma4}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The hero's product moment — the real analyser card for MEBL, built from the app's own data. */
export function HeroPreview({ onOpen }: { onOpen: (e: React.MouseEvent) => void }) {
  const t = getTicker("MEBL")!;
  const uin = UIN["MEBL"];
  const fails = killSwitchFailed(t);
  return (
    <a
      href="/analyser"
      onClick={onOpen}
      className="group block rounded-2xl border border-stone-200/80 bg-stone-50 p-6 shadow-[0_8px_24px_rgba(23,19,16,0.06)] transition-colors hover:border-emerald-700"
      aria-label="Open the Meezan Bank analyser report"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-medium">MEBL — Meezan Bank</h3>
        <VerdictPill verdict={t.verdict} />
        <span className="rounded-md border border-stone-300 bg-stone-50 px-2 py-0.5 text-xs font-medium text-stone-600">
          {t.classification}
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <ScoreRing score={t.score} verdict={t.verdict} />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-relaxed text-stone-700">{t.thesis}</p>
          <p className="mt-3 text-sm">
            Tape — 4-day UIN average: <span className="font-medium">{uin.ma4}%</span> · 10 Dec:{" "}
            <span className="font-medium">{uin.series[19]}%</span>
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-1.5 w-24 overflow-hidden rounded-sm bg-stone-200">
              <span className="block h-full rounded-sm bg-emerald-600" style={{ width: `${uin.ma4}%` }} />
            </span>
            <span className="text-xs text-stone-500">
              Kill-switch: {fails.length === 0 ? "passed" : `${fails.length} rejects`}
            </span>
          </div>
          <p className="mt-3 text-sm text-stone-600">
            <span className="font-medium text-stone-800">Entry idea:</span> {t.entryIdea}
          </p>
        </div>
      </div>
      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800">
        Open the full report
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </p>
    </a>
  );
}
export function LiveBanner({ live, liveError }: { live: LiveData | null; liveError: string | null }) {
  const kse = live?.indices.find((i) => i.indexId === "KSE100");
  return (
    <div className="rounded-2xl bg-emerald-800 p-5 text-white sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium text-emerald-300">
            <span className="inline-block h-2 w-2 rounded-lg bg-emerald-400" />
            Market — delayed, not real-time
          </p>
          <p className="mt-2 text-4xl font-medium tabular-nums sm:text-5xl">
            KSE-100 {kse ? fmt(kse.value, 0) : "—"}
            {kse?.change != null && (
              <span className={`ml-3 align-middle text-lg font-medium tabular-nums ${kse.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {kse.change >= 0 ? "+" : ""}
                {fmt(kse.change, 0)}
              </span>
            )}
          </p>
        </div>
        <div className="text-left text-xs leading-relaxed text-emerald-100/80 sm:text-right">
          {live ? (
            <>
              <p>As of: {kse?.timestamp ?? live.fetchedAt}</p>
              <p>Fetched: {new Date(live.fetchedAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT</p>
            </>
          ) : (
            <p>{liveError ?? "Loading live data…"}</p>
          )}
        </div>
      </div>
      <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-emerald-100/70">
        Source: PSX Lens (api.psxlens.com), source data PSX. Prices are <span className="font-medium text-white">delayed</span>,
        published after the 15:30 PKT close — not real-time ticks. No official public PSX API exists; real-time ticks need a
        pyPSX key (see README). If live data fails, this app falls back to the labelled 2 Dec 2026 snapshot — never invented prices.
      </p>
      {!live && liveError && (
        <p className="mt-3 rounded-xl bg-red-900/60 px-3 py-2 text-xs text-red-100">
          Live fetch failed ({liveError}). Showing the last-known snapshot below — labelled as such.
        </p>
      )}
    </div>
  );
}

/** Log in / Sign up modal — open email auth for anyone (Supabase).
 *  Email + password sign-in and sign-up, plus a forgot-password reset link.
 *  No approval, no allowlist, no gatekeeping: anyone can create an account.
 *  A collapsed "Owner login" section at the bottom keeps the old static
 *  username/password check (src/app/api/access/route.ts) as a hidden
 *  fallback for the owner only. Email auth is the login now. */
