// PSX Copilot — reference material from the learned system.
// Sources: ~/workspace/trading/psx-trading-system.md (12-phase system,
// 6-stage operating system) and ~/workspace/trading/pasted-6-tab-csv.txt
// (Tabs 2, 3, 6). No figures invented.

export interface Ratio {
  name: string;
  formula: string;
  healthy: string;
  sectors: string;
  interpretation: string;
}

/** Tab 6 — 13 ratios, exactly as in the pasted version. */
export const RATIOS: Ratio[] = [
  { name: "Return on Equity (ROE)", formula: "Net Profit / Shareholders' Equity x 100", healthy: "> 20% consistently", sectors: "All sectors (except banks with extreme leverage)", interpretation: "Rate of return on shareholders' invested capital." },
  { name: "Return on Capital Employed (ROCE)", formula: "EBIT / (Total Assets - Current Liabilities) x 100", healthy: "Must exceed SBP Policy Rate", sectors: "Capital-intensive industries (Cement, Steel, Chemicals)", interpretation: "Operational efficiency across all capital (equity + debt)." },
  { name: "Interest Coverage Ratio (ICR)", formula: "EBIT / Finance Cost", healthy: ">= 3.0x (Safe: > 5.0x; Danger: < 1.5x)", sectors: "Debt-financed sectors", interpretation: "Buffer available to pay debt interest charges." },
  { name: "Debt to Equity Ratio", formula: "Total Debt / Shareholders' Equity", healthy: "< 1.0x (or < 0.5x for defensives)", sectors: "All non-financial sectors", interpretation: "Evaluates corporate solvency and structural leverage risk." },
  { name: "Price to Earnings (P/E)", formula: "Market Price per Share / Earnings Per Share (EPS)", healthy: "Sector relative (historical 5-year average)", sectors: "Stable, profitable businesses", interpretation: "Price paid per rupee of profit. Inverted for cyclicals!" },
  { name: "Price to Book (P/B)", formula: "Market Price per Share / Book Value per Share", healthy: "< 1.0x (Discount) / depends on ROE", sectors: "Banks, Financials, Asset-heavy Holding Cos", interpretation: "Compares market valuation against accounting net worth." },
  { name: "PEG Ratio", formula: "P/E Ratio / Annual EPS Growth Rate %", healthy: "< 1.0x = Undervalued; > 2.0x = Overvalued", sectors: "High-growth and Technology sectors", interpretation: "Adjusts standard P/E multiple for expected earnings growth speed." },
  { name: "EV to EBITDA", formula: "Enterprise Value (Market Cap + Debt - Cash) / EBITDA", healthy: "Sector relative (typically < 6.0x - 8.0x)", sectors: "Cement, Steel, Manufacturing", interpretation: "Neutralises capital structure and tax variations across companies." },
  { name: "Free Cash Flow Yield", formula: "Free Cash Flow per Share / Market Price per Share", healthy: "> 8% - 10%", sectors: "Mature cash cows, Fertilizers, IPPs", interpretation: "Cash returned to enterprise relative to market valuation." },
  { name: "Operating Cash Flow to Net Profit", formula: "Operating Cash Flow / Net Profit", healthy: ">= 1.0x", sectors: "All corporate sectors", interpretation: "Verifies accounting profits are fully translating into liquid cash." },
  { name: "Gross Profit Margin", formula: "Gross Profit / Total Revenue x 100", healthy: "Expanding trend over time", sectors: "Manufacturing, FMCG, Pharma", interpretation: "Measures manufacturing efficiency and raw material pricing power." },
  { name: "Degree of Operating Leverage (DOL)", formula: "% Change in Operating Profit / % Change in Sales", healthy: "High DOL = high fixed costs", sectors: "Capital-intensive manufacturing", interpretation: "Reveals how sales growth expands operating earnings." },
  { name: "UIN Settlement Ratio", formula: "(Settled Volume / Total Traded Volume) x 100", healthy: "> 65% - 70% = high delivery conviction", sectors: "All traded equities (PSX / NCCPL)", interpretation: "Separates institutional delivery accumulation from day-trade churn." },
];

export interface PlaybookItem {
  title: string;
  mechanism: string;
  protocol: string;
  trap: string;
}

