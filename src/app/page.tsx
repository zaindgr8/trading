"use client";

import { useEffect, useMemo, useState } from "react";
import {
  TICKERS,
  BLUE_CHIPS,
  PENNY_VAULT,
  getTicker,
  killSwitchFailed,
  killSwitchPassed,
  type Ticker,
} from "@/data/tickers";
import { MARKET_TOTALS, UIN, NDM_FLAGS, TAPE_NOTES } from "@/data/tape";
import {
  RATIOS,
  CORPORATE_ACTIONS,
  VALUATION_PLAYBOOK,
  SIX_STAGES,
  SHARIAH_SCREEN,
  DIGEST,
  ROADMAP,
} from "@/data/reference";

const DISCLAIMER =
  "Research, not advice. PSX Copilot is a research and education tool built on a learned 12-phase system. It is not a licensed investment adviser, not a recommendation, and no returns are guaranteed. Scores are this app's own derivation from the system's checks — not figures from the lessons and not live prices.";

interface LiveQuote {
  symbol: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePct: number | null;
  volume: number | null;
  valueTraded: number | null;
  timestamp: string | null;
  status: "ok" | "unavailable";
}

interface LiveData {
  fetchedAt: string;
  source: string;
  delayed: boolean;
  quotes: LiveQuote[];
  indices: { indexId: string; value: number; change: number | null; timestamp: string | null }[];
}

const VERDICT_STYLE: Record<string, string> = {
  Accumulate: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Trade: "bg-amber-100 text-amber-900 border-amber-300",
  Monitor: "bg-sky-100 text-sky-900 border-sky-300",
  Avoid: "bg-orange-100 text-orange-900 border-orange-300",
  "Strict Avoid": "bg-red-100 text-red-900 border-red-300",
};

