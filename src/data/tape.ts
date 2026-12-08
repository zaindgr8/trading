// PSX Copilot — real NCCPL tape data, 13 Nov – 3 Dec 2026 (15 trading days),
// plus web-source FIPI/LIPI for 4 Dec 2026 and KseAlert UIN % for 4 Dec 2026
// (no 4 Dec NCCPL file in the Drive folder yet — see UIN_KSEALERT_4DEC).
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
];

/** UIN % (volume) per system stock, 13 Nov – 3 Dec 2026, in TAPE_DATES order. */
export interface UinSeries {
  /** UIN % (volume) per day, 13 Nov → 3 Dec 2026 (15 values). */
  series: number[];
  /** Mean UIN % over the last 4 trading days (30 Nov, 1 Dec, 2 Dec, 3 Dec). */
  ma4: number;
  /** Mean UIN % over the last 3 trading days (1 Dec, 2 Dec, 3 Dec). */
  ma3: number;
  /** Mean UIN % over all 15 days. */
  windowMean: number;
  /** 3 Dec minus 13 Nov, percentage points. */
  chg: number;
}

export const UIN: Record<string, UinSeries> = {
  MEBL: { series: [69, 72, 74, 75, 77, 75, 72, 80, 82, 75, 91, 78, 63, 64, 79], ma4: 71.0, ma3: 68.7, windowMean: 75.1, chg: 10 },
  MARI: { series: [36, 42, 48, 46, 41, 46, 46, 50, 53, 62, 64, 66, 54, 63, 44], ma4: 56.8, ma3: 53.7, windowMean: 50.7, chg: 8 },
  LUCK: { series: [41, 49, 51, 59, 52, 39, 51, 55, 68, 76, 81, 67, 59, 67, 59], ma4: 63.0, ma3: 61.7, windowMean: 58.3, chg: 18 },
  FFC: { series: [68, 82, 74, 69, 52, 59, 69, 72, 71, 67, 85, 75, 58, 69, 66], ma4: 67.0, ma3: 64.3, windowMean: 69.1, chg: -2 },
  SYS: { series: [68, 77, 77, 74, 81, 85, 73, 61, 69, 74, 74, 77, 73, 60, 53], ma4: 65.8, ma3: 62.0, windowMean: 71.7, chg: -15 },
  OGDC: { series: [46, 60, 62, 59, 68, 49, 70, 70, 52, 70, 71, 84, 71, 63, 65], ma4: 70.8, ma3: 66.3, windowMean: 64.0, chg: 19 },
  ATLH: { series: [86, 75, 68, 92, 95, 71, 89, 96, 93, 100, 88, 77, 93, 98, 96], ma4: 91.0, ma3: 95.7, windowMean: 87.8, chg: 10 },
  NML: { series: [62, 50, 55, 74, 50, 52, 64, 39, 69, 53, 61, 74, 51, 53, 64], ma4: 60.5, ma3: 56.0, windowMean: 58.1, chg: 2 },
  NATF: { series: [79, 79, 76, 89, 93, 91, 85, 73, 73, 74, 76, 89, 79, 89, 80], ma4: 84.2, ma3: 82.7, windowMean: 81.7, chg: 1 },
  HUBC: { series: [62, 59, 53, 74, 62, 70, 51, 53, 62, 72, 70, 75, 72, 74, 89], ma4: 77.5, ma3: 78.3, windowMean: 66.5, chg: 27 },
  ILP: { series: [67, 78, 72, 87, 83, 92, 84, 90, 82, 71, 83, 81, 86, 91, 88], ma4: 86.5, ma3: 88.3, windowMean: 82.3, chg: 21 },
  PSO: { series: [42, 55, 52, 57, 60, 49, 57, 55, 58, 47, 68, 74, 69, 55, 64], ma4: 65.5, ma3: 62.7, windowMean: 57.5, chg: 22 },
  HALEON: { series: [73, 74, 75, 75, 91, 90, 74, 90, 83, 92, 94, 84, 75, 86, 77], ma4: 80.5, ma3: 79.3, windowMean: 82.2, chg: 4 },
  SAZEW: { series: [69, 67, 57, 63, 65, 78, 56, 62, 73, 70, 71, 66, 64, 58, 70], ma4: 64.5, ma3: 64.0, windowMean: 65.9, chg: 1 },
  AIRLINK: { series: [59, 78, 55, 57, 71, 63, 55, 55, 58, 54, 68, 60, 61, 67, 52], ma4: 60.0, ma3: 60.0, windowMean: 60.9, chg: -7 },
  PIBTL: { series: [65, 41, 58, 52, 63, 50, 52, 59, 62, 62, 80, 91, 56, 49, 61], ma4: 64.2, ma3: 55.3, windowMean: 60.1, chg: -4 },
  ASL: { series: [80, 75, 86, 82, 70, 87, 87, 77, 86, 80, 85, 68, 77, 74, 78], ma4: 74.2, ma3: 76.3, windowMean: 79.5, chg: -2 },
  CNERGY: { series: [56, 65, 61, 51, 52, 67, 67, 54, 56, 49, 71, 69, 86, 67, 54], ma4: 69.0, ma3: 69.0, windowMean: 61.7, chg: -2 },
  HUMNL: { series: [85, 41, 73, 70, 70, 55, 34, 50, 45, 70, 55, 62, 54, 73, 59], ma4: 62.0, ma3: 62.0, windowMean: 59.7, chg: -26 },
  GGGL: { series: [100, 97, 90, 100, 97, 98, 80, 68, 52, 86, 89, 77, 62, 95, 59], ma4: 73.2, ma3: 72.0, windowMean: 83.3, chg: -41 },
  ANL: { series: [63, 94, 98, 100, 88, 85, 33, 70, 90, 76, 68, 93, 89, 49, 95], ma4: 81.5, ma3: 77.7, windowMean: 79.4, chg: 32 },
  PACE: { series: [63, 67, 64, 52, 71, 84, 36, 80, 21, 55, 79, 61, 91, 77, 80], ma4: 77.2, ma3: 82.7, windowMean: 65.4, chg: 17 },
  TELE: { series: [57, 59, 45, 54, 41, 45, 34, 53, 67, 58, 60, 72, 72, 92, 61], ma4: 74.2, ma3: 75.0, windowMean: 58.0, chg: 4 },
  KEL: { series: [55, 52, 50, 52, 29, 13, 50, 51, 55, 66, 45, 76, 50, 46, 59], ma4: 57.8, ma3: 51.7, windowMean: 49.9, chg: 4 },
  WAVES: { series: [69, 79, 62, 82, 88, 92, 73, 70, 93, 4, 3, 79, 98, 89, 94], ma4: 90.0, ma3: 93.7, windowMean: 71.7, chg: 25 },
  WAVESAPP: { series: [87, 73, 84, 83, 85, 78, 46, 51, 92, 89, 84, 82, 92, 90, 86], ma4: 87.5, ma3: 89.3, windowMean: 80.1, chg: -1 },
  UNITY: { series: [63, 37, 59, 61, 48, 59, 71, 66, 63, 49, 90, 75, 77, 53, 56], ma4: 65.2, ma3: 62.0, windowMean: 61.8, chg: -7 },
  ASC: { series: [87, 70, 88, 90, 90, 98, 78, 85, 94, 67, 79, 80, 86, 97, 89], ma4: 88.0, ma3: 90.7, windowMean: 85.2, chg: 2 },
  FNEL: { series: [73, 78, 72, 67, 65, 57, 81, 64, 82, 77, 85, 86, 81, 67, 79], ma4: 78.2, ma3: 75.7, windowMean: 74.3, chg: 6 },
  WTL: { series: [56, 57, 57, 70, 50, 50, 69, 65, 58, 67, 70, 77, 70, 75, 72], ma4: 73.5, ma3: 72.3, windowMean: 64.2, chg: 16 },
};