/** Tab 3 — corporate actions playbook. */
export const CORPORATE_ACTIONS: PlaybookItem[] = [
  {
    title: "Right Issue",
    mechanism: "Cash call from existing shareholders at a discount. TERP = [(Old Shares x Old Price) + (New Shares x Right Price)] / Total Shares. Letters of Right trade ~7-14 trading days.",
    protocol: "Subscribe ONLY if funds drive ROIC > cost of capital AND sponsors subscribe. Otherwise sell the unpaid rights immediately. NEVER ignore a right announcement — rights expire worthless.",
    trap: "Dilutes EPS; often used to plug losses or pay sponsor loans.",
  },
  {
    title: "Share Buyback",
    mechanism: "Company repurchases and cancels its own stock; EPS rises on a reduced share count.",
    protocol: "Participate in value-accretive buybacks funded by cash. Sell immediately during delisting buybacks. Track % actually purchased — don't chase on announcement day.",
    trap: "Delisting buybacks trap remaining retail in illiquid unlisted shares; many announcements are never executed.",
  },
  {
    title: "Bonus Shares",
    mechanism: "Capitalisation of profit reserves into new shares. New shares = existing shares x bonus %.",
    protocol: "Do not treat as 'free money'. Verify if future dividend per share will be maintained on the expanded base.",
    trap: "Taxable (10% filer / 20% non-filer withheld). Does not create cash.",
  },
  {
    title: "Stock Split",
    mechanism: "Sub-division of face value (e.g. Rs 10 to Rs 2). Share count multiplies; price divides proportionately.",
    protocol: "Non-taxable. Do not confuse with growth — verify underlying valuation before buying post-split.",
    trap: "Attracts speculative day traders; increases volatility.",
  },
  {
    title: "IPO",
    mechanism: "Book building (institutions bid floor to cap to set strike price), then retail subscription at strike price.",
    protocol: "Read the prospectus: use of funds, 3-5 yr historical financials, and ensure P/E < sector leader P/E. Ignore oversubscription FOMO.",
    trap: "Hype oversubscription often leads to post-listing crashes; companies often list at peak valuations.",
  },
  {
    title: "Dividends",
    mechanism: "Distribution of earnings in cash. Dividend yield = (Dividend per Share / Price) x 100. Buy at least 2 days before book closure.",
    protocol: "Always reinvest dividends into undervalued compounders (100% reinvestment rule). Price drops on XD date by roughly the dividend — no free lunch.",
    trap: "Debt-funded dividend traps; one-off dividends that are not repeated.",
  },
];

/** Customer advances (float) check — a new analytical lens from the audio lesson.
 *  Source: WhatsApp audio "Customer Advances", Phase 12 Day 6, 2 Dec 2026
 *  (Urdu, 7 min 40 sec; transcribed locally with whisper-small — garbled
 *  passages are marked in the synthesis file, not filled in). This lens does
 *  NOT exist in the written 12-phase system; it is a playbook entry, not a
 *  verdict change. */
export const ADVANCES_CHECK = {
  title: "Customer advances (float) check",
  source: "WhatsApp audio 'Customer Advances', Phase 12 Day 6, 2 Dec 2026 (Urdu)",
  mechanism:
    "Advances from customers = cash paid by customers/dealers before delivery, booked under current liabilities as 'Advances from customers' in the annual report. Three meanings: (1) proven demand — people queue to pay before getting the goods; (2) free, interest-free working capital — money arrives before the product is made, so the company may not need loans; (3) the float can be invested to earn other income.",
  checks: [
    "Advances as % of sales — the higher the advance, the stronger the demand pull.",
    "Quarter-on-quarter trend — a fall in advances is an early warning that demand / product momentum is fading.",
    "Compare across competitors (e.g. Suzuki vs Honda vs Toyota bookings) — whose bookings are growing tells you where demand is moving.",
  ],
  risks: [
    "Rate sensitivity — when interest rates fall, the interest earned on the float falls and earnings drop with it.",
    "Delivery / regulatory risk — advances are still a liability: the goods must be delivered or the money returned. Regulators cap advances (auto booking cap 20%) and can penalise late delivery (Competition Commission inquiry into the auto sector; 60-day delivery rule).",
    "Advances can flatter the balance sheet — a company can pass the debt screens while carrying huge advances that must be delivered or refunded. Treat advances as a separate check, not as evidence of a clean balance sheet.",
    "Tension with the EPS-quality check: float-driven other income is not core earnings. Check core earnings are growing alongside float income, and whether float income collapses when rates fall.",
    "Do not be fooled by a big cash balance alone — cash can disappear.",
  ],
  flag: "The audio's example numbers are illustrative and UNVERIFIED — do NOT present them as data: Indus Motor 'Rs 5bn vs 31bn / 51%' (self-contradictory in the transcript; the speaker says they are examples) and Honda Atlas 'Rs 44bn'. Verify against the annual report before use. Phase-label mismatch: the audio calls this 'Phase 12' but the written system's Phase 12 is corporate actions (dividends, bonus, rights, IPOs, buybacks) — the two Phase 12s need reconciling before this lesson is merged into the system.",
};

