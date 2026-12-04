// PSX Copilot — real NCCPL tape data, 13 Nov – 2 Dec 2026 (14 trading days),
// plus web-source FIPI/LIPI and KseAlert UIN % for 3 Dec 2026 (no NCCPL
// file for 3 Dec in the Drive folder yet — see UIN_KSEALERT_3DEC).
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
// UIN % = settled volume / trade volume x 100. This is a DAILY snapshot,
// published ~5 PM — it is NOT real-time. The system judges the 3–4 day
// moving average (MA4), not one day: single-day swings of 20–35pp are common
// (PIBTL 91% → 56% → 49% across 30 Nov–2 Dec; PACE 21% on 25 Nov → 91% on
// 1 Dec; KEL 76% on 30 Nov → 50% on 1 Dec → 46% on 2 Dec).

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
];

/** UIN % (volume) per system stock, 13 Nov – 2 Dec 2026, in TAPE_DATES order. */
export interface UinSeries {
  /** UIN % (volume) per day, 13 Nov → 2 Dec 2026 (14 values). */
  series: number[];
  /** Mean UIN % over the last 4 trading days (27 Nov, 30 Nov, 1 Dec, 2 Dec). */
  ma4: number;
  /** Mean UIN % over the last 3 trading days (30 Nov, 1 Dec, 2 Dec). */
  ma3: number;
  /** Mean UIN % over all 14 days. */
  windowMean: number;
  /** 2 Dec minus 13 Nov, percentage points. */
  chg: number;
}

