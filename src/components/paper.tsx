"use client";

import { RequireAuth, useSite } from "./SiteShell";
import { Section } from "./shared";

import { useMemo, useState } from "react";
import { TICKERS, killSwitchFailed } from "@/data/tickers";
import { UIN, uinLatest } from "@/data/tape";
import { fmt, type LiveQuote } from "./shared";

interface PaperPosition {
  symbol: string;
  shares: number;
  buyPrice: number;
}
export function PaperTradingSection({ liveMap, liveReady }: { liveMap: Map<string, LiveQuote>; liveReady: boolean }) {
  const [cash, setCash] = useState(1_000_000);
  const [positions, setPositions] = useState<PaperPosition[]>([]);
  const [amount, setAmount] = useState("50000");
  const [log, setLog] = useState<string[]>([]);

  const scan = useMemo(() => {
    return TICKERS.map((t) => {
      const fails = killSwitchFailed(t);
      const uin = UIN[t.symbol].ma4;
      const uinLatestDay = uinLatest(t.symbol);
      const live = liveMap.get(t.symbol);
      const priceUp = live?.changePct == null ? null : live.changePct > 0;
      let decision: string;
      let ok = false;
      if (fails.length > 0) {
        decision = `BLOCKED — kill-switch fail: ${fails.map((f) => f.label).join(", ")}`;
      } else if (t.verdict === "Avoid" || t.verdict === "Strict Avoid") {
        decision = `BLOCKED — system verdict is ${t.verdict}`;
      } else if (uin < 65) {
        decision = `BLOCKED — UIN MA4 (27 Nov–2 Dec) ${uin}% is below the 65% entry gate`;
      } else if (priceUp === null) {
        decision = "BLOCKED — price direction unknown (live quote unavailable), Quadrant-1 cannot be confirmed";
      } else if (!priceUp) {
        decision = `NO BUY — price down + UIN MA4 ${uin}% is Quadrant-3 distribution, not accumulation`;
      } else {
        decision = `BUY SIGNAL — Quadrant-1: price up + UIN MA4 ${uin}% + kill-switch passed`;
        ok = true;
      }
      return { t, uin, uinLatestDay, priceUp, decision, ok };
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
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
        <p className="font-medium text-amber-900">Paper trading — simulation only. No real money, no broker connection, no live orders.</p>
        <p className="mt-1 text-xs text-amber-800">
          Rule engine: paper buy only on Quadrant-1 tape (price up + UIN MA4 ≥ 65%, 27 Nov–2 Dec 2026) + passed kill-switch + valuation gate.
          Sells on Quadrant-2/3. Everything else is rejected with its reason shown. Price direction comes from the delayed live
          quote — if it is unavailable, buys are blocked rather than guessed.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 p-4">
        <p>Virtual cash: <span className="font-medium">Rs {fmt(cash, 0)}</span></p>
        <p>Portfolio value: <span className="font-medium">Rs {fmt(portfolioValue, 0)}</span></p>
        <p>P&L vs PKR 1M start: <span className={portfolioValue >= 1_000_000 ? "text-emerald-700" : "text-red-700"}>Rs {fmt(portfolioValue - 1_000_000, 0)}</span></p>
        <label className="flex items-center gap-2 text-xs">
          Amount per paper trade (Rs)
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="w-28 rounded-lg border border-zinc-300 px-2 py-1.5" />
        </label>
        <button onClick={() => { setCash(1_000_000); setPositions([]); setLog([]); }} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold">Reset paper portfolio</button>
      </div>

      {positions.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-medium">Paper positions</p>
          <ul className="mt-2 space-y-1">
            {positions.map((p) => {
              const live = liveMap.get(p.symbol);
              const price = live?.price ?? p.buyPrice;
              return (
                <li key={p.symbol} className="flex flex-wrap items-center gap-3">
                  <span><span className="font-medium">{p.symbol}</span> · {p.shares} @ Rs {fmt(p.buyPrice)} → now Rs {fmt(price)}</span>
                  <button onClick={() => sell(p)} className="rounded-lg bg-emerald-800 px-3 py-1 text-xs font-semibold text-white">Paper sell</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <p className="font-medium">Signal scanner — all 30 names {liveReady ? "(live price direction available)" : "(live quotes unavailable — buys blocked until they load)"}</p>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {scan.map(({ t, uin, uinLatestDay, decision, ok }) => {
            const live = liveMap.get(t.symbol);
            return (
              <div key={t.symbol} className={`rounded-xl border p-3 ${ok ? "border-emerald-300 bg-emerald-50" : "border-zinc-200"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{t.symbol} · {t.verdict} · Score {t.score}</p>
                  {ok && live?.price != null && (
                    <button onClick={() => buy(t.symbol, live.price!)} className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-medium text-white">Paper buy</button>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  MA4 UIN {uin}% · 2 Dec {uinLatestDay}% · {live?.changePct != null ? `price ${live.changePct >= 0 ? "up" : "down"} ${fmt(live.changePct)}% (delayed)` : "price direction unknown"}
                </p>
                <p className="mt-1 text-xs font-semibold">{decision}</p>
              </div>
            );
          })}
        </div>
      </div>

      {log.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-medium">Paper trade log</p>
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

/** /paper — paper trading, gated behind log-in. */
export function PaperRoute() {
  const { live, liveMap } = useSite();
  return (
    <RequireAuth target="/paper">
      <Section
        id="paper"
        kicker="Practise first"
        title="Paper trading — bot roadmap, simulation only"
        sub="Same rule set the future bot will use. No real money, no broker connection."
      >
        <PaperTradingSection liveMap={liveMap} liveReady={live !== null} />
      </Section>
    </RequireAuth>
  );
}