export const VALUATION_PLAYBOOK: { sector: string; tool: string; note: string }[] = [
  { sector: "Banks", tool: "P/B + ROE", note: "P/E misleads for banks." },
  { sector: "Cement, steel, heavy debt", tool: "EV / EBITDA and EV per ton", note: "Evaluates enterprise debt burden alongside plants." },
  { sector: "High-growth / tech", tool: "PEG", note: "High P/E can be justified if earnings grow 30-40%+ a year." },
  { sector: "Mature / fertiliser / IPPs", tool: "Dividend yield and FCF yield", note: "Cash returned is the thesis." },
  { sector: "E&P oil & gas", tool: "Reserve-based DCF or NAV", note: "Reserves are the asset." },
  { sector: "Holdings", tool: "Sum-of-the-parts", note: "Apply a holding-company discount." },
  { sector: "Loss-making / turnarounds", tool: "EV / sales or P/B", note: "P/E is useless when earnings are negative." },
  { sector: "Cyclicals", tool: "Inverted P/E", note: "Very low P/E = cycle peak (sell zone); very high / negative P/E = trough (accumulation zone)." },
];

export const SIX_STAGES: { stage: string; title: string; detail: string }[] = [
  { stage: "Stage 1", title: "Portfolio architecture", detail: "100% cash, zero leverage. Core 60-70% — long-term compounders, high ROE, cash-rich, consistent dividend payers, reinvest all dividends, ignore daily noise. Satellite 30-40% — timed cyclicals and verified turnarounds, take profits into strength, never marry a cyclical. Size by liquidity (position <= 15-20% of ADTV)." },
  { stage: "Stage 2", title: "Macro and sector regime", detail: "Falling rates / recovery — overweight cyclicals with high operating leverage at trough earnings. High rates / volatility — defensives and cash in sideways chop. PKR depreciation / inflation — exporters (IT, textiles) and USD-linked models." },
  { stage: "Stage 3", title: "12-minute forensic kill-switch", detail: "6 automatic rejects: bad auditor opinion / restatement / resignation; ICR below 1.5x or debt/assets above 37%; OCF negative 2-3 years or receivables growing far faster than sales; earnings driven by one-offs while core decays; free float below 15% or above 90%, unresolved related-party siphoning; market-cap math that does not make sense." },
  { stage: "Stage 4", title: "Sector-correct valuation and margins", detail: "At least 2 sector ratios, 5-year range and peers, trailing vs forward, ROCE above the interest rate, quarterly margin expansion." },
  { stage: "Stage 5", title: "Precision timing via tape", detail: "Ideal entry = pullback to support + institutional buying (10-15 day cumulative FIPI/LIPI) + high UIN settlement (65%+) + tight spread. Breakout / upper cap + high settlement = hold. Price spiking on low settlement while institutions sell into retail = book profits immediately. Price falling on high settlement + institutional selling = stay in cash." },
  { stage: "Stage 6", title: "Disciplined execution", detail: "Pre-trade plan with thesis, invalidation / stop, profit zone. Never buy '+50% EPS' headlines blindly — run the EPS quality check. Corporate actions per the playbook. IPOs: ignore oversubscription FOMO. Buybacks: only cash-funded, undervalued, cancellation buybacks with verified execution." },
];

export const SHARIAH_SCREEN: { rule: string; limit: string }[] = [
  { rule: "Halal core business", limit: "100% halal operations" },
  { rule: "Interest-bearing debt / total assets", limit: "< 37%" },
  { rule: "Non-compliant investments / total assets", limit: "< 33%" },
  { rule: "Non-compliant income / total revenue", limit: "< 5% (purify that share of dividends)" },
  { rule: "Illiquid assets / total assets", limit: "> 25%" },
  { rule: "Market price vs net liquid assets per share", limit: "Price at or above net liquid assets per share" },
];

/** KSE-100 technical view — AKD Technical Daily, 2 Dec 2026 (REP-019, Kamal Ahmed).
 *  Only levels actually stated in that daily are shown here. */