export const UIN: Record<string, UinSeries> = {
  MEBL: { series: [69, 72, 74, 75, 77, 75, 72, 80, 82, 75, 91, 78, 63, 64], ma4: 74.0, ma3: 68.3, windowMean: 74.8, chg: -5 },
  MARI: { series: [36, 42, 48, 46, 41, 46, 46, 50, 53, 62, 64, 66, 54, 63], ma4: 61.8, ma3: 61.0, windowMean: 51.2, chg: 27 },
  LUCK: { series: [41, 49, 51, 59, 52, 39, 51, 55, 68, 76, 81, 67, 59, 67], ma4: 68.5, ma3: 64.3, windowMean: 58.2, chg: 26 },
  FFC: { series: [68, 82, 74, 69, 52, 59, 69, 72, 71, 67, 85, 75, 58, 69], ma4: 71.8, ma3: 67.3, windowMean: 69.3, chg: 1 },
  SYS: { series: [68, 77, 77, 74, 81, 85, 73, 61, 69, 74, 74, 77, 73, 60], ma4: 71.0, ma3: 70.0, windowMean: 73.1, chg: -8 },
  OGDC: { series: [46, 60, 62, 59, 68, 49, 70, 70, 52, 70, 71, 84, 71, 63], ma4: 72.2, ma3: 72.7, windowMean: 63.9, chg: 17 },
  ATLH: { series: [86, 75, 68, 92, 95, 71, 89, 96, 93, 100, 88, 77, 93, 98], ma4: 89.0, ma3: 89.3, windowMean: 87.2, chg: 12 },
  NML: { series: [62, 50, 55, 74, 50, 52, 64, 39, 69, 53, 61, 74, 51, 53], ma4: 59.8, ma3: 59.3, windowMean: 57.6, chg: -9 },
  NATF: { series: [79, 79, 76, 89, 93, 91, 85, 73, 73, 74, 76, 89, 79, 89], ma4: 83.2, ma3: 85.7, windowMean: 81.8, chg: 10 },
  HUBC: { series: [62, 59, 53, 74, 62, 70, 51, 53, 62, 72, 70, 75, 72, 74], ma4: 72.8, ma3: 73.7, windowMean: 64.9, chg: 12 },
  ILP: { series: [67, 78, 72, 87, 83, 92, 84, 90, 82, 71, 83, 81, 86, 91], ma4: 85.2, ma3: 86.0, windowMean: 81.9, chg: 24 },
  PSO: { series: [42, 55, 52, 57, 60, 49, 57, 55, 58, 47, 68, 74, 69, 55], ma4: 66.5, ma3: 66.0, windowMean: 57.0, chg: 13 },
  HALEON: { series: [73, 74, 75, 75, 91, 90, 74, 90, 83, 92, 94, 84, 75, 86], ma4: 84.8, ma3: 81.7, windowMean: 82.6, chg: 13 },
  SAZEW: { series: [69, 67, 57, 63, 65, 78, 56, 62, 73, 70, 71, 66, 64, 58], ma4: 64.8, ma3: 62.7, windowMean: 65.6, chg: -11 },
  AIRLINK: { series: [59, 78, 55, 57, 71, 63, 55, 55, 58, 54, 68, 60, 61, 67], ma4: 64.0, ma3: 62.7, windowMean: 61.5, chg: 8 },
  PIBTL: { series: [65, 41, 58, 52, 63, 50, 52, 59, 62, 62, 80, 91, 56, 49], ma4: 69.0, ma3: 65.3, windowMean: 60.0, chg: -16 },
  ASL: { series: [80, 75, 86, 82, 70, 87, 87, 77, 86, 80, 85, 68, 77, 74], ma4: 76.0, ma3: 73.0, windowMean: 79.6, chg: -6 },
  CNERGY: { series: [56, 65, 61, 51, 52, 67, 67, 54, 56, 49, 71, 69, 86, 67], ma4: 73.2, ma3: 74.0, windowMean: 62.2, chg: 11 },
  HUMNL: { series: [85, 41, 73, 70, 70, 55, 34, 50, 45, 70, 55, 62, 54, 73], ma4: 61.0, ma3: 63.0, windowMean: 59.8, chg: -12 },
  GGGL: { series: [100, 97, 90, 100, 97, 98, 80, 68, 52, 86, 89, 77, 62, 95], ma4: 80.8, ma3: 78.0, windowMean: 85.1, chg: -5 },
  ANL: { series: [63, 94, 98, 100, 88, 85, 33, 70, 90, 76, 68, 93, 89, 49], ma4: 74.8, ma3: 77.0, windowMean: 78.3, chg: -14 },
  PACE: { series: [63, 67, 64, 52, 71, 84, 36, 80, 21, 55, 79, 61, 91, 77], ma4: 77.0, ma3: 76.3, windowMean: 64.4, chg: 14 },
  TELE: { series: [57, 59, 45, 54, 41, 45, 34, 53, 67, 58, 60, 72, 72, 92], ma4: 74.0, ma3: 78.7, windowMean: 57.8, chg: 35 },
  KEL: { series: [55, 52, 50, 52, 29, 13, 50, 51, 55, 66, 45, 76, 50, 46], ma4: 54.2, ma3: 57.3, windowMean: 49.3, chg: -9 },
  WAVES: { series: [69, 79, 62, 82, 88, 92, 73, 70, 93, 4, 3, 79, 98, 89], ma4: 67.2, ma3: 88.7, windowMean: 70.1, chg: 20 },
  WAVESAPP: { series: [87, 73, 84, 83, 85, 78, 46, 51, 92, 89, 84, 82, 92, 90], ma4: 87.0, ma3: 88.0, windowMean: 79.7, chg: 3 },
  UNITY: { series: [63, 37, 59, 61, 48, 59, 71, 66, 63, 49, 90, 75, 77, 53], ma4: 73.8, ma3: 68.3, windowMean: 62.2, chg: -10 },
  ASC: { series: [87, 70, 88, 90, 90, 98, 78, 85, 94, 67, 79, 80, 86, 97], ma4: 85.5, ma3: 87.7, windowMean: 84.9, chg: 10 },
  FNEL: { series: [73, 78, 72, 67, 65, 57, 81, 64, 82, 77, 85, 86, 81, 67], ma4: 79.8, ma3: 78.0, windowMean: 73.9, chg: -6 },
  WTL: { series: [56, 57, 57, 70, 50, 50, 69, 65, 58, 67, 70, 77, 70, 75], ma4: 73.0, ma3: 74.0, windowMean: 63.6, chg: 19 },
};

/** Latest UIN % (volume) in the series — 2 Dec 2026. */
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
 *  EFERT, top-30-by-value only. No 3 Dec NCCPL file is in the Drive folder
 *  yet, so there is no same-day NCCPL comparison; the 2 Dec table above
 *  shows KseAlert tracking NCCPL within ~0.4pp on all 8 shared tickers.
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