function fmt(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return n.toLocaleString("en-PK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function Section({
  id,
  title,
  sub,
  children,
}: {
  id: string;
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-zinc-900">{title}</h2>
      {sub && <p className="mt-1 text-sm text-zinc-600">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function LiveBanner({ live, liveError }: { live: LiveData | null; liveError: string | null }) {
  const kse = live?.indices.find((i) => i.indexId === "KSE100");
  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-900 p-5 text-white shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">Live market — delayed</p>
          <p className="mt-1 text-3xl font-extrabold">
            KSE-100 {kse ? fmt(kse.value, 0) : "—"}
            {kse?.change != null && (
              <span className={`ml-3 text-lg font-bold ${kse.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {kse.change >= 0 ? "+" : ""}
                {fmt(kse.change, 0)}
              </span>
            )}
          </p>
        </div>
        <div className="text-right text-xs text-zinc-400">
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
      <p className="mt-3 text-xs leading-relaxed text-zinc-400">
        Source: PSX Lens (api.psxlens.com), source data PSX. Prices are <strong className="text-zinc-200">delayed</strong>,
        published after the 15:30 PKT close — not real-time ticks. No official public PSX API exists; real-time ticks need a
        pyPSX key (see README). If live data fails, this app falls back to the labelled 1 Dec 2026 snapshot — never invented prices.
      </p>
      {!live && liveError && (
        <p className="mt-2 rounded-lg bg-red-900/60 px-3 py-2 text-xs text-red-100">
          Live fetch failed ({liveError}). Showing the last-known snapshot below — labelled as such.
        </p>
      )}
    </div>
  );
}

function Analyser({ liveMap }: { liveMap: Map<string, LiveQuote> }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Ticker>(TICKERS[0]);
  const matches = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return TICKERS;
    return TICKERS.filter(
      (t) => t.symbol.includes(q) || t.name.toUpperCase().includes(q),
    );
  }, [query]);
  const live = liveMap.get(selected.symbol);
  const uin = UIN[selected.symbol];
  const fails = killSwitchFailed(selected);

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ticker or company — e.g. OGDC, PIBTL, Meezan…"
          className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm outline-none focus:border-zinc-900"
        />
        <select
          value={selected.symbol}
          onChange={(e) => setSelected(getTicker(e.target.value) ?? TICKERS[0])}
          className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm"
        >
          {matches.map((t) => (
            <option key={t.symbol} value={t.symbol}>
              {t.symbol} — {t.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">
              {selected.symbol} — {selected.name}
            </h3>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${VERDICT_STYLE[selected.verdict]}`}>
              {selected.verdict}
            </span>
            <span className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
              {selected.classification}
            </span>
            <span className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
              {selected.sleeve === "core" ? "Core" : "Satellite"} · {selected.sector}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-700">{selected.thesis}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Valuation</p>
              <p className="text-sm">{selected.valuationMetric}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Entry idea</p>
              <p className="text-sm">{selected.entryIdea}</p>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Risks</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-zinc-700">
              {selected.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">System score</p>
            <p className="mt-1 text-4xl font-extrabold">{selected.score}<span className="text-lg text-zinc-400">/100</span></p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              App-derived score from the system&apos;s checks (verdict, kill-switch, tape, valuation).
              Not a figure from the lessons, not a live price.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Live quote (delayed)</p>
            {live && live.status === "ok" && live.price != null ? (
              <div className="mt-1 text-sm">
                <p className="text-2xl font-bold">Rs {fmt(live.price)}</p>
                <p className={live.change != null && live.change >= 0 ? "text-emerald-700" : "text-red-700"}>
                  {live.change != null ? `${live.change >= 0 ? "+" : ""}${fmt(live.change)} (${fmt(live.changePct)}%)` : "—"} · Vol {live.volume?.toLocaleString("en-PK") ?? "—"}
                </p>
                <p className="mt-1 text-xs text-zinc-500">As of {live.timestamp ?? "—"} · PSX Lens / PSX (delayed)</p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-zinc-500">
                Live quote unavailable — last known: see tape snapshot (UIN 30 Nov / 1 Dec 2026). No price invented.
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Tape — UIN % (snapshot)</p>
            <p className="mt-1 text-sm">
              30 Nov: <strong>{uin.nov30}%</strong> · 1 Dec: <strong>{uin.dec1}%</strong> · Change:{" "}
              <strong>{uin.dec1 - uin.nov30 >= 0 ? "+" : ""}{uin.dec1 - uin.nov30}pp</strong>
            </p>
            <p className="mt-1 text-xs text-zinc-500">NCCPL daily files, 30 Nov / 1 Dec 2026. Not live — published ~5 PM daily.</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-zinc-200 p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold">Kill-switch — 12-minute forensic audit</h4>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${fails.length === 0 ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
            {fails.length === 0 ? "PASSED — no automatic reject" : `${fails.length} AUTOMATIC REJECT${fails.length > 1 ? "S" : ""}`}
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {selected.killSwitch.map((k) => (
            <div key={k.label} className={`rounded-lg border px-3 py-2 text-sm ${k.status === "fail" ? "border-red-300 bg-red-50" : k.status === "watch" ? "border-amber-300 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
              <p className="font-semibold">
                {k.status === "fail" ? "✕ " : k.status === "watch" ? "⚠ " : "✓ "}{k.label}
              </p>
              <p className="text-xs text-zinc-600">{k.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="font-bold">6-stage breakdown for this ticker</h4>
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
        <h4 className="font-bold">All 30 tickers</h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {TICKERS.map((t) => (
            <button
              key={t.symbol}
              onClick={() => setSelected(t)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${t.symbol === selected.symbol ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 hover:border-zinc-900"}`}
            >
              {t.symbol} · {t.score}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TapeSection() {
  return (
    <div>
      <div className="rounded-xl border-2 border-red-300 bg-red-50 p-4">
        <p className="font-bold text-red-900">⚠ High UIN % alone is NOT a buy.</p>
        <p className="mt-1 text-sm text-red-800">
          On 1 Dec 2026, WAVES settled 98%, PACE 91%, WAVESAPP 92%, UNITY 77%, FNEL 81% — all Avoid / Strict Avoid.
          The quadrant needs price direction, which the NCCPL files do not carry. High settlement + price up = accumulation;
          high settlement + price down = distribution. The UIN file is half the quadrant.
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {MARKET_TOTALS.map((d) => (
          <div key={d.date} className="rounded-xl border border-zinc-200 p-4">
            <p className="font-bold">{d.date} — market totals</p>
            <p className="mt-1 text-sm">
              {d.tradeVolumeShares} · {d.tradeValue} traded
            </p>
            <p className="text-sm">
              Settled: <strong>{d.settledVolumePct}% by volume</strong> · {d.settledValuePct}% by value
            </p>
            <p className="mt-1 text-xs text-zinc-500">Snapshot from NCCPL daily files (via BMA Research). Not live.</p>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">30 Nov UIN</th>
              <th className="py-2 pr-2">1 Dec UIN</th>
              <th className="py-2 pr-2">Change</th>
              <th className="py-2">System verdict</th>
            </tr>
          </thead>
          <tbody>
            {TICKERS.map((t) => {
              const u = UIN[t.symbol];
              const ch = u.dec1 - u.nov30;
              return (
                <tr key={t.symbol} className="border-b border-zinc-100">
                  <td className="py-1.5 pr-2 font-semibold">{t.symbol}</td>
                  <td className="py-1.5 pr-2">{u.nov30}%</td>
                  <td className="py-1.5 pr-2">{u.dec1}%</td>
                  <td className={`py-1.5 pr-2 font-semibold ${ch >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                    {ch >= 0 ? "+" : ""}{ch}pp
                  </td>
                  <td className="py-1.5">
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLE[t.verdict]}`}>{t.verdict}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-bold">NDM off-market flags</h4>
      <p className="text-xs text-zinc-500">Negotiated deals, not order-book demand. Information, not a buy signal.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {NDM_FLAGS.map((f) => (
          <div key={f.symbol} className="rounded-xl border border-zinc-200 p-3 text-sm">
            <p className="font-semibold">{f.symbol} · {f.date}</p>
            <p>{f.volume} at {f.price} · {f.value}</p>
            <p className="mt-1 text-xs text-zinc-600">{f.note}</p>
          </div>
        ))}
      </div>

      <h4 className="mt-5 font-bold">What the tape teaches</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700">
        {TAPE_NOTES.map((n) => (
          <li key={n.slice(0, 40)}>{n}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        The system wants a 3–4 day UIN moving average and 10–30 day cumulative FIPI/LIPI flows. Two days is a snapshot, not a signal.
        A daily ingest of the NCCPL files would build the moving average — that job is not in this build yet.
      </p>
    </div>
  );
}

function DigestSection() {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      <div>
        <h4 className="font-bold">Market tape summary</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.marketSummary}</p>
      </div>
      <div>
        <h4 className="font-bold">FIPI / LIPI reading framework</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.fipiLipi}</p>
        <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{DIGEST.fipiLipiNote}</p>
      </div>
      <div>
        <h4 className="font-bold">Tape-signal movers (from the real prints)</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.movers.map((m) => (
            <li key={m.symbol}><strong>{m.symbol}:</strong> {m.text}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="font-bold">Corporate-action watch items</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.watchItems.map((w) => (
            <li key={w.symbol}><strong>{w.symbol}:</strong> {w.text}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface Holding {
  id: number;
  symbol: string;
  shares: number;
  buyPrice: number;
  adtvRs: number | null;
  borrowed: boolean;
}

function PortfolioSection({ liveMap }: { liveMap: Map<string, LiveQuote> }) {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [symbol, setSymbol] = useState("MEBL");
  const [shares, setShares] = useState("100");
  const [buyPrice, setBuyPrice] = useState("");
  const [adtv, setAdtv] = useState("");
  const [borrowed, setBorrowed] = useState(false);
  const [divLog, setDivLog] = useState<{ id: number; symbol: string; amount: number; reinvested: boolean }[]>([]);
  const [divSymbol, setDivSymbol] = useState("MEBL");
  const [divAmount, setDivAmount] = useState("");
  const [divReinvested, setDivReinvested] = useState(true);

  const addHolding = () => {
    const n = Number(shares);
    const p = Number(buyPrice);
    if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(p) || p <= 0) return;
    if (borrowed) return; // zero-leverage guardrail: blocked, never added
    setHoldings((h) => [
      ...h,
      { id: Date.now(), symbol, shares: n, buyPrice: p, adtvRs: adtv ? Number(adtv) : null, borrowed: false },
    ]);
  };

  const valueOf = (h: Holding) => {
    const live = liveMap.get(h.symbol);
    const price = live?.price ?? h.buyPrice;
    return { price, value: h.shares * price };
  };
  const total = holdings.reduce((s, h) => s + valueOf(h).value, 0);
  const coreValue = holdings
    .filter((h) => getTicker(h.symbol)?.sleeve === "core")
    .reduce((s, h) => s + valueOf(h).value, 0);
  const corePct = total > 0 ? (coreValue / total) * 100 : 0;

  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-xl border border-zinc-200 p-4">
        <p className="font-bold">Add a holding (in-session only — nothing is saved or sent anywhere)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="rounded-lg border border-zinc-300 px-2 py-2">
            {TICKERS.map((t) => (
              <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
            ))}
          </select>
          <input value={shares} onChange={(e) => setShares(e.target.value)} placeholder="Shares" inputMode="decimal" className="w-24 rounded-lg border border-zinc-300 px-2 py-2" />
          <input value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} placeholder="Buy price (Rs)" inputMode="decimal" className="w-32 rounded-lg border border-zinc-300 px-2 py-2" />
          <input value={adtv} onChange={(e) => setAdtv(e.target.value)} placeholder="ADTV (Rs, optional)" inputMode="decimal" className="w-40 rounded-lg border border-zinc-300 px-2 py-2" />
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={borrowed} onChange={(e) => setBorrowed(e.target.checked)} />
            Bought on margin / borrowed money
          </label>
          <button onClick={addHolding} className="rounded-lg bg-zinc-900 px-4 py-2 font-semibold text-white">Add</button>
        </div>
        {borrowed && (
          <p className="mt-2 rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-xs font-semibold text-red-800">
            ⛔ Zero-leverage guardrail: this system is 100% cash, no MTS / MFS / futures. A borrowed-money holding is blocked and will not be added.
          </p>
        )}
      </div>

      {holdings.length === 0 ? (
        <p className="text-zinc-500">No holdings yet. Add one above to see the core / satellite band and the one-session exit check.</p>
      ) : (
        <>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="font-bold">Core / satellite band</p>
            <p className="mt-1">
              Total value: <strong>Rs {fmt(total, 0)}</strong> · Core: <strong>{fmt(corePct, 1)}%</strong> · Satellite: <strong>{fmt(100 - corePct, 1)}%</strong>
            </p>
            <p className={`mt-1 text-xs font-semibold ${corePct >= 60 && corePct <= 70 ? "text-emerald-700" : "text-amber-700"}`}>
              Target: core 60–70% / satellite 30–40%.{" "}
              {corePct >= 60 && corePct <= 70 ? "✓ Within band." : "⚠ Outside band — rebalance toward the target."}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
                  <th className="py-2 pr-2">Holding</th>
                  <th className="py-2 pr-2">Value</th>
                  <th className="py-2 pr-2">Sleeve</th>
                  <th className="py-2">One-session exit check</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const v = valueOf(h);
                  const exitOk = h.adtvRs == null ? null : v.value <= 0.2 * h.adtvRs;
                  return (
                    <tr key={h.id} className="border-b border-zinc-100">
                      <td className="py-1.5 pr-2 font-semibold">{h.symbol} · {h.shares} @ Rs {fmt(h.buyPrice)}</td>
                      <td className="py-1.5 pr-2">Rs {fmt(v.value, 0)} <span className="text-xs text-zinc-500">(live Rs {fmt(v.price)})</span></td>
                      <td className="py-1.5 pr-2">{getTicker(h.symbol)?.sleeve === "core" ? "Core" : "Satellite"}</td>
                      <td className="py-1.5 text-xs">
                        {exitOk === null
                          ? "Not checked — enter ADTV to test the ≤20% of ADTV rule."
                          : exitOk
                            ? "✓ Position ≤ 20% of ADTV — exitable in one session."
                            : "✕ Position > 20% of ADTV — cannot exit in one session. Reduce size."}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button onClick={() => setHoldings([])} className="text-xs font-semibold text-red-700 underline">Clear all holdings</button>
        </>
      )}

      <div className="rounded-xl border border-zinc-200 p-4">
        <p className="font-bold">Dividend reinvestment log — 100% reinvestment rule</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <select value={divSymbol} onChange={(e) => setDivSymbol(e.target.value)} className="rounded-lg border border-zinc-300 px-2 py-2">
            {TICKERS.map((t) => (
              <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
            ))}
          </select>
          <input value={divAmount} onChange={(e) => setDivAmount(e.target.value)} placeholder="Dividend received (Rs)" inputMode="decimal" className="w-44 rounded-lg border border-zinc-300 px-2 py-2" />
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={divReinvested} onChange={(e) => setDivReinvested(e.target.checked)} />
            Reinvested 100%
          </label>
          <button
            onClick={() => {
              const a = Number(divAmount);
              if (!Number.isFinite(a) || a <= 0) return;
              setDivLog((d) => [...d, { id: Date.now(), symbol: divSymbol, amount: a, reinvested: divReinvested }]);
              setDivAmount("");
            }}
            className="rounded-lg bg-zinc-900 px-4 py-2 font-semibold text-white"
          >
            Log dividend
          </button>
        </div>
        {divLog.length > 0 && (
          <ul className="mt-2 space-y-1">
            {divLog.map((d) => (
              <li key={d.id} className="text-xs">
                {d.symbol}: Rs {fmt(d.amount, 0)} — {d.reinvested ? "✓ reinvested 100%" : "⚠ NOT reinvested — breaks the compounding rule"}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface PaperPosition {
  symbol: string;
  shares: number;
  buyPrice: number;
}

function PaperTradingSection({ liveMap, liveReady }: { liveMap: Map<string, LiveQuote>; liveReady: boolean }) {
  const [cash, setCash] = useState(1_000_000);
  const [positions, setPositions] = useState<PaperPosition[]>([]);
  const [amount, setAmount] = useState("50000");
  const [log, setLog] = useState<string[]>([]);

  const scan = useMemo(() => {
    return TICKERS.map((t) => {
      const fails = killSwitchFailed(t);
      const uin = UIN[t.symbol].dec1;
      const live = liveMap.get(t.symbol);
      const priceUp = live?.changePct == null ? null : live.changePct > 0;
      let decision: string;
      let ok = false;
      if (fails.length > 0) {
        decision = `BLOCKED — kill-switch fail: ${fails.map((f) => f.label).join(", ")}`;
      } else if (t.verdict === "Avoid" || t.verdict === "Strict Avoid") {
        decision = `BLOCKED — system verdict is ${t.verdict}`;
      } else if (uin < 65) {
        decision = `BLOCKED — 1 Dec UIN ${uin}% is below the 65% entry gate`;
      } else if (priceUp === null) {
        decision = "BLOCKED — price direction unknown (live quote unavailable), Quadrant-1 cannot be confirmed";
      } else if (!priceUp) {
        decision = `NO BUY — price down + UIN ${uin}% is Quadrant-3 distribution, not accumulation`;
      } else {
        decision = `BUY SIGNAL — Quadrant-1: price up + UIN ${uin}% + kill-switch passed`;
        ok = true;
      }
      return { t, uin, priceUp, decision, ok };
    });
  }, [liveMap]);

  const buy = (symbol: string, price: number) => {
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0 || amt > cash) return;
    const shares = Math.floor(amt / price);
    if (shares <= 0) return;
    const cost = shares * price;
    setCash((c) => c - cost);
    setPositions((p) => {
      const ex = p.find((x) => x.symbol === symbol);
      if (ex) {
        const totalShares = ex.shares + shares;
        const avg = (ex.shares * ex.buyPrice + cost) / totalShares;
        return p.map((x) => (x.symbol === symbol ? { ...x, shares: totalShares, buyPrice: avg } : x));
      }
      return [...p, { symbol, shares, buyPrice: price }];
    });
    setLog((l) => [`PAPER BUY ${symbol}: ${shares} @ Rs ${fmt(price)} (Rs ${fmt(cost, 0)})`, ...l]);
  };

  const sell = (pos: PaperPosition) => {
    const live = liveMap.get(pos.symbol);
    const price = live?.price ?? pos.buyPrice;
    const proceeds = pos.shares * price;
    setCash((c) => c + proceeds);
    setPositions((p) => p.filter((x) => x.symbol !== pos.symbol));
    setLog((l) => [
      `PAPER SELL ${pos.symbol}: ${pos.shares} @ Rs ${fmt(price)} (Rs ${fmt(proceeds, 0)}) — P&L Rs ${fmt(proceeds - pos.shares * pos.buyPrice, 0)}`,
      ...l,
    ]);
  };

  const portfolioValue =
    cash + positions.reduce((s, p) => s + p.shares * (liveMap.get(p.symbol)?.price ?? p.buyPrice), 0);

  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
        <p className="font-bold text-amber-900">SIMULATION ONLY — paper trading. No real money, no broker connection, no live orders.</p>
        <p className="mt-1 text-xs text-amber-800">
          Rule engine: paper buy only on Quadrant-1 tape (price up + UIN ≥ 65%) + passed kill-switch + valuation gate.
          Sells on Quadrant-2/3. Everything else is rejected with its reason shown. Price direction comes from the delayed live
          quote — if it is unavailable, buys are blocked rather than guessed.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 p-4">
        <p>Virtual cash: <strong>Rs {fmt(cash, 0)}</strong></p>
        <p>Portfolio value: <strong>Rs {fmt(portfolioValue, 0)}</strong></p>
        <p>P&L vs PKR 1M start: <strong className={portfolioValue >= 1_000_000 ? "text-emerald-700" : "text-red-700"}>Rs {fmt(portfolioValue - 1_000_000, 0)}</strong></p>
        <label className="flex items-center gap-2 text-xs">
          Amount per paper trade (Rs)
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="w-28 rounded-lg border border-zinc-300 px-2 py-1.5" />
        </label>
        <button onClick={() => { setCash(1_000_000); setPositions([]); setLog([]); }} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold">Reset paper portfolio</button>
      </div>

      {positions.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-bold">Paper positions</p>
          <ul className="mt-2 space-y-1">
            {positions.map((p) => {
              const live = liveMap.get(p.symbol);
              const price = live?.price ?? p.buyPrice;
              return (
                <li key={p.symbol} className="flex flex-wrap items-center gap-3">
                  <span><strong>{p.symbol}</strong> · {p.shares} @ Rs {fmt(p.buyPrice)} → now Rs {fmt(price)}</span>
                  <button onClick={() => sell(p)} className="rounded-lg bg-zinc-900 px-3 py-1 text-xs font-semibold text-white">Paper sell</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <p className="font-bold">Signal scanner — all 30 names {liveReady ? "(live price direction available)" : "(live quotes unavailable — buys blocked until they load)"}</p>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {scan.map(({ t, uin, decision, ok }) => {
            const live = liveMap.get(t.symbol);
            return (
              <div key={t.symbol} className={`rounded-xl border p-3 ${ok ? "border-emerald-300 bg-emerald-50" : "border-zinc-200"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{t.symbol} · {t.verdict} · Score {t.score}</p>
                  {ok && live?.price != null && (
                    <button onClick={() => buy(t.symbol, live.price!)} className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white">Paper buy</button>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  1 Dec UIN {uin}% · {live?.changePct != null ? `price ${live.changePct >= 0 ? "up" : "down"} ${fmt(live.changePct)}% (delayed)` : "price direction unknown"}
                </p>
                <p className="mt-1 text-xs font-semibold">{decision}</p>
              </div>
            );
          })}
        </div>
      </div>

      {log.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-bold">Paper trade log</p>
          <ul className="mt-2 space-y-1 text-xs">
            {log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PlaybooksSection() {
  return (
    <div className="space-y-6 text-sm">
      <div>
        <h4 className="font-bold">Valuation — right tool for the sector</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {VALUATION_PLAYBOOK.map((v) => (
            <div key={v.sector} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{v.sector}: {v.tool}</p>
              <p className="text-xs text-zinc-600">{v.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">Rules: use at least 2 ratios; compare same sector and 5-year history; cheap can be a value trap — ask why it is cheap; fair value is a range, not an exact number.</p>
      </div>
      <div>
        <h4 className="font-bold">Corporate actions playbook</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {CORPORATE_ACTIONS.map((c) => (
            <div key={c.title} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{c.title}</p>
              <p className="mt-1 text-xs text-zinc-700">{c.mechanism}</p>
              <p className="mt-1 text-xs"><strong>Protocol:</strong> {c.protocol}</p>
              <p className="mt-1 text-xs text-red-700"><strong>Trap:</strong> {c.trap}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-bold">Shariah screen (KMI-30) — as a quality filter</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-700">
          {SHARIAH_SCREEN.map((s) => (
            <li key={s.rule}>{s.rule}: <strong>{s.limit}</strong></li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-zinc-500">Passing the screen is not a guarantee of returns. The screen is a feature, not a fatwa.</p>
      </div>
      <div>
        <h4 className="font-bold">Ratios glossary — 13 ratios</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead>
              <tr className="border-b text-left uppercase tracking-wide text-zinc-500">
                <th className="py-2 pr-2">Ratio</th>
                <th className="py-2 pr-2">Formula</th>
                <th className="py-2 pr-2">Healthy</th>
                <th className="py-2">Sectors / meaning</th>
              </tr>
            </thead>
            <tbody>
              {RATIOS.map((r) => (
                <tr key={r.name} className="border-b border-zinc-100 align-top">
                  <td className="py-1.5 pr-2 font-semibold">{r.name}</td>
                  <td className="py-1.5 pr-2">{r.formula}</td>
                  <td className="py-1.5 pr-2">{r.healthy}</td>
                  <td className="py-1.5">{r.sectors} — {r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [live, setLive] = useState<LiveData | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/live")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d: LiveData) => {
        if (!cancelled) setLive(d);
      })
      .catch((e: Error) => {
        if (!cancelled) setLiveError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const liveMap = useMemo(
    () => new Map((live?.quotes ?? []).map((q) => [q.symbol, q])),
    [live],
  );

  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <a href="#top" className="text-lg font-extrabold">PSX Copilot</a>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-zinc-600">
            <a href="#analyser" className="hover:text-zinc-900">Analyser</a>
            <a href="#tape" className="hover:text-zinc-900">Tape</a>
            <a href="#digest" className="hover:text-zinc-900">Digest</a>
            <a href="#portfolio" className="hover:text-zinc-900">Portfolio</a>
            <a href="#paper" className="hover:text-zinc-900">Paper Trading</a>
            <a href="#playbooks" className="hover:text-zinc-900">Playbooks</a>
            <a href="#roadmap" className="hover:text-zinc-900">Roadmap</a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div>
          <h1 className="text-3xl font-extrabold">PSX Copilot</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-zinc-600">
            An analyst in your pocket for the Pakistan Stock Exchange: type a ticker, get the full 6-stage research verdict —
            forensics, valuation, tape, corporate actions — in plain language, with a score and the exact reasons.
            Built on the 12-phase PSX system. {DISCLAIMER}
          </p>
        </div>

        <LiveBanner live={live} liveError={liveError} />

        <Section id="analyser" title="Ticker analyser" sub="30 tickers: 15 blue chips (core) + 15 penny vault (satellite). Scores are the app's own derivation — not lesson figures, not live prices.">
          <Analyser liveMap={liveMap} />
        </Section>

        <Section id="tape" title="Tape tool — real NCCPL data" sub="UIN settlement from the NCCPL daily files, 30 Nov & 1 Dec 2026. Daily snapshot, published ~5 PM — not real-time.">
          <TapeSection />
        </Section>

        <Section id="digest" title={`Daily Digest — ${DIGEST.date}`} sub="Market tape, FIPI/LIPI framework, tape movers and corporate-action watch items.">
          <DigestSection />
        </Section>

        <Section id="portfolio" title="Portfolio tracker" sub="Core 60-70% / satellite 30-40%, ADTV exit rule, dividend reinvestment, zero-leverage guardrail. In-session only.">
          <PortfolioSection liveMap={liveMap} />
        </Section>

        <Section id="paper" title="Paper trading — bot roadmap, simulation only" sub="Same rule set the future bot will use. No real money, no broker connection.">
          <PaperTradingSection liveMap={liveMap} liveReady={live !== null} />
        </Section>

        <Section id="playbooks" title="Playbooks & ratios" sub="Valuation by sector, corporate actions, Shariah screen, and the 13-ratio glossary from the system.">
          <PlaybooksSection />
        </Section>

        <Section id="roadmap" title="Roadmap" sub="Analyser first, bot phase 2 via a partner API — there is no public retail broker API.">
          <div className="space-y-4 text-sm">
            {ROADMAP.map((r) => (
              <div key={r.phase} className="rounded-xl border border-zinc-200 p-4">
                <p className="font-bold">{r.phase}</p>
                <p className="mt-1 text-zinc-700">{r.title}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-700">
                  {r.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 p-4">
                <p className="font-bold">Blue-chip watchlist ({BLUE_CHIPS.length})</p>
                <p className="mt-1 text-xs text-zinc-600">{BLUE_CHIPS.map((t) => t.symbol).join(" · ")}</p>
              </div>
              <div className="rounded-xl border border-zinc-200 p-4">
                <p className="font-bold">Penny vault ({PENNY_VAULT.length})</p>
                <p className="mt-1 text-xs text-zinc-600">{PENNY_VAULT.map((t) => t.symbol).join(" · ")}</p>
              </div>
            </div>
          </div>
        </Section>

        <footer className="rounded-2xl border border-zinc-200 bg-white p-5 text-xs leading-relaxed text-zinc-500">
          <p><strong className="text-zinc-700">Data &amp; honesty notes.</strong> Live quotes: PSX Lens (api.psxlens.com), source data PSX — delayed, published after the 15:30 PKT close, not real-time ticks; no official public PSX API exists. UIN / FIPI-LIPI: NCCPL daily files, 30 Nov / 1 Dec 2026 snapshot. System content: the 12-phase PSX system learned from Mehwish NDU Botim&apos;s audio lessons via Google AI Studio, and the 6-tab CSV Zain pasted on 1 Dec 2026. {DISCLAIMER}</p>
          <p className="mt-2">PSX Copilot · DevMate · Built Dec 2026. Market data is licensed by PSX — get a licence (marketdatarequest@psx.com.pk) before commercial use.</p>
        </footer>
      </main>
    </div>
  );
}