export const KSE100_TECHNICAL = {
  date: "2 Dec 2026",
  source: "AKD Technical Daily 02-12-26",
  headline: "Faces a bullish trading session",
  close: 177581,
  change: 842,
  changePct: 0.48,
  rsi: 61.54,
  support: [177100, 176500, 176000],
  resistance: [178100, 178800, 179500],
  stance: "Accumulate on dips, risk below support",
  detail:
    "4.1% above its 200-period moving average; trend oscillators bullish for 19 consecutive periods; volume −13% vs the prior session (subdued participation); intraday high +1,037 points.",
  catalyst: "IMF 4th EFF + 3rd RSF Board meeting expected 11 Dec 2026 (AKD Stock Smart weekly, 30 Nov 2026) — the next catalyst.",
  policyRate: "12.00% (Nov 2026; reversed from 10.50% in Jan 2026 — AKD weekly, 30 Nov 2026).",
  priorDay: "27 Nov 2026: close 178,061 (−61), RSI 65.04, support 177,500/176,500/176,000, resistance 178,500/179,100/179,800, volume +36% vs prior session (AKD Technical Daily 27-11-26).",
};

/** Per-ticker support / resistance — AKD Technical Daily, 2 Dec 2026, synopsis
 *  table. Only the 12 app tickers that appear in that table are listed; the
 *  other 18 do not appear in it (ASC appears only in the Sell-on-Strength list). */
export interface TickerLevels {
  close: number;
  chgPct: number;
  s1: number;
  s2: number;
  s3: number;
  pivot: number;
  r1: number;
  r2: number;
  r3: number;
}

export const TICKER_LEVELS: Record<string, TickerLevels> = {
  MEBL: { close: 549.28, chgPct: 0.31, s1: 547.52, s2: 545.77, s3: 543.53, pivot: 549.76, r1: 551.51, r2: 553.75, r3: 555.5 },
  MARI: { close: 725.36, chgPct: 1.01, s1: 719.91, s2: 714.45, s3: 710.41, pivot: 723.95, r1: 729.41, r2: 733.45, r3: 738.91 },
  LUCK: { close: 421.05, chgPct: 0.84, s1: 418.31, s2: 415.57, s3: 413.6, pivot: 420.28, r1: 423.02, r2: 424.99, r3: 427.73 },
  FFC: { close: 578.01, chgPct: 0.49, s1: 574.18, s2: 570.34, s3: 566.44, pivot: 578.08, r1: 581.92, r2: 585.82, r3: 589.66 },
  SYS: { close: 112.18, chgPct: 0.38, s1: 111.8, s2: 111.43, s3: 110.95, pivot: 112.28, r1: 112.65, r2: 113.13, r3: 113.5 },
  OGDC: { close: 308.78, chgPct: 0.3, s1: 307.86, s2: 306.95, s3: 305.88, pivot: 308.93, r1: 309.84, r2: 310.91, r3: 311.82 },
  NML: { close: 133.03, chgPct: 0.63, s1: 132.57, s2: 132.11, s3: 131.7, pivot: 132.98, r1: 133.44, r2: 133.85, r3: 134.31 },
  HUBC: { close: 210.75, chgPct: 0.1, s1: 210.18, s2: 209.62, s3: 208.83, pivot: 210.97, r1: 211.53, r2: 212.32, r3: 212.88 },
  PSO: { close: 356.82, chgPct: -0.47, s1: 355.48, s2: 354.14, s3: 351.88, pivot: 357.74, r1: 359.08, r2: 361.34, r3: 362.68 },
  HUMNL: { close: 8.24, chgPct: 0.73, s1: 8.05, s2: 7.85, s3: 7.71, pivot: 8.19, r1: 8.39, r2: 8.53, r3: 8.73 },
  ASL: { close: 15.59, chgPct: -0.95, s1: 15.44, s2: 15.3, s3: 15.09, pivot: 15.65, r1: 15.79, r2: 16.0, r3: 16.14 },
  WTL: { close: 1.2, chgPct: 1.69, s1: 1.18, s2: 1.16, s3: 1.14, pivot: 1.2, r1: 1.22, r2: 1.24, r3: 1.26 },
};

/** Daily Digest — 10 Dec 2026, from the NCCPL files (10 Dec landed) and the BMA FIPI/LIPI image.
 *  AKD research batch landed late 10 Dec (read 11 Dec): Technical levels 9 Dec,
 *  SYS briefing 7 Dec, UBL FinCEN 3 Dec, cement/royalty, T-bill auction 9 Dec. */