/** Daily FIPI net flow (USD mn), 13 Nov – 3 Dec 2026, in TAPE_DATES order
 *  plus 3 Dec. Source: BMA Capital daily investor-flow tables (NCCPL data),
 *  via ~/workspace/trading/images-audio-synthesis-2026-12-02.md; 3 Dec from
 *  KseAlert (+$1,567,977) — FinHisaab prints +$1.54M, SmartMoney +$1.57M.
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
];

/** Cumulative FIPI flows as reported by FinHisaab (NCCPL), 3 Dec 2026.
 *  The 3 Dec daily print is KseAlert's: +$1,567,977 (FinHisaab +$1.54M).
 *  Note: the four rounded daily prints (30 Nov −4.09, 1 Dec −0.54,
 *  2 Dec +0.46, 3 Dec +1.57) sum to −$2.60M, while FinHisaab reports
 *  WTD −$2.56M — the cumulative is quoted as reported, from unrounded
 *  daily figures; do not "fix" it by re-summing. */
export const FIPI_CUMULATIVE = {
  source: "FinHisaab / NCCPL, 3 Dec 2026",
  day3Dec: "+$1.57M (KseAlert: +$1,567,977; FinHisaab: +$1.54M)",
  day2Dec: "+$0.45M (KseAlert: +$461,436)",
  dec1: "−$0.54M",
  nov30: "−$4.09M",
  wtd30NovTo3Dec: "−$2.56M",
  mtd1To3Dec: "+$1.46M",
  fytd1JulTo3Dec: "−$71.04M",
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
 *  column. On 8 of the 15 days (20, 23, 24, 26, 30 Nov; 1, 2, 3 Dec) the headline
 *  Banks/DFIs and Mutual Funds prints are dominated by Debt, not equity:
 *  20 Nov Mutual Funds +124.06 was entirely debt (+124.08); 23 Nov Banks/DFIs
 *  +107.44 was debt +106.43; 30 Nov Banks/DFIs +65.02 was debt +64.71; 2 Dec
 *  Mutual Funds −41.33 was debt −32.68 (equity ≈ −8.65, still the heaviest MF
 *  equity selling day of the window); 3 Dec Banks/DFIs debt +33.09 vs equity
 *  −3.53, Mutual Funds debt −34.55 vs equity −16.43 (SmartMoney). Use the
 *  EQUITY column only — the Debt column creates phantom institutional flows.
 *  Source: BMA tables, via the images-audio synthesis, 2 Dec 2026;
 *  3 Dec debt split: SmartMoney, 3 Dec 2026. */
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
    note: "Big negotiated block the same day its UIN settlement was 91% — then 56% on 1 Dec and 49% on 2 Dec.",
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
  "30 Nov 2026 totals CORRECTED vs the earlier 2-day file: 660.9M shares / PKR 43.06B / 59.8% settled by volume (was 635.1M / PKR 42.01B / 62.2%). The old file excluded FLYNG and IMS, whose UIN % prints as '-'. Per-ticker figures for 30 Nov are unchanged. Source: NCCPL UIN file, 30 Nov 2026.",
  "High UIN % alone is NOT a buy. On 1 Dec WAVES settled 98% and on 27 Nov UNITY settled 89.76% — both Avoid / Strict Avoid. The quadrant needs price direction, which the NCCPL files do not carry. High settlement + price up = accumulation; high settlement + price down = distribution.",
  "Judge the 3–4 day moving average, not one day. Highest MA4 as of 2 Dec: ATLH 89.0, WAVESAPP 87.0, ASC 85.5, HALEON 84.8, NATF 83.2. Lowest MA4: KEL 54.2, NML 59.8, HUMNL 61.0, MARI 61.8. Blue chips on MA4 are mostly in/above the 65–70% high-conviction band; NML is the exception.",
  "Market settlement by volume stayed in a 46–60% band all window; no day cleared 65%. Best day 30 Nov (59.8% corrected); worst 20 Nov (46.3%, on the biggest value day, PKR 72.57B — the hollowest day of the window). Settled % by value ran 54.5–82.6%: big-ticket stocks settle more.",
  "Wildest single-stock swings: WAVES settled 93% on 25 Nov, then 4% on 26 Nov and 3% on 27 Nov (35.6M shares, only ~1.05M settled) — the same 27 Nov its NDM printed 13.8M-share legs twice — then back to 79% / 98% / 89%. TELE is the steadiest climber: 34% on 23 Nov to 92% on 2 Dec. As printed in the NCCPL PDFs.",
  "NDM was heaviest at month-end: 27 Nov (PKR 1.65B) and 30 Nov (PKR 2.95B) together are ~55% of the window's printed NDM value; 2 Dec was the quietest (15 deals, PKR 193.5M). WAVES / PIBTL / KEL dominate ticker NDM — all negotiated-block flow, not order-book demand.",
  "25 Nov NDM file is internally inconsistent: in its Client-to-Client section, printed Traded Value does not equal Price x Volume for 26 of 43 deals (e.g. PSO 5,200,000 sh @ Rs 357.00 printed as Rs 8,925,000, when Price x Volume = Rs 1,856.4M). All 25 Nov NDM figures are as printed; treat that day's NDM values as unreliable and use price/volume only.",
  "FIPI/LIPI: use the EQUITY column only — the Debt column creates phantom institutional flows (see the debt warning above). Mutual funds were net equity sellers on most days of the window (notably −$8.36M on 18 Nov, −$8.65M on 2 Dec, −$16.14M on 3 Dec — the heaviest of the window); individuals were net buyers almost every day. Per the system's own rules (index down + institutions selling = no bottoming; 10–30 day cumulative, never 1-day prints), the window shows no institutional-accumulation signal — retail absorbing institutional/foreign supply in a sideways market. Sources: BMA tables + AKD flows sheet, 13 Nov–2 Dec 2026; FinHisaab, 3 Dec 2026.",
  "3 Dec 2026 (web sources — no NCCPL file in the Drive folder yet): FIPI +$1.57M, the first foreign net-buying day since 18 Nov and the biggest since 13 Nov (+$0.65M). Individuals bought +$15.81M, the biggest single-day individual print of the window; mutual funds sold −$16.14M equity, the heaviest MF equity selling of the window. Foreign buying concentrated in Power (+$1.46M). Per the system's rules this is still one day, not a signal — FYTD FIPI is −$71.04M. Sources: FinHisaab + KseAlert + SmartMoney, 3 Dec 2026.",
  "KseAlert UIN % now verified against NCCPL: on 2 Dec all 8 shared tickers matched within 0.4pp (FFC 68.61 vs 69, MEBL 63.95 vs 64, HUBC 74.16 vs 74, LUCK 67.07 vs 67, OGDC 63.38 vs 63, SYS 59.55 vs 60, PSO 54.73 vs 55, MARI 63.40 vs 63). KseAlert can be trusted as the next-day UIN read until the NCCPL file lands. Source: KseAlert vs NCCPL UIN files, 2 Dec 2026.",
  "3 Dec KseAlert UIN % (top-30-by-value only): HUBC 89.26% (up from 74.16% on 2 Dec), MEBL 79.40% (up from 63.95%), FFC 66.29%, OGDC 65.38%, SAZEW 69.57%, PSO 64.22%, LUCK 59.24% (down from 67.07%), SYS 52.93%, MARI 43.78% (down from 63.40% — the sharpest one-day fall among the blue chips). Outside the 30 tickers: POL 96.37%, CHCC 94.84%, PAKT 94.42%, UBL 86.48%, BAHL 85.00% — high delivery, not system tickers, and delivery alone is not a buy. Source: KseAlert, 3 Dec 2026.",
  "WTL was the most-traded penny on 30 Nov–1 Dec (24.8M and 32.4M shares, 77% and 70% settled) — high delivery, still a trap per the system. Volume and settlement do not override forensics.",
  "The 3–4 day UIN moving average is now live in this build (MA4 per stock, as of 2 Dec 2026). A daily ingest of the NCCPL files would keep it current — that job is not in this build yet.",
];
