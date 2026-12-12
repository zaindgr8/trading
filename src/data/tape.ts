// PSX Copilot — real NCCPL tape data, 13 Nov – 10 Dec 2026 (20 trading days).
// The 4, 7, 8, 9 and 10 Dec NCCPL UIN + NDM files landed in the Drive folder
// on 8–10 Dec 2026 and are now in the series; the KseAlert tables for 4 and
// 7 Dec are kept as the next-day verification record. FIPI/LIPI for 10 Dec
// 2026 is from FinHisaab / KseAlert / SmartMoney + the BMA image
// (see fipi-lipi-uin-2026-12-10.md). FIPI/LIPI + KseAlert UIN for 11 Dec
// 2026 are web-only (no NCCPL file in Drive yet; see
// fipi-lipi-uin-2026-12-11.md) — the NCCPL series still ends 10 Dec.
// Sources:
//   ~/workspace/trading/uin-ndm-series-2026-11-13-12-02.md
//     (NCCPL UIN Settlement summaries + NDM off-market files, via BMA Research;
//      every UIN file parsed with 0 unparsed rows, 491 symbols per day)
//   ~/workspace/trading/nccpl-tape-data-2026-11-30-12-01.md
//     (earlier 2-day file — superseded for 30 Nov totals, see correction below)
//   ~/workspace/trading/images-audio-synthesis-2026-12-02.md
//     (BMA daily FIPI/LIPI tables 13 Nov–2 Dec; AKD flows sheet 27 Nov;
//      KseAlert 2 Dec UIN % for 9 tickers; FinHisaab/NCCPL cumulative flows)
//   ~/workspace/trading/fipi-lipi-uin-2026-12-03.md
//     (FinHisaab + KseAlert + SmartMoney, 3 Dec 2026: FIPI +$1.57M;
//      KseAlert 3 Dec UIN % for 9 system tickers + EFERT)
//   ~/workspace/trading/fipi-lipi-uin-2026-12-04.md
//     (FinHisaab + KseAlert + SmartMoney, 4 Dec 2026: FIPI +$2.31M;
//      KseAlert 4 Dec UIN % for 10 system tickers + EFERT; BMA 3 Dec
//      FIPI/LIPI image cross-checks the 3 Dec web numbers)
// UIN % = settled volume / trade volume x 100. This is a DAILY snapshot,
// published ~5 PM — it is NOT real-time. The system judges the 3–4 day
// moving average (MA4), not one day: single-day swings of 20–35pp are common
// (PIBTL 91% → 56% → 49% → 61% across 30 Nov–3 Dec; PACE 21% on 25 Nov → 91% on
// 1 Dec; KEL 76% on 30 Nov → 50% on 1 Dec → 46% on 2 Dec → 59% on 3 Dec).

/** Trading days in the series, in order. */
export const TAPE_DATES: string[] = [
  "13 Nov 2026",
  "16 Nov 2026",
  "17 Nov 2026",
  "18 Nov 2026",
  "19 Nov 2026",
  "20 Nov 2026",
  "23 Nov 2026",
  "24 Nov 2026",
  "25 Nov 2026",
  "26 Nov 2026",
  "27 Nov 2026",
  "30 Nov 2026",
  "1 Dec 2026",
  "2 Dec 2026",
  "3 Dec 2026",
  "4 Dec 2026",
  "7 Dec 2026",
  "8 Dec 2026",
  "9 Dec 2026",
  "10 Dec 2026",
];

export interface MarketDay {
  date: string;
  tradeVolumeShares: string;
  tradeValue: string;
  settledVolumePct: number;
  settledValuePct: number;
  /** NDM deals that day; null when no NDM file exists for the date. */
  ndmDeals: number | null;
  ndmVolume: string | null;
  /** Printed NDM value as printed in the file (see 25 Nov flag). */
  ndmValue: string | null;
}

export const MARKET_TOTALS: MarketDay[] = [
  { date: "13 Nov 2026", tradeVolumeShares: "1151.9M shares", tradeValue: "PKR 39.98B", settledVolumePct: 58.7, settledValuePct: 57.5, ndmDeals: null, ndmVolume: null, ndmValue: null },
  { date: "16 Nov 2026", tradeVolumeShares: "1433.3M shares", tradeValue: "PKR 39.18B", settledVolumePct: 54.1, settledValuePct: 57.9, ndmDeals: 40, ndmVolume: "38.88M shares", ndmValue: "PKR 595.2M" },
  { date: "17 Nov 2026", tradeVolumeShares: "889.6M shares", tradeValue: "PKR 26.70B", settledVolumePct: 54.4, settledValuePct: 59.8, ndmDeals: 26, ndmVolume: "17.04M shares", ndmValue: "PKR 438.1M" },
  { date: "18 Nov 2026", tradeVolumeShares: "804.0M shares", tradeValue: "PKR 36.51B", settledVolumePct: 55.7, settledValuePct: 63.6, ndmDeals: 44, ndmVolume: "27.53M shares", ndmValue: "PKR 1039.3M" },
  { date: "19 Nov 2026", tradeVolumeShares: "774.4M shares", tradeValue: "PKR 25.17B", settledVolumePct: 55.1, settledValuePct: 60.0, ndmDeals: 31, ndmVolume: "18.36M shares", ndmValue: "PKR 812.9M" },
  { date: "20 Nov 2026", tradeVolumeShares: "716.3M shares", tradeValue: "PKR 72.57B", settledVolumePct: 46.3, settledValuePct: 82.6, ndmDeals: 33, ndmVolume: "50.03M shares", ndmValue: "PKR 706.4M" },
  { date: "23 Nov 2026", tradeVolumeShares: "615.1M shares", tradeValue: "PKR 54.77B", settledVolumePct: 53.9, settledValuePct: 79.6, ndmDeals: 21, ndmVolume: "21.57M shares", ndmValue: "PKR 466.4M" },
  { date: "24 Nov 2026", tradeVolumeShares: "737.1M shares", tradeValue: "PKR 35.30B", settledVolumePct: 59.4, settledValuePct: 67.0, ndmDeals: 34, ndmVolume: "50.93M shares", ndmValue: "PKR 1152.8M" },
  { date: "25 Nov 2026", tradeVolumeShares: "697.1M shares", tradeValue: "PKR 20.91B", settledVolumePct: 49.4, settledValuePct: 54.5, ndmDeals: 43, ndmVolume: "26.72M shares", ndmValue: "PKR 658.1M (as printed — see 25 Nov flag)" },
  { date: "26 Nov 2026", tradeVolumeShares: "664.0M shares", tradeValue: "PKR 24.49B", settledVolumePct: 55.1, settledValuePct: 63.5, ndmDeals: 39, ndmVolume: "16.22M shares", ndmValue: "PKR 518.2M" },
  { date: "27 Nov 2026", tradeVolumeShares: "882.8M shares", tradeValue: "PKR 24.44B", settledVolumePct: 58.0, settledValuePct: 64.3, ndmDeals: 60, ndmVolume: "124.44M shares", ndmValue: "PKR 1652.5M" },
  // 30 Nov CORRECTED vs the earlier 2-day file (635.1M / PKR 42.01B / 62.2% / 82.2%):
  // that file excluded FLYNG (22,139,500 sh, only 12,723 settled) and IMS
  // (3,614,924 sh, only 13,426 settled), whose UIN % prints as "-". Including
  // all rows: 660.9M shares / PKR 43.06B / 59.8% by volume / 80.2% by value.
  { date: "30 Nov 2026", tradeVolumeShares: "660.9M shares", tradeValue: "PKR 43.06B", settledVolumePct: 59.8, settledValuePct: 80.2, ndmDeals: 78, ndmVolume: "110.40M shares", ndmValue: "PKR 2948.0M" },
  { date: "1 Dec 2026", tradeVolumeShares: "514.7M shares", tradeValue: "PKR 20.26B", settledVolumePct: 56.7, settledValuePct: 68.7, ndmDeals: 23, ndmVolume: "10.9M shares", ndmValue: "PKR 155.6M" },
  { date: "2 Dec 2026", tradeVolumeShares: "604.9M shares", tradeValue: "PKR 33.01B", settledVolumePct: 54.3, settledValuePct: 70.9, ndmDeals: 15, ndmVolume: "12.83M shares", ndmValue: "PKR 193.5M" },
  // 3 Dec: lowest-volume day of the window (469.3M shares) but joint-best
  // settlement (59.8%, ties 30 Nov) — a big-ticket session. NDM printed
  // PKR 4.42B across 95 deals, 77% of it UBL (66 deals, 9.75M shares).
  { date: "3 Dec 2026", tradeVolumeShares: "469.3M shares", tradeValue: "PKR 39.16B", settledVolumePct: 59.8, settledValuePct: 74.0, ndmDeals: 95, ndmVolume: "18.79M shares", ndmValue: "PKR 4419.8M" },
  // 4 Dec: 491 symbols, 0 unparsed rows. Market totals include government
  // securities (GHS/GIS), same method as prior days — that is why trade value
  // (PKR 67.76B) dwarfs the BMA equity-only value (USD 64mn).
  { date: "4 Dec 2026", tradeVolumeShares: "493.2M shares", tradeValue: "PKR 67.76B", settledVolumePct: 59.7, settledValuePct: 82.8, ndmDeals: null, ndmVolume: null, ndmValue: null },
  // 7 Dec: 489 symbols, 0 unparsed rows. Best settlement-by-volume day of
  // the window (64.1%) — first day above 60%. NDM: 35 deals, 23.34M shares,
  // PKR 810.1M (all rows reconcile); largest GHNI PKR 209.2M.
  { date: "7 Dec 2026", tradeVolumeShares: "544.8M shares", tradeValue: "PKR 70.08B", settledVolumePct: 64.1, settledValuePct: 80.6, ndmDeals: 35, ndmVolume: "23.34M shares", ndmValue: "PKR 810.1M" },
  // 8 Dec: 491 symbols, 0 unparsed rows. Best settlement-by-value day of the
  // window (84.1%). NDM: 46 deals, 82.92M shares, PKR 1,598.0M (all rows
  // reconcile); KEL 30M sh + TBL 30M sh are 72% of NDM volume.
  { date: "8 Dec 2026", tradeVolumeShares: "580.9M shares", tradeValue: "PKR 51.23B", settledVolumePct: 56.2, settledValuePct: 84.1, ndmDeals: 46, ndmVolume: "82.92M shares", ndmValue: "PKR 1598.0M" },
  // 9 Dec: 491 symbols, 0 unparsed rows. Quieter session — value nearly
  // halved vs 8 Dec. NDM: 44 deals, 52.32M shares, PKR 1,111.2M (all rows
  // reconcile); PTC PKR 440.0M + BAPL PKR 290.2M are 66% of NDM value.
  { date: "9 Dec 2026", tradeVolumeShares: "504.0M shares", tradeValue: "PKR 28.65B", settledVolumePct: 58.0, settledValuePct: 67.7, ndmDeals: 44, ndmVolume: "52.32M shares", ndmValue: "PKR 1111.2M" },
  // 10 Dec: 491 symbols, 0 unparsed rows. Value fell a second day
  // (PKR 20.46B); settlement by volume eased to 55.8%. NDM: 22 deals,
  // 6.12M shares, PKR 283.7M (all rows reconcile) — quietest since 2 Dec;
  // largest TREET PKR 74.1M member-to-member.
  { date: "10 Dec 2026", tradeVolumeShares: "508.0M shares", tradeValue: "PKR 20.46B", settledVolumePct: 55.8, settledValuePct: 63.4, ndmDeals: 22, ndmVolume: "6.12M shares", ndmValue: "PKR 283.7M" },
];

