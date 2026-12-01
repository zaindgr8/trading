// PSX Copilot — real NCCPL tape data (30 Nov & 1 Dec 2026).
// Source: ~/workspace/trading/nccpl-tape-data-2026-11-30-12-01.md
// (NCCPL UIN Settlement summaries + NDM off-market files, via BMA Research).
// UIN % = settled volume / trade volume x 100. This is a DAILY snapshot,
// published ~5 PM — it is NOT real-time. The system wants a 3-4 day moving
// average; two days is a snapshot, not a signal.

export interface MarketDay {
  date: string;
  tradeVolumeShares: string;
  tradeValue: string;
  settledVolumePct: number;
  settledValuePct: number;
}

export const MARKET_TOTALS: MarketDay[] = [
  {
    date: "30 Nov 2026",
    tradeVolumeShares: "635.1M shares",
    tradeValue: "PKR 42.01B",
    settledVolumePct: 62.2,
    settledValuePct: 82.2,
  },
  {
    date: "1 Dec 2026",
    tradeVolumeShares: "514.7M shares",
    tradeValue: "PKR 20.26B",
    settledVolumePct: 56.7,
    settledValuePct: 68.7,
  },
];

/** UIN % (volume) per system stock, both days. */
export const UIN: Record<string, { nov30: number; dec1: number }> = {
  MEBL: { nov30: 78, dec1: 63 },
  MARI: { nov30: 66, dec1: 54 },
  LUCK: { nov30: 67, dec1: 59 },
  FFC: { nov30: 75, dec1: 58 },
  SYS: { nov30: 77, dec1: 73 },
  OGDC: { nov30: 84, dec1: 71 },
  ATLH: { nov30: 77, dec1: 93 },
  NML: { nov30: 74, dec1: 51 },
  NATF: { nov30: 89, dec1: 79 },
  HUBC: { nov30: 75, dec1: 72 },
  ILP: { nov30: 81, dec1: 86 },
  PSO: { nov30: 74, dec1: 69 },
  HALEON: { nov30: 84, dec1: 75 },
  SAZEW: { nov30: 66, dec1: 64 },
  AIRLINK: { nov30: 60, dec1: 61 },
  PIBTL: { nov30: 91, dec1: 56 },
  PACE: { nov30: 61, dec1: 91 },
  TELE: { nov30: 72, dec1: 72 },
  KEL: { nov30: 76, dec1: 50 },
  WAVES: { nov30: 79, dec1: 98 },
  WAVESAPP: { nov30: 82, dec1: 92 },
  UNITY: { nov30: 75, dec1: 77 },
  ASC: { nov30: 80, dec1: 86 },
  FNEL: { nov30: 86, dec1: 81 },
  WTL: { nov30: 77, dec1: 70 },
  HUMNL: { nov30: 62, dec1: 54 },
  GGGL: { nov30: 77, dec1: 62 },
  ANL: { nov30: 93, dec1: 89 },
  CNERGY: { nov30: 69, dec1: 86 },
  ASL: { nov30: 68, dec1: 77 },
};

export interface NdmFlag {
  symbol: string;
  date: string;
  volume: string;
  price: string;
  value: string;
  note: string;
}

export const NDM_FLAGS: NdmFlag[] = [
  {
    symbol: "PIBTL",
    date: "30 Nov 2026",
    volume: "9.75M shares",
    price: "Rs 13.40",
    value: "Rs 130.65M (IGI Finex)",
    note: "Big negotiated block the same day its UIN settlement was 91% — then 56% on 1 Dec.",
  },
  {
    symbol: "KEL",
    date: "1 Dec 2026",
    volume: "4.18M shares",
    price: "Rs 5.97",
    value: "Rs 24.9M",
    note: "20.0M shares traded on 1 Dec, only 50% settled — heavy trading, half of it churn.",
  },
];

export const TAPE_NOTES: string[] = [
  "High UIN % alone is NOT a buy. On 1 Dec WAVES settled 98%, PACE 91%, WAVESAPP 92%, UNITY 77%, FNEL 81% — all Avoid / Strict Avoid. The quadrant needs price direction, which the NCCPL files do not carry.",
  "WTL was the most-traded penny both days (24.8M and 32.4M shares, 77% and 70% settled) — high delivery, still a trap per the system. Volume and settlement do not override forensics.",
  "CNERGY jumped 69% → 86% settled while trading 10.1M shares on 1 Dec.",
  "Blue chips settle higher than the market average (mostly 60-85%), and their rates fell from 30 Nov to 1 Dec across the board (MEBL 78→63, OGDC 84→71, FFC 75→58) as the market total fell 62.2% → 56.7%.",
  "NDM = negotiated deals, not order-book demand. Paired legs (same volume, two settlement dates, buyer/seller swapped) are ready-vs-future legs of one deal.",
  "One day is not a trend. The system wants a 3-4 day UIN moving average and 10-30 day cumulative FIPI/LIPI flows. Two days of files give a snapshot, not a signal.",
];