export const DIGEST = {
  date: "10 Dec 2026",
  marketSummary:
    "KSE-100 closed 170,561 (−1,374pts, −0.80%) on 10 Dec 2026 (BMA) — fifth down session in six, closing near its low despite the biggest foreign buying day since 4 Dec, on volume 117mn (−10%) and value USD 42mn (−11%). Market tape (NCCPL, 10 Dec): 508.0M shares, PKR 20.46B traded, settled 55.8% by volume / 63.4% by value. NDM printed PKR 283.7M across 22 deals on 10 Dec — quietest since 2 Dec; largest TREET (PKR 74.1M). Next catalyst: IMF 4th EFF + 3rd RSF Board meeting expected 11 Dec 2026 (AKD weekly, 30 Nov). Policy rate 12.00% (Nov, reversed from 10.50% in Jan). AKD technical frame (9 Dec): support 171,300 / 170,500 / 169,800, resistance 172,500 / 173,800 / 174,500, RSI 41.53, 50-SMA 171,255 — the 10 Dec close breached first support and the 50-SMA. T-bill cut-offs rose 12–35bps on 9 Dec (3M 12.35%) into the 14 Dec MPC.",
  fipiLipi:
    "FIPI + LIPI = 0 — money does not leave the market, shares move from weak to strong hands. Track patient money (mutual funds, banks, insurance) over 10-30 day cumulative windows, never 1-day prints. Index down + institutions buying = strong bottoming. Index up + institutions selling = retail trap. Index up + institutions buying = confirmed uptrend. Foreign selling alone does not decide the market: foreigners sold for 22+ months while KSE-100 rallied from 50,000 to 170,000, because local institutions were buying.",
  fipiLipiNote:
    "Real flows, 10 Dec 2026 (FinHisaab / NCCPL): FIPI 10 Dec +$2.31M (KseAlert: +$2,312,012; FinHisaab +$2.28M), 9 Dec +$0.13M, 8 Dec −$0.96M, 7 Dec −$1.59M; cumulative WTD (7–10 Dec) −$0.11M, MTD (1–10 Dec) +$3.63M, FYTD (1 Jul–10 Dec) −$69.13M as reported. Biggest foreign buying day since 4 Dec, second straight buying day — bought into a falling index. Mutual funds sold a second straight day (−$2.69M) and Banks/DFIs sold heaviest again (−$3.41M); individuals absorbed it (+$3.21M). Debt column essentially clean on 10 Dec — the debt warning covers 11 of the 20 days, not today. Per the system's own rules (10–30 day cumulative), two foreign buying days against selling local institutions is still not a signal. Longer view (AKD, 27 Nov): FIPI CYTD −$666.50M, MTD −$14.99M.",
  movers: [
    { symbol: "MEBL", text: "UIN 81% on 10 Dec (MA4 80.5) — strongest of the held core names on the tape. High UIN alone is never the buy case; the quadrant needs price direction." },
    { symbol: "LUCK", text: "UIN 76% on 10 Dec; MA4 67.0 — passes the 65% scanner gate for the first time since 3 Dec, after exiting the $100K paper fund on 7 Dec's close. Nearest gated name not held; the fund's daily run decides any rotation." },
    { symbol: "OGDC", text: "UIN 62% on 10 Dec; MA4 64.8 — back below the 65% scanner gate one day after the fund re-bought it at reduced size on the exact-65.0 pass. The pass did not confirm; AHL Dec-27 TP 386 does not change the verdict." },
    { symbol: "SYS", text: "UIN 64% on 10 Dec (MA4 61.3) — recovering from the 47% low on 8 Dec but still below the 65% scanner gate. Exited the $100K paper fund on 8 Dec's close. Systems Americas deal (AKD briefing, 7 Dec): 25.3% of Systems West + management control for US$48mn, ~US$100–120mn revenue consolidated from day one (management, 1QCY27 target); AKD reiterates BUY — broker view does not override the gate." },
    { symbol: "HUBC", text: "UIN 86% on 10 Dec (MA4 73.8). AKD SELL TP 196 (Jan 2026, stale) still flags it — verdict unchanged, flag only." },
    { symbol: "CNERGY", text: "UIN 53% on 10 Dec on 16.3M shares; MA4 60.0 and weakening. Heavy volume settling near half is churn, not accumulation." },
    { symbol: "WAVES", text: "86% on 10 Dec and MA4 94.8. Avoid. Proof that the moving average, not one day, is the signal — and that a high MA4 on a Strict Avoid name is still not a buy." },
  ],
  watchItems: [
    { symbol: "ASC", text: "AKD Sell on Strength 7.80 → 7.10 (stop 8.10) in BOTH the 27 Nov and 2 Dec 2026 Technical Dailies (closes 7.78 / 7.64). Consistent with Strict Avoid — noted, not a new verdict." },
    { symbol: "ANL", text: "Court-restructuring deadline 31 Dec 2026 — plant sale bidder delayed to that date. Protocol: speculative event play only; avoid until final legal clearance and debt settlement." },
    { symbol: "TELE", text: "STL right-issue cash call — Telecard must contribute cash to Supernet's right issue. Protocol: subscribe only if proceeds fund high-ROIC expansion AND sponsors subscribe 100%; otherwise sell the unpaid rights. TELE's 96% float already fails the kill-switch." },
    { symbol: "PIBTL", text: "Off-market blocks 9.75M shares at Rs 13.25 on 27 Nov and Rs 13.40 on 30 Nov (IGI Finex, Rs 130.65M). Protocol: NDM is negotiated, not order-book demand — information, not a buy signal." },
    { symbol: "UBL", text: "Not one of the 30 tickers. FinCEN proposed special measures on UBL UAE branches only (AKD, 3 Dec; UAE = 30% of advances, 20% of equity; Pakistan expressly excluded; AKD Under Review) — UBL −19.7% WoW to 4 Dec dragged 2,665pts of the index's 3,875pt weekly fall. UBL also took Khushhali Microfinance to 98.62% (subsidiary 8 Dec, rights PKR 2.00). Earlier: 3 Dec NDM 66 deals, PKR 3.41B — negotiated blocks, not order-book demand." },
    { symbol: "MEHT", text: "Not one of the 30 tickers: 14 NDM rows on 3 Dec (7 paired ready/future legs), 5.16M shares, PKR 791.9M — ready legs at Rs 149.50–150.08 settling 4 Dec, future legs at Rs 156.95 settling 12 Jan 27. Regular-market UIN % the same day was 0.35% — almost all MEHT volume was off-market." },
    { symbol: "ENGROH", text: "AHL Strategy 2027 top pick (Dec-27 TP 387 vs 300 on 7 Dec, +32.6% total return) and the ENGROH buyback window opens 29 Dec 26 (up to 60mn shares, ~PKR 18bn, to 22 Jun 27). UIN 77% on 10 Dec. Broker targets do not change the verdict." },
  ],
};