/** UIN % (volume) per system stock, 13 Nov – 10 Dec 2026, in TAPE_DATES order. */
export interface UinSeries {
  /** UIN % (volume) per day, 13 Nov → 10 Dec 2026 (20 values). */
  series: number[];
  /** Mean UIN % over the last 4 trading days (7 Dec, 8 Dec, 9 Dec, 10 Dec). */
  ma4: number;
  /** Mean UIN % over the last 3 trading days (8 Dec, 9 Dec, 10 Dec). */
  ma3: number;
  /** Mean UIN % over all 20 days. */
  windowMean: number;
  /** 10 Dec minus 13 Nov, percentage points. */
  chg: number;
}

export const UIN: Record<string, UinSeries> = {
  MEBL: { series: [69, 72, 74, 75, 77, 75, 72, 80, 82, 75, 91, 78, 63, 64, 79, 74, 71, 83, 87, 81], ma4: 80.5, ma3: 83.7, windowMean: 76.1, chg: 12 },
  MARI: { series: [36, 42, 48, 46, 41, 46, 46, 50, 53, 62, 64, 66, 54, 63, 44, 75, 66, 80, 71, 70], ma4: 71.8, ma3: 73.7, windowMean: 56.1, chg: 34 },
  LUCK: { series: [41, 49, 51, 59, 52, 39, 51, 55, 68, 76, 81, 67, 59, 67, 59, 61, 62, 63, 67, 76], ma4: 67.0, ma3: 68.7, windowMean: 60.1, chg: 35 },
  FFC: { series: [68, 82, 74, 69, 52, 59, 69, 72, 71, 67, 85, 75, 58, 69, 66, 68, 70, 69, 73, 74], ma4: 71.5, ma3: 72.0, windowMean: 69.5, chg: 6 },
  SYS: { series: [68, 77, 77, 74, 81, 85, 73, 61, 69, 74, 74, 77, 73, 60, 53, 69, 78, 47, 56, 64], ma4: 61.2, ma3: 55.7, windowMean: 69.5, chg: -4 },
  OGDC: { series: [46, 60, 62, 59, 68, 49, 70, 70, 52, 70, 71, 84, 71, 63, 65, 63, 60, 68, 69, 62], ma4: 64.8, ma3: 66.3, windowMean: 64.1, chg: 16 },
  ATLH: { series: [86, 75, 68, 92, 95, 71, 89, 96, 93, 100, 88, 77, 93, 98, 96, 99, 91, 86, 88, 81], ma4: 86.5, ma3: 85.0, windowMean: 88.1, chg: -5 },
  NML: { series: [62, 50, 55, 74, 50, 52, 64, 39, 69, 53, 61, 74, 51, 53, 64, 50, 52, 54, 64, 63], ma4: 58.2, ma3: 60.3, windowMean: 57.7, chg: 1 },
  NATF: { series: [79, 79, 76, 89, 93, 91, 85, 73, 73, 74, 76, 89, 79, 89, 80, 89, 73, 71, 62, 84], ma4: 72.5, ma3: 72.3, windowMean: 80.2, chg: 5 },
  HUBC: { series: [62, 59, 53, 74, 62, 70, 51, 53, 62, 72, 70, 75, 72, 74, 89, 71, 63, 76, 70, 86], ma4: 73.8, ma3: 77.3, windowMean: 68.2, chg: 24 },
  ILP: { series: [67, 78, 72, 87, 83, 92, 84, 90, 82, 71, 83, 81, 86, 91, 88, 75, 93, 88, 93, 88], ma4: 90.5, ma3: 89.7, windowMean: 83.6, chg: 21 },
  PSO: { series: [42, 55, 52, 57, 60, 49, 57, 55, 58, 47, 68, 74, 69, 55, 64, 55, 60, 65, 61, 52], ma4: 59.5, ma3: 59.3, windowMean: 57.8, chg: 10 },
  HALEON: { series: [73, 74, 75, 75, 91, 90, 74, 90, 83, 92, 94, 84, 75, 86, 77, 86, 77, 76, 84, 86], ma4: 80.8, ma3: 82.0, windowMean: 82.1, chg: 13 },
  SAZEW: { series: [69, 67, 57, 63, 65, 78, 56, 62, 73, 70, 71, 66, 64, 58, 70, 62, 71, 58, 70, 62], ma4: 65.2, ma3: 63.3, windowMean: 65.6, chg: -7 },
  AIRLINK: { series: [59, 78, 55, 57, 71, 63, 55, 55, 58, 54, 68, 60, 61, 67, 52, 55, 55, 29, 42, 58], ma4: 46.0, ma3: 43.0, windowMean: 57.6, chg: -1 },
  PIBTL: { series: [65, 41, 58, 52, 63, 50, 52, 59, 62, 62, 80, 91, 56, 49, 61, 61, 53, 58, 62, 54], ma4: 56.8, ma3: 58.0, windowMean: 59.5, chg: -11 },
  ASL: { series: [80, 75, 86, 82, 70, 87, 87, 77, 86, 80, 85, 68, 77, 74, 78, 78, 83, 84, 72, 78], ma4: 79.2, ma3: 78.0, windowMean: 79.3, chg: -2 },
  CNERGY: { series: [56, 65, 61, 51, 52, 67, 67, 54, 56, 49, 71, 69, 86, 67, 54, 58, 64, 81, 42, 53], ma4: 60.0, ma3: 58.7, windowMean: 61.1, chg: -3 },
  HUMNL: { series: [85, 41, 73, 70, 70, 55, 34, 50, 45, 70, 55, 62, 54, 73, 59, 59, 54, 49, 42, 57], ma4: 50.5, ma3: 49.3, windowMean: 57.9, chg: -28 },
  GGGL: { series: [100, 97, 90, 100, 97, 98, 80, 68, 52, 86, 89, 77, 62, 95, 59, 69, 77, 75, 72, 80], ma4: 76.0, ma3: 75.7, windowMean: 81.2, chg: -20 },
  ANL: { series: [63, 94, 98, 100, 88, 85, 33, 70, 90, 76, 68, 93, 89, 49, 95, 99, 86, 89, 38, 78], ma4: 72.8, ma3: 68.3, windowMean: 79.0, chg: 15 },
  PACE: { series: [63, 67, 64, 52, 71, 84, 36, 80, 21, 55, 79, 61, 91, 77, 80, 75, 83, 75, 92, 67], ma4: 79.2, ma3: 78.0, windowMean: 68.7, chg: 4 },
  TELE: { series: [57, 59, 45, 54, 41, 45, 34, 53, 67, 58, 60, 72, 72, 92, 61, 74, 68, 36, 43, 67], ma4: 53.5, ma3: 48.7, windowMean: 57.9, chg: 10 },
  KEL: { series: [55, 52, 50, 52, 29, 13, 50, 51, 55, 66, 45, 76, 50, 46, 59, 49, 86, 68, 45, 38], ma4: 59.2, ma3: 50.3, windowMean: 51.8, chg: -17 },
  WAVES: { series: [69, 79, 62, 82, 88, 92, 73, 70, 93, 4, 3, 79, 98, 89, 94, 86, 100, 96, 97, 86], ma4: 94.8, ma3: 93.0, windowMean: 77.0, chg: 17 },
  WAVESAPP: { series: [87, 73, 84, 83, 85, 78, 46, 51, 92, 89, 84, 82, 92, 90, 86, 95, 89, 87, 64, 68], ma4: 77.0, ma3: 73.0, windowMean: 80.2, chg: -19 },
  UNITY: { series: [63, 37, 59, 61, 48, 59, 71, 66, 63, 49, 90, 75, 77, 53, 56, 64, 62, 58, 60, 50], ma4: 57.5, ma3: 56.0, windowMean: 61.0, chg: -13 },
  ASC: { series: [87, 70, 88, 90, 90, 98, 78, 85, 94, 67, 79, 80, 86, 97, 89, 90, 72, 65, 76, 98], ma4: 77.8, ma3: 79.7, windowMean: 84.0, chg: 11 },
  FNEL: { series: [73, 78, 72, 67, 65, 57, 81, 64, 82, 77, 85, 86, 81, 67, 79, 92, 88, 63, 70, 78], ma4: 74.8, ma3: 70.3, windowMean: 75.2, chg: 5 },
  WTL: { series: [56, 57, 57, 70, 50, 50, 69, 65, 58, 67, 70, 77, 70, 75, 72, 62, 78, 85, 58, 58], ma4: 69.8, ma3: 67.0, windowMean: 65.2, chg: 2 },
};