/** Latest UIN % (volume) in the series — 3 Dec 2026. */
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

/** Daily FIPI net flow (USD mn), 13 Nov – 7 Dec 2026, in TAPE_DATES order
 *  plus 3–4 and 7 Dec. Source: BMA Capital daily investor-flow tables (NCCPL data),
 *  via ~/workspace/trading/images-audio-synthesis-2026-12-02.md; 3 Dec from
 *  KseAlert (+$1,567,977) — FinHisaab prints +$1.54M, SmartMoney +$1.57M;
 *  4 Dec from KseAlert (+$2,310,414) — FinHisaab +$2.27M, SmartMoney +$2.31M;
 *  7 Dec from KseAlert (−$1,585,615) — FinHisaab −$1.56M, SmartMoney −$1.59M.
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
];

/** Cumulative FIPI flows as reported by FinHisaab (NCCPL), 7 Dec 2026.
 *  The 7 Dec daily print is KseAlert's: −$1,585,615 (FinHisaab −$1.56M).
 *  Note: the five rounded daily prints (1 Dec −0.54, 2 Dec +0.46,
 *  3 Dec +1.57, 4 Dec +2.31, 7 Dec −1.59) sum to +$2.21M vs FinHisaab's
 *  reported MTD +$2.18M — a $0.03M gap, the same rounding pattern seen on
 *  30 Nov / 3 Dec. Cumulatives are quoted as reported, not re-summed. */