export const ROADMAP: { phase: string; title: string; items: string[] }[] = [
  {
    phase: "Phase 1 — Analyser (now)",
    title: "Research engine as a web app. No trading, no broker needed.",
    items: [
      "Ticker analyser: full 6-stage report, 0-100 app-derived score, verdict and reasons",
      "Automated 12-minute forensic audit with hard kill-switch rejects",
      "Live lists: 15-stock penny vault + 15 blue-chip watchlist, re-scored on new results and tape",
      "Daily digest: FIPI/LIPI flows, tape signals, corporate-action alerts with the playbook protocol",
      "Portfolio tracker: core 60-70% / satellite 30-40%, ADTV sizing, dividend reinvestment log, zero-leverage guardrail",
    ],
  },
  {
    phase: "Phase 2 — Bot (partner rails)",
    title: "Full auto-trading is NOT buildable standalone today: no public retail trading API at AKD / KTrade (2025-26).",
    items: [
      "Paper-trading mode first: virtual portfolio, same rule set (buy Quadrant-1 tape + passed kill-switch + valuation; sell Quadrant-2/3)",
      "Then live execution through a partner API — StockIntel (multi-broker order routing via 4 SECP-licensed TREC brokers) or pyPSX (REST + WebSocket, free paper key)",
      "User connects their own broker account; PSX Copilot never holds money or shares",
      "Auto-halt on any kill-switch trigger; user-set limits",
    ],
  },
  {
    phase: "Before launch",
    title: "Decisions and checks from the product plan.",
    items: [
      "Licensed PSX data vendor quote — market data is licensed; do not scrape the exchange feed for commercial use without checking terms",
      "SECP advice rules — lawyer's read before launch, and definitely before any auto-trading; positioned as research, not advice",
      "Per-stock UIN settlement availability — confirm NCCPL daily files vs vendor for the 3-4 day moving average",
    ],
  },
];