/** Latest UIN % (volume) in the series — 10 Dec 2026. */
export function uinLatest(symbol: string): number {
  const s = UIN[symbol];
  return s ? s.series[s.series.length - 1] : 0;
}

/** 2 Dec 2026 UIN % from KseAlert — the 9 tickers it covers, top-30-by-value
 *  only. KseAlert publishes no market total for 2 Dec; the NCCPL market total
 *  (604.9M shares / PKR 33.01B / 54.3% settled by volume) is in MARKET_TOTALS.
 *  EFERT is not one of the app's 30 tickers and is shown here only because
 *  KseAlert covers it. Source: KseAlert, 2 Dec 2026. */
export const UIN_KSEALERT_2DEC: { symbol: string; uinPct: number }[] = [
  { symbol: "FFC", uinPct: 68.61 },
  { symbol: "SYS", uinPct: 59.55 },
  { symbol: "OGDC", uinPct: 63.38 },
  { symbol: "HUBC", uinPct: 74.16 },
  { symbol: "MEBL", uinPct: 63.95 },
  { symbol: "MARI", uinPct: 63.4 },
  { symbol: "LUCK", uinPct: 67.07 },
  { symbol: "PSO", uinPct: 54.73 },
  { symbol: "EFERT", uinPct: 67.42 },
];

/** 3 Dec 2026 UIN % from KseAlert — the 9 system tickers it covers, plus
 *  EFERT, top-30-by-value only. The 3 Dec NCCPL file has now landed, and
 *  KseAlert matched it within 0.5pp on all 10 shared tickers (MEBL 79.40 vs
 *  79, HUBC 89.26 vs 89, EFERT 64.91 vs 65, OGDC 65.38 vs 65, LUCK 59.24 vs
 *  59, FFC 66.29 vs 66, PSO 64.22 vs 64, SYS 52.93 vs 53, MARI 43.78 vs 44,
 *  SAZEW 69.57 vs 70) — second day running that KseAlert tracks NCCPL.
 *  Notable moves vs 2 Dec: HUBC 74.16 → 89.26, MEBL 63.95 → 79.40,
 *  MARI 63.40 → 43.78, LUCK 67.07 → 59.24, SYS 59.55 → 52.93.
 *  Source: KseAlert, 3 Dec 2026. */
export const UIN_KSEALERT_3DEC: { symbol: string; uinPct: number }[] = [
  { symbol: "MEBL", uinPct: 79.4 },
  { symbol: "HUBC", uinPct: 89.26 },
  { symbol: "EFERT", uinPct: 64.91 },
  { symbol: "OGDC", uinPct: 65.38 },
  { symbol: "LUCK", uinPct: 59.24 },
  { symbol: "FFC", uinPct: 66.29 },
  { symbol: "PSO", uinPct: 64.22 },
  { symbol: "SYS", uinPct: 52.93 },
  { symbol: "MARI", uinPct: 43.78 },
  { symbol: "SAZEW", uinPct: 69.57 },
];

/** 4 Dec 2026 UIN % from KseAlert — the 10 system tickers it covers, plus
 *  EFERT, top-30-by-value only. No 4 Dec NCCPL file is in the Drive folder
 *  yet, so there is no same-day NCCPL comparison; the 3 Dec table above
 *  shows KseAlert tracking NCCPL within ~0.5pp on all 10 shared tickers.
 *  Notable moves vs 3 Dec: MARI 43.78 → 75.22, SYS 52.93 → 69.28,
 *  HUBC 89.26 → 71.45, PSO 64.22 → 54.87. Outside the 30 tickers:
 *  POL 97.08%, BAHL 89.99%, UBL 85.75%, FATIMA 82.27% — high delivery,
 *  not system tickers, and delivery alone is not a buy. MLCF 47.57% on
 *  44.3M shares and FCCL 44.97% on 35.5M shares: the two heaviest-volume
 *  names settled under half. Source: KseAlert, 4 Dec 2026. */
