"use client";

import { RequireAuth } from "./SiteShell";
import { Section } from "./shared";

import { AlertTriangle } from "lucide-react";
import { TICKERS } from "@/data/tickers";
import {
  FIPI_CUMULATIVE,
  FIPI_CUMULATIVE_27NOV,
  FIPI_DAILY,
  FIPI_DEBT_WARNING,
  MARKET_TOTALS,
  NDM_FLAGS,
  TAPE_NOTES,
  UIN,
  UIN_KSEALERT_2DEC,
  UIN_KSEALERT_3DEC,
  UIN_KSEALERT_4DEC,
  UIN_KSEALERT_7DEC,
  UIN_KSEALERT_11DEC,
  uinLatest,
} from "@/data/tape";
import { VerdictPill } from "./shared";

export function TapeSection() {
  return (
    <div>
      <div className="rounded-2xl border border-red-300 bg-red-50 p-4">
        <p className="flex items-center gap-2 font-medium text-red-900">
          <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
          High UIN % alone is not a buy
        </p>
        <p className="mt-1 text-sm text-red-800">
          On 1 Dec 2026, WAVES settled 98%, PACE 91%, WAVESAPP 92%, UNITY 77%, FNEL 81% — all Avoid / Strict Avoid.
          On 27 Nov, UNITY settled 89.76% — still Strict Avoid. The quadrant needs price direction, which the NCCPL files
          do not carry. High settlement + price up = accumulation; high settlement + price down = distribution. The UIN
          file is half the quadrant. Judge the 3–4 day moving average (MA4), not one day.
        </p>
      </div>

      <h4 className="mt-5 font-medium">Market totals — 20 trading days, 13 Nov–10 Dec 2026</h4>
      <p className="text-xs text-zinc-500">
        Sums of all ~491 symbol rows in each NCCPL UIN file (via BMA Research). 30 Nov totals corrected vs the earlier
        2-day file: 660.9M shares / PKR 43.06B / 59.8% settled by volume — the old 635.1M / 62.2% excluded FLYNG and IMS.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Date</th>
              <th className="py-2 pr-2">Traded</th>
              <th className="py-2 pr-2">Settled (vol)</th>
              <th className="py-2 pr-2">Settled (val)</th>
              <th className="py-2">NDM deals</th>
            </tr>
          </thead>
          <tbody>
            {MARKET_TOTALS.map((d) => (
              <tr key={d.date} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{d.date}</td>
                <td className="py-1.5 pr-2">{d.tradeVolumeShares} · {d.tradeValue}</td>
                <td className="py-1.5 pr-2 font-semibold">{d.settledVolumePct}%</td>
                <td className="py-1.5 pr-2">{d.settledValuePct}%</td>
                <td className="py-1.5">
                  {d.ndmDeals == null ? "— (no file)" : `${d.ndmDeals} deals · ${d.ndmVolume} · ${d.ndmValue}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">Per-stock UIN % — 10 Dec and the 3–4 day moving average</h4>
      <p className="text-xs text-zinc-500">
        UIN % (volume) from the NCCPL daily files, 13 Nov–10 Dec 2026. MA4 = mean over 7 Dec, 8 Dec, 9 Dec, 10 Dec;
        MA3 = mean over 8 Dec, 9 Dec, 10 Dec. Highest MA4: WAVES 94.8, ILP 90.5, ATLH 86.5. Lowest MA4: AIRLINK 46.0.
        Gate watch: OGDC 64.8 has fallen back below the 65% gate; LUCK 67.0 passes for the first time since 3 Dec; SAZEW 65.3 is a marginal pass; SYS 61.3 stays below.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">10 Dec UIN</th>
              <th className="py-2 pr-2">MA4</th>
              <th className="py-2 pr-2">MA3</th>
              <th className="py-2 pr-2">Window mean</th>
              <th className="py-2 pr-2">Chg vs 13 Nov</th>
              <th className="py-2">System verdict</th>
            </tr>
          </thead>
          <tbody>
            {TICKERS.map((t) => {
              const u = UIN[t.symbol];
              return (
                <tr key={t.symbol} className="border-b border-stone-100">
                  <td className="py-1.5 pr-2 font-semibold">{t.symbol}</td>
                  <td className="py-1.5 pr-2">{uinLatest(t.symbol)}%</td>
                  <td className="py-1.5 pr-2">
                    <span className="mr-2 inline-block h-1.5 w-16 overflow-hidden rounded-sm bg-stone-200 align-middle">
                      <span
                        className={`block h-full rounded-sm ${u.ma4 >= 65 ? "bg-emerald-600" : "bg-amber-500"}`}
                        style={{ width: `${u.ma4}%` }}
                      />
                    </span>
                    {u.ma4}%
                  </td>
                  <td className="py-1.5 pr-2">{u.ma3}%</td>
                  <td className="py-1.5 pr-2">{u.windowMean}%</td>
                  <td className={`py-1.5 pr-2 font-semibold ${u.chg >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                    {u.chg >= 0 ? "+" : ""}{u.chg}pp
                  </td>
                  <td className="py-1.5">
                    <VerdictPill verdict={t.verdict} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">KseAlert — 2 Dec 2026 UIN % (top-30-by-value only)</h4>
      <p className="text-xs text-zinc-500">
        KseAlert covers these 9 tickers on 2 Dec 2026 and publishes no market total for that day. EFERT is not one of
        the app&apos;s 30 tickers; it is shown because KseAlert covers it.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">KseAlert 2 Dec UIN %</th>
              <th className="py-2">NCCPL 2 Dec UIN % (volume)</th>
            </tr>
          </thead>
          <tbody>
            {UIN_KSEALERT_2DEC.map((k) => (
              <tr key={k.symbol} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{k.symbol}</td>
                <td className="py-1.5 pr-2">{k.uinPct}%</td>
                <td className="py-1.5">{UIN[k.symbol] ? `${UIN[k.symbol].series[13]}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">KseAlert — 3 Dec 2026 UIN % (top-30-by-value only)</h4>
      <p className="text-xs text-zinc-500">
        The 3 Dec NCCPL file has now landed, and KseAlert matched it within 0.5pp on all 10 shared tickers. Notable
        moves vs 2 Dec: HUBC 74.16 → 89.26, MEBL 63.95 → 79.40, MARI 63.40 → 43.78. EFERT is not one of the app&apos;s
        30 tickers; it is shown because KseAlert covers it.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">KseAlert 3 Dec UIN %</th>
              <th className="py-2">NCCPL 3 Dec UIN % (volume)</th>
            </tr>
          </thead>
          <tbody>
            {UIN_KSEALERT_3DEC.map((k) => (
              <tr key={k.symbol} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{k.symbol}</td>
                <td className="py-1.5 pr-2">{k.uinPct}%</td>
                <td className="py-1.5">{UIN[k.symbol] ? `${UIN[k.symbol].series[14]}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">KseAlert — 4 Dec 2026 UIN % (top-30-by-value only)</h4>
      <p className="text-xs text-zinc-500">
        The 4 Dec NCCPL file has now landed, and KseAlert matched it within 0.5pp on all 11 shared tickers.
        Notable moves vs 3 Dec: MARI 43.78 → 75.22, SYS 52.93 → 69.28, HUBC 89.26 → 71.45, PSO 64.22 → 54.87.
        EFERT is not one of the app&apos;s 30 tickers; it is shown because KseAlert covers it.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">KseAlert 4 Dec UIN %</th>
              <th className="py-2">NCCPL 4 Dec UIN % (volume)</th>
            </tr>
          </thead>
          <tbody>
            {UIN_KSEALERT_4DEC.map((k) => (
              <tr key={k.symbol} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{k.symbol}</td>
                <td className="py-1.5 pr-2">{k.uinPct}%</td>
                <td className="py-1.5">{UIN[k.symbol] ? `${UIN[k.symbol].series[15]}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">KseAlert — 7 Dec 2026 UIN % (top-30-by-value only)</h4>
      <p className="text-xs text-zinc-500">
        The 7 Dec NCCPL file has now landed, and KseAlert matched it within 0.5pp on all 10 shared tickers.
        Notable moves vs 4 Dec: SYS 69.28 → 77.68, MARI 75.22 → 66.46, HUBC 71.45 → 63.39, PSO 54.87 → 59.98.
        KEL is Strict Avoid — high delivery, not a buy.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">KseAlert 7 Dec UIN %</th>
              <th className="py-2">NCCPL 7 Dec UIN % (volume)</th>
            </tr>
          </thead>
          <tbody>
            {UIN_KSEALERT_7DEC.map((k) => (
              <tr key={k.symbol} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{k.symbol}</td>
                <td className="py-1.5 pr-2">{k.uinPct}%</td>
                <td className="py-1.5">{UIN[k.symbol] ? `${UIN[k.symbol].series[16]}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      <h4 className="mt-5 font-medium">KseAlert — 11 Dec 2026 UIN % (top-30-by-value only, provisional)</h4>
      <p className="text-xs text-zinc-500">
        No 11 Dec NCCPL file in the Drive folder yet — KseAlert matched NCCPL within 0.5pp on 2, 3, 8, 9 and 10 Dec,
        so this is the next-day read until the file lands. Provisional MA4 (8–10 Dec NCCPL + 11 Dec KseAlert):
        OGDC 66.8 back above the 65% gate, LUCK 63.8 back below it. EFERT is not one of the app&apos;s 30 tickers.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">KseAlert 11 Dec UIN %</th>
              <th className="py-2">NCCPL 10 Dec UIN % (volume)</th>
            </tr>
          </thead>
          <tbody>
            {UIN_KSEALERT_11DEC.map((k) => (
              <tr key={k.symbol} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{k.symbol}</td>
                <td className="py-1.5 pr-2">{k.uinPct}%</td>
                <td className="py-1.5">{UIN[k.symbol] ? `${UIN[k.symbol].series[19]}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-medium">FIPI / LIPI — foreign flows, 13 Nov–11 Dec 2026</h4>
      <p className="text-xs text-zinc-500">
        Daily FIPI net (USD mn) from the BMA Capital daily investor-flow tables (NCCPL data) to 2 Dec; 3 Dec from
        KseAlert (+$1,567,977 — FinHisaab +$1.54M); 4 Dec from KseAlert (+$2,310,414 — FinHisaab +$2.27M);
        7 Dec from KseAlert (−$1,585,615 — FinHisaab −$1.56M);
        8 Dec from KseAlert (−$964,961 — FinHisaab −$0.96M); 9 Dec from KseAlert (+$129,547 — FinHisaab +$0.13M); 10 Dec from KseAlert (+$2,312,012 — FinHisaab +$2.28M); 11 Dec from KseAlert (+$70,214 — FinHisaab +$0.07M).
        Positive = net foreign buying that day. Cumulative figures:{" "}
        {FIPI_CUMULATIVE.source}.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-zinc-500">
              <th className="py-2 pr-2">Date</th>
              <th className="py-2">FIPI net (USD mn)</th>
            </tr>
          </thead>
          <tbody>
            {FIPI_DAILY.map((f) => (
              <tr key={f.date} className="border-b border-stone-100">
                <td className="py-1.5 pr-2 font-semibold">{f.date}</td>
                <td className={`py-1.5 font-semibold ${f.netUsdMn >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                  {f.netUsdMn >= 0 ? "+" : ""}{f.netUsdMn.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 rounded-xl border border-zinc-200 p-3 text-sm">
        <p className="font-semibold">Cumulative FIPI — {FIPI_CUMULATIVE.source}</p>
        <p className="mt-1">
          11 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day11Dec}</span> · 10 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day10Dec}</span> · 9 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day9Dec}</span> · 8 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day8Dec}</span> · 7 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day7Dec}</span> · 4 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day4Dec}</span> · 3 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day3Dec}</span> · 2 Dec: <span className="font-medium">{FIPI_CUMULATIVE.day2Dec}</span> · 1 Dec: <span className="font-medium">{FIPI_CUMULATIVE.dec1}</span> · 30 Nov:{" "}
          <span className="font-medium">{FIPI_CUMULATIVE.nov30}</span>
        </p>
        <p className="mt-1">
          WTD (7–11 Dec): <span className="font-medium">{FIPI_CUMULATIVE.wtd7Dec}</span> · MTD (1–11 Dec):{" "}
          <span className="font-medium">{FIPI_CUMULATIVE.mtd1To8Dec}</span> · FYTD (1 Jul–11 Dec):{" "}
          <span className="font-medium">{FIPI_CUMULATIVE.fytd1JulTo8Dec}</span>
        </p>
        <p className="mt-1 text-xs text-zinc-600">{FIPI_CUMULATIVE_27NOV.note} Source: {FIPI_CUMULATIVE_27NOV.source} — FIPI CYTD {FIPI_CUMULATIVE_27NOV.cytd}, MTD {FIPI_CUMULATIVE_27NOV.mtdNov}.</p>
      </div>
      <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{FIPI_DEBT_WARNING}</p>

      <h4 className="mt-5 font-medium">NDM off-market flags</h4>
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

      <h4 className="mt-5 font-medium">What the tape teaches</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700">
        {TAPE_NOTES.map((n) => (
          <li key={n.slice(0, 40)}>{n}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        The system wants a 3–4 day UIN moving average and 10–30 day cumulative FIPI/LIPI flows. The MA4 is now live in
        this build (as of 10 Dec 2026); a daily ingest of the NCCPL files would keep it current — that job is not in this
        build yet. All figures are labelled with their source and date; nothing here is real-time.
      </p>
    </div>
  );
}

/** /tape — the NCCPL tape tool, gated behind log-in. */
export function TapeRoute() {
  return (
    <RequireAuth target="/tape">
      <Section
        id="tape"
        kicker="Step 2 · Tape"
        title="Tape tool — real NCCPL data"
        sub="UIN settlement from the NCCPL daily files, 13 Nov–10 Dec 2026 (20 trading days), with the 3–4 day moving average and FIPI/LIPI flows; FIPI/LIPI extended to 10 Dec 2026. Daily snapshot, published ~5 PM — not real-time."
      >
        <TapeSection />
      </Section>
    </RequireAuth>
  );
}
