"use client";

import { RequireAuth, useSite } from "./SiteShell";
import { Section } from "./shared";

import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { TICKERS, getTicker } from "@/data/tickers";
import { fmt, type LiveQuote } from "./shared";

interface Holding {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;
  adtvRs: number | null;
  borrowed: boolean;
}
export function PortfolioSection({
  liveMap,
  supabaseUserId,
}: {
  liveMap: Map<string, LiveQuote>;
  supabaseUserId: string | null;
}) {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  // Signed in with email: load the user's saved holdings from Supabase
  // (their own rows only, enforced by RLS). Otherwise holdings stay
  // in-session only, as before.
  useEffect(() => {
    if (!supabaseUserId) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    supabase
      .from("user_holdings")
      .select("id, ticker, quantity, buy_price")
      .eq("user_id", supabaseUserId)
      .then(({ data }) => {
        if (cancelled || !data) return;
        setHoldings(
          (data as { id: string; ticker: string; quantity: number; buy_price: number }[]).map((r) => ({
            id: r.id,
            symbol: r.ticker,
            shares: Number(r.quantity),
            buyPrice: Number(r.buy_price),
            adtvRs: null,
            borrowed: false,
          })),
        );
        setSaveNote("Loaded your saved holdings from your account.");
      });
    return () => {
      cancelled = true;
    };
  }, [supabaseUserId]);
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
      { id: `local-${Date.now()}`, symbol, shares: n, buyPrice: p, adtvRs: adtv ? Number(adtv) : null, borrowed: false },
    ]);
    if (supabaseUserId) {
      // Save to the user's account (upsert by user + ticker). Totals are
      // recomputed from the local list so the DB stays in sync.
      const existing = holdings.filter((h) => h.symbol === symbol);
      const totalShares = existing.reduce((sum, h) => sum + h.shares, 0) + n;
      const totalCost = existing.reduce((sum, h) => sum + h.shares * h.buyPrice, 0) + n * p;
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase
          .from("user_holdings")
          .upsert(
            { user_id: supabaseUserId, ticker: symbol, quantity: totalShares, buy_price: totalCost / totalShares },
            { onConflict: "user_id,ticker" },
          )
          .then(({ error }) => {
            setSaveNote(
              error
                ? "Could not save to your account — holding kept in this session only."
                : "Saved to your account.",
            );
          });
      }
    } else {
      setSaveNote("Saved in this session only — log in with your email to keep holdings in your account.");
    }
  };

  const clearHoldings = async () => {
    setHoldings([]);
    if (supabaseUserId) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("user_holdings").delete().eq("user_id", supabaseUserId);
      }
    }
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
        <p className="font-medium">
          Add a holding {supabaseUserId ? "(saved to your account)" : "(in-session only — log in with your email to save it)"}
        </p>
        {saveNote && <p className="mt-1 text-xs font-semibold text-emerald-800">{saveNote}</p>}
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
          <button onClick={addHolding} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Add</button>
        </div>
        {borrowed && (
          <p className="mt-2 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
            <span>Zero-leverage guardrail: this system is 100% cash, no MTS / MFS / futures. A borrowed-money holding is blocked and will not be added.</span>
          </p>
        )}
      </div>

      {holdings.length === 0 ? (
        <p className="text-zinc-500">No holdings yet. Add one above to see the core / satellite band and the one-session exit check.</p>
      ) : (
        <>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="font-medium">Core / satellite band</p>
            <p className="mt-1">
              Total value: <span className="font-medium">Rs {fmt(total, 0)}</span> · Core: <span className="font-medium">{fmt(corePct, 1)}%</span> · Satellite: <span className="font-medium">{fmt(100 - corePct, 1)}%</span>
            </p>
            <p className={`mt-1 text-xs font-semibold ${corePct >= 60 && corePct <= 70 ? "text-emerald-700" : "text-amber-700"}`}>
              Target: core 60–70% / satellite 30–40%.{" "}
              {corePct >= 60 && corePct <= 70 ? "Within band." : "Outside band — rebalance toward the target."}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-zinc-500">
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
                            ? "Position ≤ 20% of ADTV — exitable in one session."
                            : "Position > 20% of ADTV — cannot exit in one session. Reduce size."}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button onClick={() => void clearHoldings()} className="text-xs font-semibold text-red-700 underline">Clear all holdings</button>
        </>
      )}

      <div className="rounded-xl border border-zinc-200 p-4">
        <p className="font-medium">Dividend reinvestment log — 100% reinvestment rule</p>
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
            className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white"
          >
            Log dividend
          </button>
        </div>
        {divLog.length > 0 && (
          <ul className="mt-2 space-y-1">
            {divLog.map((d) => (
              <li key={d.id} className="text-xs">
                {d.symbol}: Rs {fmt(d.amount, 0)} — {d.reinvested ? "reinvested 100%" : "Not reinvested — breaks the compounding rule"}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** /portfolio — the portfolio tracker, gated behind log-in. */
export function PortfolioRoute() {
  const { liveMap, sbUser } = useSite();
  return (
    <RequireAuth target="/portfolio">
      <Section
        id="portfolio"
        kicker="Your money"
        title="Portfolio tracker"
        sub="Core 60-70% / satellite 30-40%, ADTV exit rule, dividend reinvestment, zero-leverage guardrail. Saved to your account when you are logged in with email."
      >
        <PortfolioSection liveMap={liveMap} supabaseUserId={sbUser?.id ?? null} />
      </Section>
    </RequireAuth>
  );
}