export const UIN_KSEALERT_4DEC: { symbol: string; uinPct: number }[] = [
  { symbol: "HUBC", uinPct: 71.45 },
  { symbol: "EFERT", uinPct: 73.38 },
  { symbol: "MEBL", uinPct: 74.06 },
  { symbol: "MARI", uinPct: 75.22 },
  { symbol: "OGDC", uinPct: 63.11 },
  { symbol: "LUCK", uinPct: 60.87 },
  { symbol: "FFC", uinPct: 67.98 },
  { symbol: "CNERGY", uinPct: 58.41 },
  { symbol: "PSO", uinPct: 54.87 },
  { symbol: "NATF", uinPct: 89.13 },
  { symbol: "SYS", uinPct: 69.28 },
];

/** KseAlert — 7 Dec 2026 UIN % (top-30-by-value only). No 7 Dec NCCPL file
 *  in the Drive folder yet, so no same-day verification; KseAlert matched
 *  NCCPL within 0.5pp on 2–3 Dec. Notable moves vs 4 Dec: SYS 69.28 → 77.68,
 *  MARI 75.22 → 66.46, HUBC 71.45 → 63.39, PSO 54.87 → 59.98, SAZEW 71.30
 *  (no 4 Dec print). KEL 85.81% is Strict Avoid — high delivery, not a buy.
 *  Outside the 30 tickers: THCCL 82.08%, FATIMA 77.79%, MCB 68.80%,
 *  TPL 68.86%, ATRL 69.34%, UBL 44.76% on 22.1M shares (heaviest delivered
 *  value, PKR 3.18B). MLCF 50.69% on 9.7M shares and PRL 38.20% on 8.8M
 *  shares: heavy-volume names settling under half again. Source: KseAlert,
 *  7 Dec 2026. */
export const UIN_KSEALERT_7DEC: { symbol: string; uinPct: number }[] = [
  { symbol: "SYS", uinPct: 77.68 },
  { symbol: "MEBL", uinPct: 71.25 },
  { symbol: "SAZEW", uinPct: 71.3 },
  { symbol: "FFC", uinPct: 70.37 },
  { symbol: "MARI", uinPct: 66.46 },
  { symbol: "CNERGY", uinPct: 63.94 },
  { symbol: "HUBC", uinPct: 63.39 },
  { symbol: "LUCK", uinPct: 61.51 },
  { symbol: "PSO", uinPct: 59.98 },
  { symbol: "OGDC", uinPct: 59.81 },
  { symbol: "KEL", uinPct: 85.81 },
];


/** KseAlert — 11 Dec 2026 UIN % (top-30-by-value only). No 11 Dec NCCPL
 *  file in the Drive folder yet, so no same-day verification; KseAlert
 *  matched NCCPL within 0.5pp on 2, 3, 8, 9 and 10 Dec. Provisional MA4
 *  (8, 9, 10 Dec NCCPL + 11 Dec KseAlert): MEBL 82.6, HUBC 75.9,
 *  MARI 75.2, FFC 70.1, SAZEW 67.2, OGDC 66.8 (back above the 65% gate
 *  provisionally), LUCK 63.8 (49.26% print pulls it back below), PSO 58.1.
 *  Outside the 30 tickers: BAHL 95.32%, SGF 93.53%, EFERT 89.65%,
 *  UBL 62.00% on 15.79M shares (PKR 2.88B delivered, heaviest value).
 *  Source: KseAlert, 11 Dec 2026. */
export const UIN_KSEALERT_11DEC: { symbol: string; uinPct: number }[] = [
  { symbol: "MARI", uinPct: 79.94 },
  { symbol: "MEBL", uinPct: 79.53 },
  { symbol: "SAZEW", uinPct: 78.74 },
  { symbol: "HUBC", uinPct: 71.61 },
  { symbol: "OGDC", uinPct: 68.11 },
  { symbol: "FFC", uinPct: 64.48 },
  { symbol: "PSO", uinPct: 54.21 },
  { symbol: "LUCK", uinPct: 49.26 },
  { symbol: "EFERT", uinPct: 89.65 },
];

/** Daily FIPI net flow (USD mn), 13 Nov – 11 Dec 2026 (11 Dec web-only, after TAPE_DATES).
 *  Source: BMA Capital daily investor-flow tables (NCCPL data),
 *  via ~/workspace/trading/images-audio-synthesis-2026-12-02.md; 3 Dec from
 *  KseAlert (+$1,567,977) — FinHisaab prints +$1.54M, SmartMoney +$1.57M;
 *  4 Dec from KseAlert (+$2,310,414) — FinHisaab +$2.27M, SmartMoney +$2.31M;
 *  7 Dec from KseAlert (−$1,585,615) — FinHisaab −$1.56M, SmartMoney −$1.59M;
 *  8 Dec from KseAlert (−$964,961) — FinHisaab −$0.96M, SmartMoney −$0.97M;
 *  9 Dec from KseAlert (+$129,547) — FinHisaab +$0.13M, SmartMoney +$0.13M,
 *  BMA image +$0.13M; 10 Dec from KseAlert (+$2,312,012) — FinHisaab +$2.28M,
 *  SmartMoney +$2.31M, BMA image +$2.31M; 11 Dec from KseAlert
 *  (+$70,214) — FinHisaab +$0.07M, SmartMoney +$0.07M.
 *  Positive = net foreign buying that day. */
export const FIPI_DAILY: { date: string; netUsdMn: number }[] = [
  { date: "13 Nov 2026", netUsdMn: 0.65 },
  { date: "16 Nov 2026", netUsdMn: -0.34 },
  { date: "17 Nov 2026", netUsdMn: 0.52 },
  { date: "18 Nov 2026", netUsdMn: 0.66 },
  { date: "19 Nov 2026", netUsdMn: -0.52 },
  { date: "20 Nov 2026", netUsdMn: -0.56 },
  { date: "23 Nov 2026", netUsdMn: -1.54 },
  { date: "24 Nov 2026", netUsdMn: -0.22 },
  { date: "25 Nov 2026", netUsdMn: -1.2 },
  { date: "26 Nov 2026", netUsdMn: -0.25 },
  { date: "27 Nov 2026", netUsdMn: -0.45 },
  { date: "30 Nov 2026", netUsdMn: -4.09 },
  { date: "1 Dec 2026", netUsdMn: -0.54 },
  { date: "2 Dec 2026", netUsdMn: 0.46 },
  { date: "3 Dec 2026", netUsdMn: 1.57 },
  { date: "4 Dec 2026", netUsdMn: 2.31 },
  { date: "7 Dec 2026", netUsdMn: -1.59 },
  { date: "8 Dec 2026", netUsdMn: -0.96 },
  { date: "9 Dec 2026", netUsdMn: 0.13 },
  { date: "10 Dec 2026", netUsdMn: 2.31 },
  { date: "11 Dec 2026", netUsdMn: 0.07 },
];

/** Cumulative FIPI flows as reported by FinHisaab (NCCPL), 11 Dec 2026.
 *  The 11 Dec daily print is KseAlert's: +$70,214 (FinHisaab +$0.07M).
 *  WTD −$0.05M, MTD +$3.71M, FYTD −$69.28M as reported; FYTD sits
 *  $0.22M off the daily sum. Cumulatives are quoted as reported. */
export const FIPI_CUMULATIVE = {
  source: "FinHisaab / NCCPL, 11 Dec 2026",
  day11Dec: "+$0.07M (KseAlert: +$70,214; FinHisaab: +$0.07M)",
  day10Dec: "+$2.31M (KseAlert: +$2,312,012; FinHisaab: +$2.28M)",
  day9Dec: "+$0.13M (KseAlert: +$129,547; FinHisaab: +$0.13M)",
  day8Dec: "−$0.96M (KseAlert: −$964,961; FinHisaab: −$0.96M)",
  day7Dec: "−$1.59M (KseAlert: −$1,585,615; FinHisaab: −$1.56M)",
  day4Dec: "+$2.31M (KseAlert: +$2,310,414; FinHisaab: +$2.27M)",
  day3Dec: "+$1.57M (KseAlert: +$1,567,977; FinHisaab: +$1.54M)",
  day2Dec: "+$0.45M (KseAlert: +$461,436)",
  dec1: "−$0.54M",
  nov30: "−$4.09M",
  wtd7Dec: "−$0.05M",
  mtd1To8Dec: "+$3.71M",
  fytd1JulTo8Dec: "−$69.28M",
};

