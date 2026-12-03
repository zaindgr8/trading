"use client";

import { useMemo } from "react";
import type { DpsHistoricalBar } from "@/lib/dps";
import { fmt } from "./shared";

/** Honest freshness label used on every DPS page. DPS has no auto-refresh;
 *  it is a fresh snapshot per load — our 5-min server cache is the
 *  equivalent, and the label says so. */
export const DPS_LABEL =
  "PSX Data Portal (dps.psx.com.pk) — near-real-time during the session, 5-min cache; not tick-level real-time";

export function SourceNote({ fetchedAt, source, note }: { fetchedAt: string | null; source: string; note?: string }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs leading-relaxed text-stone-500">
      <p>
        <span className="font-medium text-stone-700">Source: {DPS_LABEL}.</span>{" "}
        {fetchedAt ? (
          <>Snapshot as of {new Date(fetchedAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT (5-min server cache — DPS itself serves a fresh snapshot per load, with no auto-refresh).</>
        ) : (
          <>Snapshot time unavailable.</>
        )}
      </p>
      <p className="mt-1">
        {note ?? "DPS has no official public API. PSX sells market data commercially (marketdatarequest@psx.com.pk); this data is shown as sourced from the PSX Data Portal and is not presented as licensed or official."}
      </p>
      {source !== "dps" && (
        <p className="mt-1 font-medium text-stone-700">Data source for this view: {source}.</p>
      )}
    </div>
  );
}

/** Quiet green-up / red-down text in the existing palette only. */
export function ChangeText({ change, changePct, className = "" }: { change: number | null; changePct: number | null; className?: string }) {
  if (change === null && changePct === null) return <span className={className}>—</span>;
  const up = (change ?? 0) >= 0;
  return (
    <span className={`${up ? "text-emerald-700" : "text-red-700"} tabular-nums ${className}`}>
      {change !== null ? `${change >= 0 ? "+" : ""}${fmt(change)}` : "—"}
      {changePct !== null ? ` (${changePct >= 0 ? "+" : ""}${fmt(changePct)}%)` : ""}
    </span>
  );
}

export function Num({ v, digits = 2 }: { v: number | null | undefined; digits?: number }) {
  return <span className="tabular-nums">{fmt(v, digits)}</span>;
}

/** Code-built SVG line/area chart in the existing palette — no chart library. */
export function PriceChart({ bars, height = 180 }: { bars: DpsHistoricalBar[]; height?: number }) {
  const points = useMemo(() => {
    const pts = bars.filter((b) => b.close !== null) as { date: string; close: number }[];
    return pts;
  }, [bars]);
  if (points.length < 2) {
    return <p className="py-8 text-center text-sm text-stone-500">Not enough history to draw a chart for this ticker.</p>;
  }
  const W = 640;
  const H = height;
  const PAD = 8;
  const closes = points.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min || 1;
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - PAD * 2);
  const y = (v: number) => PAD + (1 - (v - min) / span) * (H - PAD * 2 - 18) + 9;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.close).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${H - PAD} L${x(0).toFixed(1)},${H - PAD} Z`;
  const first = points[0].close;
  const last = points[points.length - 1].close;
  const chg = ((last - first) / first) * 100;
  const up = last >= first;
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-2 text-sm">
        <span className="font-medium tabular-nums">Rs {fmt(last)}</span>
        <span className={up ? "text-emerald-700" : "text-red-700"}>
          {chg >= 0 ? "+" : ""}{fmt(chg)}% over this range
        </span>
        <span className="text-xs text-stone-500">
          {points[0].date} → {points[points.length - 1].date} · {points.length} sessions
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`Price chart, ${points.length} sessions`}>
        <path d={area} fill="#0b6b4f" fillOpacity="0.08" stroke="none" />
        <path d={line} fill="none" stroke="#0b6b4f" strokeWidth="1.5" />
        <circle cx={x(points.length - 1)} cy={y(last)} r="3" fill="#0b6b4f" />
        <text x={PAD} y={H - 2} fontSize="10" fill="#7b7266">{points[0].date}</text>
        <text x={W - PAD} y={H - 2} fontSize="10" fill="#7b7266" textAnchor="end">{points[points.length - 1].date}</text>
      </svg>
      <p className="text-xs text-stone-500">Daily closes from the PSX Data Portal (/historical). Not tick-level real-time.</p>
    </div>
  );
}

/** Trading-day counts behind the chart range buttons. */
export const CHART_RANGES = [
  { key: "1M", label: "1M", days: 22 },
  { key: "3M", label: "3M", days: 66 },
  { key: "6M", label: "6M", days: 132 },
  { key: "1Y", label: "1Y", days: 262 },
] as const;