export const FIPI_CUMULATIVE = {
  source: "FinHisaab / NCCPL, 7 Dec 2026",
  day7Dec: "−$1.59M (KseAlert: −$1,585,615; FinHisaab: −$1.56M)",
  day4Dec: "+$2.31M (KseAlert: +$2,310,414; FinHisaab: +$2.27M)",
  day3Dec: "+$1.57M (KseAlert: +$1,567,977; FinHisaab: +$1.54M)",
  day2Dec: "+$0.45M (KseAlert: +$461,436)",
  dec1: "−$0.54M",
  nov30: "−$4.09M",
  wtd7Dec: "−$1.56M",
  mtd1To7Dec: "+$2.18M",
  fytd1JulTo7Dec: "−$70.43M",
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
 *  column. On 10 of the 17 days (20, 23, 24, 26, 30 Nov; 1, 2, 3, 4, 7 Dec) the headline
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
  "Market settlement by volume stayed in a 46–60% band all window; no day cleared 65%. Best days 30 Nov and 3 Dec (both 59.8%); 3 Dec was also the lowest-volume day of the window (469.3M shares) — a big-ticket session, not broad participation. Worst 20 Nov (46.3%, on the biggest value day, PKR 72.57B — the hollowest day of the window). Settled % by value ran 54.5–82.6%: big-ticket stocks settle more.",
  "Wildest single-stock swings: WAVES settled 93% on 25 Nov, then 4% on 26 Nov and 3% on 27 Nov (35.6M shares, only ~1.05M settled) — the same 27 Nov its NDM printed 13.8M-share legs twice — then back to 79% / 98% / 89% / 94% (3 Dec). TELE is the steadiest climber: 34% on 23 Nov to 92% on 2 Dec, then 61% on 3 Dec. As printed in the NCCPL PDFs.",
  "NDM was heaviest on 3 Dec (PKR 4.42B, 95 deals — 28% of the window's printed NDM value, 77% of it UBL); 27 Nov (PKR 1.65B) and 30 Nov (PKR 2.95B) together are another 29%. 2 Dec was the quietest (15 deals, PKR 193.5M). UBL / MEHT dominate the 3 Dec file but neither is one of the 30 tickers. WAVES / PIBTL / KEL dominate ticker NDM over the window — all negotiated-block flow, not order-book demand.",
  "25 Nov NDM file is internally inconsistent: in its Client-to-Client section, printed Traded Value does not equal Price x Volume for 26 of 43 deals (e.g. PSO 5,200,000 sh @ Rs 357.00 printed as Rs 8,925,000, when Price x Volume = Rs 1,856.4M). All 25 Nov NDM figures are as printed; treat that day's NDM values as unreliable and use price/volume only.",
  "FIPI/LIPI: use the EQUITY column only — the Debt column creates phantom institutional flows (see the debt warning above). Mutual funds were net equity sellers on most days of the window (notably −$8.36M on 18 Nov, −$8.65M on 2 Dec, −$16.14M on 3 Dec — the heaviest of the window), then turned net equity buyers on 4 Dec (+$3.81M, the biggest MF equity buying day of the window); individuals were net buyers almost every day. Per the system's own rules (index down + institutions selling = no bottoming; 10–30 day cumulative, never 1-day prints), the window shows no institutional-accumulation signal — retail absorbing institutional/foreign supply in a sideways market. Sources: BMA tables + AKD flows sheet, 13 Nov–2 Dec 2026; FinHisaab, 4 Dec 2026.",
  "3 Dec 2026 (NCCPL file landed 5 Dec): market 469.3M shares / PKR 39.16B, settled 59.8% by volume — joint-best of the window, on its lowest-volume day. NDM printed PKR 4.42B (95 deals), 77% of it UBL. FIPI +$1.57M, the first foreign net-buying day since 18 Nov and the biggest since 13 Nov (+$0.65M). Individuals bought +$15.81M (BMA: +$16.13M), the biggest single-day individual print of the window; mutual funds sold −$16.14M equity, the heaviest MF equity selling of the window. Foreign buying concentrated in Power (+$1.46M). Per the system's rules this is still one day, not a signal — FYTD FIPI was −$71.04M. Sources: NCCPL UIN/NDM files + BMA FIPI/LIPI image, 3 Dec 2026.",
  "KseAlert UIN % now verified against NCCPL: on 2 Dec all 8 shared tickers matched within 0.4pp (FFC 68.61 vs 69, MEBL 63.95 vs 64, HUBC 74.16 vs 74, LUCK 67.07 vs 67, OGDC 63.38 vs 63, SYS 59.55 vs 60, PSO 54.73 vs 55, MARI 63.40 vs 63). On 3 Dec all 10 shared tickers matched within 0.5pp (MEBL 79.40 vs 79, HUBC 89.26 vs 89, EFERT 64.91 vs 65, OGDC 65.38 vs 65, LUCK 59.24 vs 59, FFC 66.29 vs 66, PSO 64.22 vs 64, SYS 52.93 vs 53, MARI 43.78 vs 44, SAZEW 69.57 vs 70). KseAlert can be trusted as the next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN files, 2–3 Dec 2026.",
  "3 Dec KseAlert UIN % (top-30-by-value only): HUBC 89.26% (up from 74.16% on 2 Dec), MEBL 79.40% (up from 63.95%), FFC 66.29%, OGDC 65.38%, SAZEW 69.57%, PSO 64.22%, LUCK 59.24% (down from 67.07%), SYS 52.93%, MARI 43.78% (down from 63.40% — the sharpest one-day fall among the blue chips). Outside the 30 tickers: POL 96.37%, CHCC 94.84%, PAKT 94.42%, UBL 86.48%, BAHL 85.00% — high delivery, not system tickers, and delivery alone is not a buy. Source: KseAlert, 3 Dec 2026.",
  "4 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI +$2.31M, the second consecutive foreign net-buying day. Mutual funds turned net equity buyers (+$3.81M, the biggest MF equity buying day of the window); Banks/DFIs net sellers (−$9.34M) after +$29.55M on 3 Dec. Foreign buying again concentrated in Power (+$1.44M). Per the system's rules this is still two days, not a signal — FYTD FIPI is −$68.77M and the index fell again (KSE-100 173,789.31, −0.26% on 4 Dec — corrected 8 Dec from the official close; the DPS market-watch snapshot of 172,840.65 was wrong). Sources: FinHisaab + KseAlert + SmartMoney, 4 Dec 2026.",
  "4 Dec KseAlert UIN % (top-30-by-value only): NATF 89.13%, MEBL 74.06%, HUBC 71.45% (down from 89.26% on 3 Dec), SYS 69.28% (up from 52.93%), FFC 67.98%, OGDC 63.11%, LUCK 60.87%, CNERGY 58.41%, PSO 54.87% (down from 64.22%), MARI 75.22% (up from 43.78% — the sharpest one-day rise). Outside the 30 tickers: POL 97.08%, BAHL 89.99%, UBL 85.75%, FATIMA 82.27% — high delivery, not system tickers. Source: KseAlert, 4 Dec 2026.",
  "7 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI −$1.59M, foreign net sellers again after two buying days. Mutual funds stayed net equity buyers (+$1.49M) for a second consecutive day, the first back-to-back MF equity buying of the window; Banks/DFIs net equity sellers (−$4.61M) for a second day. Individuals bought +$5.50M, their third straight buying day. Foreign buying still concentrated in Power (+$0.43M, third straight day); foreign selling concentrated in Banks (−$1.12M) and Tech (−$0.69M). KSE-100 closed 171,835.65 (−1,953.65, −1.12%) after opening at 168,976.34 (−2.77%) on the Reko Diq attack — the third straight down session. Per the system's rules this is still not a signal — MTD FIPI is +$2.18M but FYTD is −$70.43M. Sources: FinHisaab + KseAlert + SmartMoney, 7 Dec 2026; KSE-100 close via UrduPoint / ARY / Dawn / Profit.",
  "7 Dec KseAlert UIN % (top-30-by-value only): SYS 77.68% (up from 69.28% on 4 Dec), MEBL 71.25%, SAZEW 71.30%, FFC 70.37%, MARI 66.46% (down from 75.22%), CNERGY 63.94%, HUBC 63.39% (down from 71.45%), LUCK 61.51%, PSO 59.98%, OGDC 59.81%. Rolling MA4 (2, 3, 4, 7 Dec): OGDC 65.5 → 62.7 and CNERGY 69.0 → 60.8 have slipped below the 65% scanner gate — both are in the $100K paper fund (OGDC core, CNERGY satellite). SYS improved 63.8 → 65.0, exactly at the gate — a marginal pass within the KseAlert proxy error (±0.5pp). SAZEW 65.4 → 67.2 and FFC 65.2 → 68.3 stay above the gate; LUCK 62.1, PSO 58.5 and PIBTL 64.2 (no print) stay below. Outside the 30 tickers: KEL 85.81% (Strict Avoid), THCCL 82.08%, FATIMA 77.79%. Source: KseAlert, 7 Dec 2026; MA4s computed in ~/workspace/trading/fipi-lipi-uin-2026-12-07.md.",
  "WTL was the most-traded penny on 30 Nov–1 Dec (24.8M and 32.4M shares, 77% and 70% settled) — high delivery, still a trap per the system. Volume and settlement do not override forensics.",
  "The 3–4 day UIN moving average is now live in this build (MA4 per stock, as of 3 Dec 2026). A daily ingest of the NCCPL files would keep it current — that job is not in this build yet.",
];