/** Longer cumulative context — AKD Securities flows sheet, 27 Nov 2026
 *  (NCCPL, PSX & AKD Research). */
export const FIPI_CUMULATIVE_27NOV = {
  source: "AKD Securities, 27 Nov 2026 (NCCPL)",
  cytd: "−$666.50M (foreign corporates −$747.9M; overseas Pakistanis +$84.5M)",
  mtdNov: "−$14.99M",
  note: "Individuals CYTD +$221.05M and companies CYTD +$556.06M absorbed the foreign selling — the system's own 'foreigners sold for months while locals bought' pattern, quantified for CYTD 2026.",
};

/** Debt-column warning — read this before trusting any FIPI/LIPI table.
 *  The BMA tables split each investor class into REG / NDM / FUT and a Debt
 *  column. On 11 of the 20 days (20, 23, 24, 26, 30 Nov; 1, 2, 3, 4, 7, 8 Dec — 9 and 10 Dec's Debt columns are clean) the headline
 *  Banks/DFIs and Mutual Funds prints are dominated by Debt, not equity:
 *  20 Nov Mutual Funds +124.06 was entirely debt (+124.08); 23 Nov Banks/DFIs
 *  +107.44 was debt +106.43; 30 Nov Banks/DFIs +65.02 was debt +64.71; 2 Dec
 *  Mutual Funds −41.33 was debt −32.68 (equity ≈ −8.65, still the heaviest MF
 *  3 Dec Banks/DFIs debt +33.09 vs equity
 *  −3.53, Mutual Funds debt −34.55 vs equity −16.43 (SmartMoney); 4 Dec
 *  Banks/DFIs debt −94.36 vs equity −9.50, Mutual Funds debt +89.83 vs
 *  equity +3.88 (SmartMoney); 7 Dec Banks/DFIs debt +142.33 vs equity −4.69,
 *  Mutual Funds debt −142.52 vs equity +1.51 (SmartMoney) — the two debt
 *  prints nearly cancel, a debt-market transfer between Banks and MFs, not
 *  equity flow. Use the EQUITY column only — the Debt column creates phantom
 *  institutional flows.
 *  Source: BMA tables, via the images-audio synthesis, 2 Dec 2026;
 *  3 Dec debt split: SmartMoney, 3 Dec 2026; 4 Dec: SmartMoney, 4 Dec 2026;
 *  7 Dec: SmartMoney, 7 Dec 2026. */
export const FIPI_DEBT_WARNING =
  "Use the EQUITY column only. The Debt column creates phantom institutional flows — e.g. 20 Nov 2026: Mutual Funds +$124.06M was entirely debt (+$124.08M); equity was ≈ −$0.02M. Strip debt before reading Banks/DFIs and Mutual Funds.";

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
    symbol: "WAVES",
    date: "27 Nov 2026",
    volume: "34.4M shares",
    price: "Rs 9.06",
    value: "PKR 311.7M (6 deals)",
    note: "Largest off-market print of the day — but WAVES is Strict Avoid, and NDM is negotiated deals, not order-book demand. Same day WAVES settled only 2.95% on 35.6M shares: near-total intraday churn. Source: AKD flows sheet, 27 Nov 2026.",
  },
  {
    symbol: "PIBTL",
    date: "27 Nov 2026",
    volume: "9.75M shares",
    price: "Rs 13.25",
    value: "PKR 129.2M (1 deal)",
    note: "Off-market block plus 80.17% UIN settlement the same day (AKD UIN sheet, 27 Nov) — the strongest combined tape print in the window for a turnaround name. A second, separate 9.75M-share block printed on 30 Nov at Rs 13.40. Source: AKD flows sheet, 27 Nov 2026.",
  },
  {
    symbol: "PIBTL",
    date: "30 Nov 2026",
    volume: "9.75M shares",
    price: "Rs 13.40",
    value: "Rs 130.65M (IGI Finex)",
    note: "Big negotiated block the same day its UIN settlement was 91% — then 56% on 1 Dec, 49% on 2 Dec, 61% on 3 Dec (MA4 64.2, below the 65% scanner gate).",
  },
  {
    symbol: "KEL",
    date: "1 Dec 2026",
    volume: "4.18M shares",
    price: "Rs 5.97",
    value: "Rs 24.9M",
    note: "20.0M shares traded on 1 Dec, only 50% settled — heavy trading, half of it churn.",
  },
  {
    symbol: "UBL",
    date: "3 Dec 2026",
    volume: "9.75M shares",
    price: "Rs 342.87–360.00",
    value: "PKR 3,408.2M (66 deals)",
    note: "77% of the day's NDM value and the biggest single-ticker NDM print of the window — but UBL is not one of the app's 30 tickers, and NDM is negotiated deals, not order-book demand. Same day UBL settled 86% on 11.7M shares in the regular market. Source: NCCPL NDM file, 3 Dec 2026.",
  },
  {
    symbol: "GHNI",
    date: "7 Dec 2026",
    volume: "178,540 shares",
    price: "Rs 1,162.00–1,199.06",
    value: "PKR 209.2M (3 legs)",
    note: "Largest NDM print of 7 Dec — two member-to-member legs (70,000 sh each, Intermarket/Interactive) plus a 38,540 sh client leg at Rs 1,199.06. GHNI is an AHL alpha stock (8 Dec Strategy 2027). Same day GHNI settled only 41% in the regular market. Source: NCCPL NDM file, 7 Dec 2026.",
  },
  {
    symbol: "KEL",
    date: "8 Dec 2026",
    volume: "30,000,000 shares",
    price: "Rs 6.80",
    value: "PKR 204.0M (1 deal, DJM / JS Global)",
    note: "KEL is also the most-traded regular-market name on 8 Dec (70.0M shares, 68% settled) — NDM is negotiated-block flow, not order-book demand, and KEL is Strict Avoid. Same day TBL printed 30M shares (PKR 313.1M, three 10M-sh legs); KEL + TBL are 72% of the day's NDM volume. Source: NCCPL NDM file, 8 Dec 2026.",
  },
  {
    symbol: "PTC",
    date: "9 Dec 2026",
    volume: "10,000,000 shares",
    price: "Rs 44.00",
    value: "PKR 440.0M (1 deal, Foundation Securities)",
    note: "Largest NDM print of 9 Dec — 40% of the day's NDM value; same day PTC settled 88% on 13.19M regular-market shares. BAPL printed another 29.02M shares (PKR 290.2M, six legs); PTC + BAPL are 66% of 9 Dec NDM value. Negotiated-block flow, not order-book demand. Source: NCCPL NDM file, 9 Dec 2026.",
  },
  {
    symbol: "TREET",
    date: "10 Dec 2026",
    volume: "3,001,000 shares",
    price: "Rs 24.69",
    value: "PKR 74.1M (1 deal, member-to-member)",
    note: "Largest NDM print of 10 Dec — a quiet NDM day overall (22 deals, PKR 283.7M, quietest since 2 Dec). Client-to-client blocks in fund-held names printed at Thursday close prices via Sherman Securities: OGDC 100,000 sh @ Rs 291.62, HUBC 110,000 sh @ Rs 210.59, MARI 30,000 sh @ Rs 697.02. Negotiated-block flow at close prices, not order-book demand. Source: NCCPL NDM file, 10 Dec 2026.",
  },
  {
    symbol: "MEHT",
    date: "3 Dec 2026",
    volume: "5.16M shares",
    price: "Rs 149.50–150.08 ready / Rs 156.95 future",
    value: "PKR 791.9M (14 rows, 7 paired legs)",
    note: "Ready legs settle 4 Dec, future legs at Rs 156.95 settle 12 Jan 27. Same day MEHT's regular-market UIN % was 0.35% (18,097 of 5,184,767 settled) — almost all MEHT volume was off-market. Source: NCCPL NDM file, 3 Dec 2026.",
  },
];

