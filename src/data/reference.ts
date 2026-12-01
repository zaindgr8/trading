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

/** Daily Digest — 1 Dec 2026, from the real NCCPL files and the system. */
export const DIGEST = {
  date: "1 Dec 2026",
  marketSummary:
    "Market settled 56.7% by volume (PKR 20.26B traded, 514.7M shares), down from 62.2% on 30 Nov (PKR 42.01B). Blue-chip settlement fell across the board (MEBL 78→63, OGDC 84→71, FFC 75→58). NDM was quiet: 23 deals, 10.9M shares, PKR 155.6M, vs 78 deals / PKR 2.95B on 30 Nov.",
  fipiLipi:
    "FIPI + LIPI = 0 — money does not leave the market, shares move from weak to strong hands. Track patient money (mutual funds, banks, insurance) over 10-30 day cumulative windows, never 1-day prints. Index down + institutions buying = strong bottoming. Index up + institutions selling = retail trap. Index up + institutions buying = confirmed uptrend. Foreign selling alone does not decide the market: foreigners sold for 22+ months while KSE-100 rallied from 50,000 to 170,000, because local institutions were buying.",
  fipiLipiNote:
    "Honest limit: cumulative FIPI/LIPI flow totals are NOT in the NCCPL files held for 30 Nov / 1 Dec 2026, so no flow numbers are shown here. The framework above is the system's reading method; the numbers need the daily NCCPL FIPI/LIPI file.",
  movers: [
    { symbol: "CNERGY", text: "UIN 69% → 86% on 10.1M shares — settlement conviction jumped a full day after the market fell. Cyclical turnaround: trade swings, book profits." },
    { symbol: "ATLH", text: "UIN 77% → 93% — highest blue-chip settlement on 1 Dec. Core compounder; no kill-switch flag in the system notes." },
    { symbol: "PIBTL", text: "UIN 91% → 56% (13.7M → 3.4M shares) after the 9.75M-share off-market block at Rs 13.40 on 30 Nov. Turnaround thesis unchanged; entry is on pullbacks, not on one day's tape." },
    { symbol: "KEL", text: "20.0M shares, only 50% settled, plus a 4.18M-share off-market print at Rs 5.97. Heavy trading, half of it churn — and the kill-switch already fails it on debt and 9% float." },
    { symbol: "WAVES / PACE", text: "WAVES 98% and PACE 91% settled on 1 Dec — both Avoid. Proof that high UIN alone is not a buy: the quadrant needs price direction." },
  ],
  watchItems: [
    { symbol: "ANL", text: "Court-restructuring deadline 31 Dec 2026 — plant sale bidder delayed to that date. Protocol: speculative event play only; avoid until final legal clearance and debt settlement." },
    { symbol: "TELE", text: "STL right-issue cash call — Telecard must contribute cash to Supernet's right issue. Protocol: subscribe only if proceeds fund high-ROIC expansion AND sponsors subscribe 100%; otherwise sell the unpaid rights. TELE's 96% float already fails the kill-switch." },
    { symbol: "PIBTL", text: "Off-market block 9.75M shares at Rs 13.40 on 30 Nov (IGI Finex, Rs 130.65M). Protocol: NDM is negotiated, not order-book demand — information, not a buy signal." },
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