export const TAPE_NOTES: string[] = [
  "30 Nov 2026 totals CORRECTED vs the earlier 2-day file: 660.9M shares / PKR 43.06B / 59.8% settled by volume (was 635.1M / PKR 42.01B / 62.2%). The old file excluded FLYNG and IMS, whose UIN % prints as '-'. Per-ticker figures for 30 Nov are unchanged. Source: NCCPL UIN file, 30 Nov 2026.",
  "High UIN % alone is NOT a buy. On 1 Dec WAVES settled 98% and on 27 Nov UNITY settled 89.76% — both Avoid / Strict Avoid. The quadrant needs price direction, which the NCCPL files do not carry. High settlement + price up = accumulation; high settlement + price down = distribution.",
  "Judge the 3–4 day moving average, not one day. Highest MA4 as of 3 Dec: ATLH 91.0, WAVES 90.0, ASC 88.0, WAVESAPP 87.5, ILP 86.5, NATF 84.2. Lowest MA4: MARI 56.8, KEL 57.8, AIRLINK 60.0, NML 60.5. Gate watch: LUCK 63.0 and PIBTL 64.2 have slipped below the 65% scanner gate (both are in the $100K paper fund — the fund's daily run decides any rotation); SYS 65.8 and PSO 65.5 sit just above it.",
  "Market settlement by volume ran 46–64% across the window; 7 Dec (64.1%) is the best day by volume and the first above 60%, 8 Dec (84.1%) the best by value. Best days before that were 30 Nov and 3 Dec (both 59.8%); 3 Dec was also the lowest-volume day of the window (469.3M shares) — a big-ticket session, not broad participation. Worst 20 Nov (46.3%, on the biggest value day, PKR 72.57B — the hollowest day of the window). Settled % by value ran 54.5–84.1%: big-ticket stocks settle more.",
  "Wildest single-stock swings: WAVES settled 93% on 25 Nov, then 4% on 26 Nov and 3% on 27 Nov (35.6M shares, only ~1.05M settled) — the same 27 Nov its NDM printed 13.8M-share legs twice — then back to 79% / 98% / 89% / 94% (3 Dec). TELE is the steadiest climber: 34% on 23 Nov to 92% on 2 Dec, then 61% on 3 Dec. As printed in the NCCPL PDFs.",
  "NDM was heaviest on 3 Dec (PKR 4.42B, 95 deals — 28% of the window's printed NDM value, 77% of it UBL); 27 Nov (PKR 1.65B) and 30 Nov (PKR 2.95B) together are another 29%. 2 Dec was the quietest (15 deals, PKR 193.5M). UBL / MEHT dominate the 3 Dec file but neither is one of the 30 tickers. WAVES / PIBTL / KEL dominate ticker NDM over the window — all negotiated-block flow, not order-book demand.",
  "25 Nov NDM file is internally inconsistent: in its Client-to-Client section, printed Traded Value does not equal Price x Volume for 26 of 43 deals (e.g. PSO 5,200,000 sh @ Rs 357.00 printed as Rs 8,925,000, when Price x Volume = Rs 1,856.4M). All 25 Nov NDM figures are as printed; treat that day's NDM values as unreliable and use price/volume only.",
  "FIPI/LIPI: use the EQUITY column only — the Debt column creates phantom institutional flows (see the debt warning above). Mutual funds were net equity sellers on most days of the window (notably −$8.36M on 18 Nov, −$8.65M on 2 Dec, −$16.14M on 3 Dec — the heaviest of the window), then turned net equity buyers on 4 Dec (+$3.81M, the biggest MF equity buying day of the window); individuals were net buyers almost every day. Per the system's own rules (index down + institutions selling = no bottoming; 10–30 day cumulative, never 1-day prints), the window shows no institutional-accumulation signal — retail absorbing institutional/foreign supply in a sideways market. Sources: BMA tables + AKD flows sheet, 13 Nov–2 Dec 2026; FinHisaab, 4 Dec 2026.",
  "3 Dec 2026 (NCCPL file landed 5 Dec): market 469.3M shares / PKR 39.16B, settled 59.8% by volume — joint-best of the window at the time, on its lowest-volume day. NDM printed PKR 4.42B (95 deals), 77% of it UBL. FIPI +$1.57M, the first foreign net-buying day since 18 Nov and the biggest since 13 Nov (+$0.65M). Individuals bought +$15.81M (BMA: +$16.13M), the biggest single-day individual print of the window; mutual funds sold −$16.14M equity, the heaviest MF equity selling of the window. Foreign buying concentrated in Power (+$1.46M). Per the system's rules this is still one day, not a signal — FYTD FIPI was −$71.04M. Sources: NCCPL UIN/NDM files + BMA FIPI/LIPI image, 3 Dec 2026.",
  "KseAlert UIN % now verified against NCCPL: on 2 Dec all 8 shared tickers matched within 0.4pp (FFC 68.61 vs 69, MEBL 63.95 vs 64, HUBC 74.16 vs 74, LUCK 67.07 vs 67, OGDC 63.38 vs 63, SYS 59.55 vs 60, PSO 54.73 vs 55, MARI 63.40 vs 63). On 3 Dec all 10 shared tickers matched within 0.5pp (MEBL 79.40 vs 79, HUBC 89.26 vs 89, EFERT 64.91 vs 65, OGDC 65.38 vs 65, LUCK 59.24 vs 59, FFC 66.29 vs 66, PSO 64.22 vs 64, SYS 52.93 vs 53, MARI 43.78 vs 44, SAZEW 69.57 vs 70). KseAlert can be trusted as the next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN files, 2–3 Dec 2026.",
  "3 Dec KseAlert UIN % (top-30-by-value only): HUBC 89.26% (up from 74.16% on 2 Dec), MEBL 79.40% (up from 63.95%), FFC 66.29%, OGDC 65.38%, SAZEW 69.57%, PSO 64.22%, LUCK 59.24% (down from 67.07%), SYS 52.93%, MARI 43.78% (down from 63.40% — the sharpest one-day fall among the blue chips). Outside the 30 tickers: POL 96.37%, CHCC 94.84%, PAKT 94.42%, UBL 86.48%, BAHL 85.00% — high delivery, not system tickers, and delivery alone is not a buy. Source: KseAlert, 3 Dec 2026.",
  "4 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI +$2.31M, the second consecutive foreign net-buying day. Mutual funds turned net equity buyers (+$3.81M, the biggest MF equity buying day of the window); Banks/DFIs net sellers (−$9.34M) after +$29.55M on 3 Dec. Foreign buying again concentrated in Power (+$1.44M). Per the system's rules this is still two days, not a signal — FYTD FIPI is −$68.77M and the index fell again (KSE-100 173,789.31, −0.26% on 4 Dec — corrected 8 Dec from the official close; the DPS market-watch snapshot of 172,840.65 was wrong). Sources: FinHisaab + KseAlert + SmartMoney, 4 Dec 2026.",
  "4 Dec KseAlert UIN % (top-30-by-value only): NATF 89.13%, MEBL 74.06%, HUBC 71.45% (down from 89.26% on 3 Dec), SYS 69.28% (up from 52.93%), FFC 67.98%, OGDC 63.11%, LUCK 60.87%, CNERGY 58.41%, PSO 54.87% (down from 64.22%), MARI 75.22% (up from 43.78% — the sharpest one-day rise). Outside the 30 tickers: POL 97.08%, BAHL 89.99%, UBL 85.75%, FATIMA 82.27% — high delivery, not system tickers. Source: KseAlert, 4 Dec 2026.",
  "7 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI −$1.59M, foreign net sellers again after two buying days. Mutual funds stayed net equity buyers (+$1.49M) for a second consecutive day, the first back-to-back MF equity buying of the window; Banks/DFIs net equity sellers (−$4.61M) for a second day. Individuals bought +$5.50M, their third straight buying day. Foreign buying still concentrated in Power (+$0.43M, third straight day); foreign selling concentrated in Banks (−$1.12M) and Tech (−$0.69M). KSE-100 closed 171,835.65 (−1,953.65, −1.12%) after opening at 168,976.34 (−2.77%) on the Reko Diq attack — the third straight down session. Per the system's rules this is still not a signal — MTD FIPI is +$2.18M but FYTD is −$70.43M. Sources: FinHisaab + KseAlert + SmartMoney, 7 Dec 2026; KSE-100 close via UrduPoint / ARY / Dawn / Profit.",
  "7 Dec KseAlert UIN % (top-30-by-value only): SYS 77.68% (up from 69.28% on 4 Dec), MEBL 71.25%, SAZEW 71.30%, FFC 70.37%, MARI 66.46% (down from 75.22%), CNERGY 63.94%, HUBC 63.39% (down from 71.45%), LUCK 61.51%, PSO 59.98%, OGDC 59.81%. Rolling MA4 (2, 3, 4, 7 Dec): OGDC 65.5 → 62.7 and CNERGY 69.0 → 60.8 have slipped below the 65% scanner gate — both are in the $100K paper fund (OGDC core, CNERGY satellite). SYS improved 63.8 → 65.0, exactly at the gate — a marginal pass within the KseAlert proxy error (±0.5pp). SAZEW 65.4 → 67.2 and FFC 65.2 → 68.3 stay above the gate; LUCK 62.1, PSO 58.5 and PIBTL 64.2 (no print) stay below. Outside the 30 tickers: KEL 85.81% (Strict Avoid), THCCL 82.08%, FATIMA 77.79%. Source: KseAlert, 7 Dec 2026; MA4s computed in ~/workspace/trading/fipi-lipi-uin-2026-12-07.md.",
  "WTL was the most-traded penny on 30 Nov–1 Dec (24.8M and 32.4M shares, 77% and 70% settled) — high delivery, still a trap per the system. Volume and settlement do not override forensics.",
  "The 3–4 day UIN moving average is now live in this build (MA4 per stock, as of 3 Dec 2026). A daily ingest of the NCCPL files would keep it current — that job is not in this build yet.",
  "8 Dec 2026 (NCCPL files landed): FIPI −$0.96M, the third straight foreign net-selling day after +$1.57M / +$2.31M — but the selling size shrank. Mutual funds stayed net equity buyers (+$3.73M) for a third consecutive day, the first three-day MF equity buying streak of the window; individuals bought +$3.40M for a fourth straight day. MTD FIPI still +$1.22M, FYTD −$71.32M. Per the system's rules this is still not a signal — three days of MF buying against a −$71M FYTD hole. KSE-100 closed 171,657.91 (−0.10%), the fourth straight down session. Sources: FinHisaab + KseAlert + SmartMoney, 8 Dec 2026; BMA FIPI/LIPI images for 4/7/8 Dec cross-check the web numbers exactly.",
  "8 Dec NCCPL UIN % (volume): MEBL 83%, MARI 80%, HUBC 76%, ENGROH 78%, CNERGY 81% — but SYS 47%, the lowest SYS print of the window (was 78% on 7 Dec). Rolling MA4 (3, 4, 7, 8 Dec): SYS 65.8 → 61.8 falls below the 65% scanner gate — SYS was held in the $100K paper fund only because its MA4 sat exactly at 65.0; MARI 56.8 → 66.2 passes the gate for the first time and is the nearest gated name not held; SAZEW 65.2 is a marginal pass. OGDC 64.0, CNERGY 64.2, LUCK 61.2, PSO 61.0 and PIBTL 58.2 stay below (all five exited the fund on 7 Dec's close). KEL passes the MA4 at 65.5 but stays Strict Avoid. Source: NCCPL UIN files, 4/7/8 Dec 2026.",
  "NCCPL market totals, 4 / 7 / 8 Dec: 493.2M / 544.8M / 580.9M shares; PKR 67.76B / 70.08B / 51.23B; settled 59.7% / 64.1% / 56.2% by volume and 82.8% / 80.6% / 84.1% by value. 7 Dec is the best settlement-by-volume day of the window (64.1% — first day above 60%) and 8 Dec the best by value (84.1%), so the '46–60% band' in earlier notes no longer holds. Totals include government securities (GHS/GIS), same method as prior days. NDM: 7 Dec 35 deals / PKR 810.1M (GHNI PKR 209.2M largest); 8 Dec 46 deals / PKR 1,598.0M (TBL PKR 313.1M, KEL PKR 204.0M). All NDM rows reconcile price × volume = printed value on both days. Sources: NCCPL UIN/NDM files, 4/7/8 Dec 2026.",
  "KseAlert UIN % now verified against NCCPL a third day: on 8 Dec all shared tickers matched within 0.5pp (SYS 47.00 vs 47, MEBL 83.33 vs 83, HUBC 75.81 vs 76, MARI 80.27 vs 80, OGDC 68.45 vs 68, FFC 69.33 vs 69, LUCK 63.22 vs 63, PSO 64.79 vs 65, NBP 52.41 vs 52, MLCF 58.16 vs 58). KseAlert can be trusted as the next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN files, 8 Dec 2026.",
  "AHL Pakistan Strategy 2027 'Making Headways' (8 Dec 2026, REP-300): Dec-27 KSE-100 target 210,000 (+22% total return), CY27E EPS growth 11.3%, dividend yield 7.2%, P/E 6.6x on CY27E vs 10-year average 7.8x. Policy rate 12% to Jun-27, 11% by Dec-27; Brent ~USD 90/bbl FY27 easing to USD 80 FY28; PKR ~1% depreciation; remittances USD 45.3bn FY27E. M&A: PKR 88bn still pending; ~PKR 24.4bn of tender cash can float back into PSX in CY27; ENGROH buyback up to 60mn shares (~PKR 18bn), 29 Dec 26–22 Jun 27. Sector views: Banks, Fertilizer, E&P, Cement and Inv. Banking all OVERWEIGHT; OMC MARKET WEIGHT. Top picks (7 Dec price → Dec-27 TP): FFC 576→664, ENGROH 300→387, MEBL 547→664, OGDC 297→386, LUCK 415→559, NBP 176→225, PSO 352→594, MLCF 101→130, AKBL 113→149, DGKC 198→242. Alpha: PIBTL (Reko Diq gateway), PTC, GHNI, SLM, SGF. AHL's 7 Dec closing prices match the $100K fund's Day 5 exit prices almost exactly (LUCK 415, OGDC 297, PSO 352, PIBTL 12.72) — the exits were at fair value. Broker targets do not change any verdict: the system buys on its own gates. Source: AHL Pakistan Strategy 2027, Drive folder, 8 Dec 2026.",
  "9 Dec 2026 (NCCPL files landed): FIPI +$0.13M (KseAlert +$129,547) — foreigners small net buyers after three selling days, a pause not a reversal (WTD −$2.39M, FYTD −$71.39M as reported; the FYTD print does not reconcile with 8 Dec's −$71.32M + $0.13M, a $0.20M gap). Mutual funds −$0.06M — the three-day MF equity buying streak ended flat; Banks/DFIs sold equity heavily (−$3.51M), Other Orgs bought +$4.47M, individuals +$1.35M. Foreign buying in Fertilizer (+$0.51M) and Banks (+$0.46M); foreign selling in Power (−$0.61M) and Tech (−$0.36M) — the early-Dec Power buying has fully reversed. Debt column clean on 9 Dec (0.00 for every class). KSE-100 closed 171,935 (+277pts, +0.16%, BMA) — first up session after four down, on volume −18%. Per the system's rules this is still not a signal. Sources: FinHisaab + KseAlert + SmartMoney + BMA FIPI/LIPI image, 9 Dec 2026.",
  "9 Dec NCCPL UIN % (volume): MEBL 87%, ILP 93%, FFC 73%, MARI 71%, HUBC 70%, SAZEW 70% — but CNERGY 42%, AIRLINK 42%, HUMNL 42%, ANL 38% (was 89% on 8 Dec). Rolling MA4 (4, 7, 8, 9 Dec): OGDC 64.0 → 65.0 returns to exactly the 65% scanner gate — a marginal pass; SYS 61.8 → 62.5 stays below; MARI 66.2 → 73.0 strengthens; SAZEW 65.3 marginal pass; KEL 65.5 → 62.0 falls below the gate but stays Strict Avoid; CNERGY 64.2 → 61.3, LUCK 63.3, PSO 60.3, PIBTL 58.5 stay below. Market totals 9 Dec: 504.0M shares / PKR 28.65B, settled 58.0% by volume / 67.7% by value; NDM 44 deals / PKR 1,111.2M (PTC PKR 440.0M, BAPL PKR 290.2M), all rows reconcile. Source: NCCPL UIN/NDM files, 9 Dec 2026.",
  "KseAlert UIN % verified against NCCPL a fourth day: on 9 Dec all shared tickers matched within 0.5pp (UBL 53.06 vs 53, HUBC 70.31 vs 70, PTC 87.80 vs 88, SYS 56.43 vs 56, FFC 73.44 vs 73, MEBL 86.88 vs 87, PSO 60.65 vs 61, OGDC 68.57 vs 69, EFERT 93.82 vs 94, MARI 71.34 vs 71, LUCK 67.48 vs 67). KseAlert remains a reliable next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN file, 9 Dec 2026.",
  "10 Dec 2026 (NCCPL files landed): FIPI +$2.31M (KseAlert +$2,312,012; FinHisaab +$2.28M) — the biggest foreign buying day since 4 Dec and the second straight buying day, bought into a −0.80% down day (KSE-100 170,561, −1,374pts, BMA; fifth down session in six). Foreign Corps +$2.37M (Power/IPPs +$3.02M) vs Overseas −$0.05M (Fertilizer +$1.54M, Power −$2.76M). Mutual funds sold a second straight day (−$2.69M) and Banks/DFIs sold heaviest again (−$3.41M); individuals absorbed it (+$3.21M). WTD −$0.11M, MTD +$3.63M, FYTD −$69.13M as reported. Debt column essentially clean. Per the system's rules (10–30 day cumulative, never 1–2 day prints) two foreign buying days against selling local institutions is still not an accumulation signal. Sources: FinHisaab + KseAlert + SmartMoney + BMA FIPI/LIPI image, 10 Dec 2026.",
  "10 Dec NCCPL UIN % (volume): ASC 98%, ILP 88%, HUBC 86%, HALEON 86%, NATF 84%, MEBL 81%, ATLH 81% — but KEL 38%, UNITY 50%, PSO 52%, CNERGY 53%, PIBTL 54%. Rolling MA4 (7, 8, 9, 10 Dec): OGDC 65.0 → 64.8 falls back below the 65% scanner gate one day after the $100K paper fund re-bought it at reduced size on the exact-gate pass — the pass did not confirm; LUCK 63.3 → 67.0 passes for the first time since 3 Dec and is the nearest gated name not held; SAZEW 65.3 stays a marginal pass; SYS 61.3, CNERGY 60.0, PSO 59.5, PIBTL 56.8 stay below; MARI 71.8, FFC 71.5, HUBC 73.8 pass. Market totals 10 Dec: 508.0M shares / PKR 20.46B, settled 55.8% by volume / 63.4% by value; NDM 22 deals / PKR 283.7M (TREET PKR 74.1M largest), all rows reconcile — quietest NDM day since 2 Dec. Source: NCCPL UIN/NDM files, 10 Dec 2026.",
  "KseAlert UIN % verified against NCCPL a fifth day: on 10 Dec all shared tickers matched within 0.5pp (UBL 65.94 vs 66, HUBC 86.04 vs 86, EFERT 91.19 vs 91, AKBL 95.19 vs 95, OGDC 62.45 vs 62, ENGROH 77.08 vs 77, MARI 70.13 vs 70, PSO 52.32 vs 52, FFC 74.12 vs 74, MEBL 80.66 vs 81, LUCK 76.15 vs 76, SYS 64.37 vs 64, CNERGY 53.10 vs 53). KseAlert remains a reliable next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN file, 10 Dec 2026.",
  "AKD Market View — Technical, 9 Dec 2026 (filed 10 Dec; the 10 Dec-dated sheet describes the 9 Dec session, +277pts to 171,935, RSI 41.53, 50-SMA 171,255): support 171,300 / 170,500 / 169,800, resistance 172,500 / 173,800 / 174,500; RSI 40.30 on 8 Dec. The 10 Dec close (170,561) breached the 171,300 first support and the 50-SMA, sitting just above 170,500 second support — AKD's own frame says a breach extends toward 170,500/169,800. Cautious, accumulate on dips only. Source: AKD Market View — Technical, 9–10 Dec 2026, Drive folder.",
  "UBL / FinCEN (AKD, 3 Dec 2026): US FinCEN proposed special measures on UBL's UAE branches only (7 branches; UAE = 30% of advances, 18% of deposits, 20% of equity, 17% of profit, Dec'25) — proposed, not final, Pakistan operations expressly excluded; AKD placed UBL Under Review. The proposal drove the week to 4 Dec: KSE-100 −2.2% WoW to 173,789, UBL −19.7% WoW dragging 2,665 of the 3,875pts lost (AKD weekly, 4 Dec). Separately UBL took Khushhali Microfinance Bank to 98.62% (rights at PKR 2.00, incl. underwriter take-up; subsidiary from 8 Dec — UBL material disclosure, 9 Dec). UBL is not one of the 30 tickers; noted as the bank-sector overhang behind Banks/DFI equity selling. Sources: AKD FinCEN note 3 Dec, AKD weekly 4 Dec, UBL disclosure 9 Dec 2026.",
  "Cement + rates (AKD, 2–9 Dec 2026): Nov'26 offtakes +2.3% YoY to 4.3mn tons (5-year November high; local +2.8%, exports −1.0% with North exports suspended on the Pak-Afghan border closure; utilisation 61%); AKD Overweight, FY27 local growth ~8% expected. Punjab 6% limestone/clay royalty upheld by the Federal Constitutional Court (4 Dec) — AKD: neutral, already in base case since Aug'24, no pre-Aug-2024 recovery (payables: FCCL PKR 7,608mn, MLCF 4,276mn, DGKC 3,013mn). T-bill auction 9 Dec: SBP raised PKR 972bn vs PKR 950bn target on PKR 2.4tn bids, but cut-offs rose 19/35/22/12bps (1M 11.89%, 3M 12.35%, 6M 12.52%, 12M 12.64%) — yields rising into the 14 Dec MPC at 12% policy rate argues against pricing in a cut. Cotton arrivals +5.8% YoY to 5.4mn bales at 30 Nov (PCGA/AKD, 3 Dec). Sources: AKD cement 2 Dec, royalty 4 Dec, T-bill image 9 Dec, cotton image 3 Dec 2026.",
  "11 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI +$0.07M (KseAlert +$70,214; FinHisaab +$0.07M) — a third straight foreign net-buying day, but faded to flat after +$0.13M / +$2.31M. Overseas Pakistanis +$1.02M vs Foreign Corps −$0.93M; foreign buying back in Power (+$1.26M), Fertilizer buying stopped (+$1.54M on 10 Dec → +$0.01M). Mutual funds turned net equity buyers again (+$0.94M) after two selling days; Banks/DFIs were the heaviest equity sellers a third straight day (−$4.03M); individuals bought a sixth straight day (+$2.12M). WTD −$0.05M, MTD +$3.71M, FYTD −$69.28M as reported. Debt prints small — no phantom-flow day. Per the system's rules (10–30 day cumulative) three buying days totalling ~+$2.5M against a −$69M FYTD hole is still not an accumulation signal. Sources: FinHisaab + KseAlert + SmartMoney, 11 Dec 2026.",
  "11 Dec KseAlert UIN % (top-30-by-value only, provisional until the NCCPL file lands): MARI 79.94%, MEBL 79.53%, SAZEW 78.74%, HUBC 71.61%, OGDC 68.11%, FFC 64.48%, PSO 54.21%, LUCK 49.26% (down from 76% NCCPL on 10 Dec). Provisional MA4 (8, 9, 10 Dec NCCPL + 11 Dec KseAlert): OGDC 66.8 back above the 65% scanner gate, LUCK 63.8 back below it one day after passing, SAZEW 67.2, MEBL 82.6, HUBC 75.9, MARI 75.2, FFC 70.1, PSO 58.1. Official MA4 stays on 10 Dec NCCPL data; no verdict changed on a proxy print. Outside the 30: BAHL 95.32%, SGF 93.53%, EFERT 89.65%, UBL 62.00% (PKR 2.88B delivered, heaviest value). Source: KseAlert, 11 Dec 2026.",
];
