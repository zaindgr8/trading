// PSX Copilot — ticker universe (30 names from the learned system).
// Source: ~/workspace/trading/psx-trading-system.md and
// ~/workspace/trading/pasted-6-tab-csv.txt (authoritative pasted version:
// core 60-70% / satellite 30-40%, ROE > 20% for compounders).
//
// SCORES: the 0-100 score per ticker is THIS APP's own derivation from the
// system's checks (verdict strength, kill-switch, tape, valuation). It is
// NOT a figure from the lessons and NOT a live price. Verdicts and kill
// signals follow the system notes exactly.

export type Verdict =
  | "Accumulate"
  | "Trade"
  | "Monitor"
  | "Avoid"
  | "Strict Avoid";

export type KillStatus = "pass" | "watch" | "fail";

export interface KillCheck {
  label: string;
  status: KillStatus;
  note: string;
}

export interface Ticker {
  symbol: string;
  name: string;
  sector: string;
  group: "blue-chip" | "penny";
  /** core = long-term compounder; satellite = timed cyclical / turnaround */
  sleeve: "core" | "satellite";
  verdict: Verdict;
  classification: string;
  /** App-derived score, 0-100. See header note. */
  score: number;
  thesis: string;
  risks: string[];
  valuationMetric: string;
  entryIdea: string;
  /** Broker/research flag from the research folder — a note, never a verdict
   *  change. Tactical AKD daily calls are 1–3 day technical calls, not
   *  fundamental ratings, and do not override the system's verdict. */
  analystNote?: string;
  killSwitch: KillCheck[];
}

const kill = (
  label: string,
  status: KillStatus,
  note: string,
): KillCheck => ({ label, status, note });

const cleanKill: KillCheck[] = [
  kill("Auditor opinion", "pass", "No adverse / qualified opinion or resignation noted in the system notes."),
  kill("Interest coverage / debt", "pass", "No ICR < 1.5x or debt/assets > 37% flag in the system notes."),
  kill("Operating cash flow", "pass", "No multi-year negative OCF vs positive profit flag in the system notes."),
  kill("Earnings quality", "pass", "No one-off / revaluation-driven earnings flag in the system notes."),
  kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
  kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
];

export const TICKERS: Ticker[] = [
  // ---- Blue-chip watchlist (Tab 5) — core ----
  {
    symbol: "MEBL", name: "Meezan Bank", sector: "Islamic Banking", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Core compounder",
    score: 86,
    thesis: "Undisputed Islamic banking leader; massive low-cost CASA deposit base; ~32% ROE compounder.",
    risks: ["Rate-cut cycle compresses banking spreads", "Credit cycle risk"],
    valuationMetric: "P/B ratio + ROE (5-year average)",
    entryIdea: "Buy during rate-cut banking selloffs; accumulate for permanent compounding.",
    killSwitch: cleanKill,
  },
  {
    symbol: "MARI", name: "Mari Petroleum", sector: "Oil & Gas Exploration", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Core compounder",
    score: 84,
    thesis: "Lowest operational finding cost; massive gas reserves; high exploration success rate; USD revenue hedge.",
    risks: ["Gas pricing / policy changes", "Exploration dry holes"],
    valuationMetric: "Reserve-based DCF / NAV",
    entryIdea: "Accumulate on dips; reinvest massive regular bonus / cash distributions.",
    killSwitch: cleanKill,
  },
  {
    symbol: "LUCK", name: "Lucky Cement", sector: "Cement / Conglomerate", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Core anchor",
    score: 82,
    thesis: "Unlevered fortress balance sheet; international power, chemicals, auto (Kia/Samsung) and mobile investments.",
    risks: ["Cement cycle downturn", "Energy costs"],
    valuationMetric: "EV / EBITDA + sum-of-the-parts",
    entryIdea: "Core portfolio anchor. Buy when cyclical cement valuations drop.",
    killSwitch: cleanKill,
  },
  {
    symbol: "FFC", name: "Fauji Fertilizer Company", sector: "Fertilizer", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Defensive anchor",
    score: 84,
    thesis: "Massive domestic market share; predictable cash generation; subsidised sovereign gas pricing; high dividend payout.",
    risks: ["Gas price / subsidy policy", "Urea demand softness"],
    valuationMetric: "Dividend yield & free-cash-flow yield",
    entryIdea: "Prime defensive anchor. Buy when yield expands during market pullbacks.",
    killSwitch: cleanKill,
  },
  {
    symbol: "SYS", name: "Systems Limited", sector: "Technology", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Growth anchor",
    score: 80,
    thesis: "Pakistan's premier IT exporter; global Tier-1 enterprise clients; high ROE; pure USD revenue hedge. Systems Americas acquisition (AKD briefing, 7 Dec 2026): 25.3% of Systems West + management control for US$48mn, consolidating ~US$100–120mn revenue / US$12–15mn EBITDA from day one (management figures, 1QCY27 target, subject to approvals); stake can rise to 49% at a locked US$142mn valuation.",
    risks: ["Global tech spending slowdown", "PKR stabilisation reduces translation gains", "Systems West: 74.7% held by Visionet shareholders (NCI), regulatory approvals pending"],
    valuationMetric: "PEG ratio (< 1.2x)",
    entryIdea: "Growth anchor. Accumulate when global tech spending slows or rupee stabilises temporarily.",
    analystNote: "AKD reiterates BUY (7 Dec 2026 briefing takeaways) on IT exports, margin optimisation and MENA presence. Broker view only — verdict and the 65% UIN MA4 gate (61.3 on 10 Dec, below) still govern.",
    killSwitch: cleanKill,
  },
  {
    symbol: "OGDC", name: "Oil & Gas Development Co", sector: "Oil & Gas Exploration", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Deep value",
    score: 78,
    thesis: "Pakistan's largest exploration reserves; debt-free; massive cash generation masked by circular debt.",
    risks: ["Circular debt pile-up", "Oil price falls"],
    valuationMetric: "P/E & dividend yield",
    entryIdea: "Deep value asset. Buy when circular debt headlines cause market panics.",
    killSwitch: cleanKill,
  },
  {
    symbol: "ATLH", name: "Atlas Honda", sector: "Automobile Assembler", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Core compounder",
    score: 78,
    thesis: "Uncontested two-wheeler market dominance; debt-free; cash-rich; brand loyalty ensures steady pricing power.",
    risks: ["Purchasing-power contraction", "Import / input cost inflation"],
    valuationMetric: "P/E & dividend yield",
    entryIdea: "Buy at start of economic recovery cycles as purchasing power rebounds.",
    killSwitch: cleanKill,
  },
  {
    symbol: "NML", name: "Nishat Mills", sector: "Textile Composite", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Value / SOTP",
    score: 72,
    thesis: "Pakistan's largest composite textile exporter; highly diversified portfolio in power, banking and cement.",
    risks: ["Textile export contraction", "Energy costs"],
    valuationMetric: "Sum-of-the-parts / breakup value",
    entryIdea: "Buy at deep discounts to book value during textile export contractions.",
    analystNote:
      "Mixed evidence — do not present the AKD target as current without the caveat: AKD BUY, Dec-2026 TP 318 (AKD weekly, 9 Jan 2026; AKD Textile, 3 Feb 2026) sits alongside 2QFY26E earnings −73% YoY (EPS Rs 2.5) on lower dividend income from power associates, and FY26 NPAT −9% YoY to Rs 5.5bn (EPS Rs 15.6), gross margin 9.8%, final dividend Rs 2.0/sh (AKD weekly, 30 Nov 2026). JS Global: NML is a potential MSCI FM upgrade candidate (free-float mcap US$102mn / total mcap US$228mn). Verdict unchanged.",
    killSwitch: cleanKill,
  },
  {
    symbol: "NATF", name: "National Foods", sector: "Food & Personal Care", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Defensive compounder",
    score: 76,
    thesis: "Leading packaged food brand; expanding international ethnic diaspora exports; high pricing power.",
    risks: ["Input cost inflation", "Consumer down-trading"],
    valuationMetric: "P/E & ROCE",
    entryIdea: "Defensive compounder. Buy during consumer inflation dips.",
    killSwitch: cleanKill,
  },
  {
    symbol: "HUBC", name: "Hub Power Company", sector: "Power Generation", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "High-yield income",
    score: 76,
    thesis: "Largest private IPP; critical energy infrastructure; expanding into mining and EV ventures (BYD partnership).",
    risks: ["IPP contract renegotiation", "Circular debt"],
    valuationMetric: "Dividend yield & free-cash-flow yield",
    entryIdea: "High-yield cash cow. Buy for income stream; monitor IPP contract renegotiations.",
    analystNote:
      "Analyst flag — NOT a verdict change: AKD rates HUBC SELL, Dec-2026 TP 196 (AKD Stock Smart weekly, 9 Jan 2026, price then Rs 233) — the only SELL among AKD's covered app tickers. That call is from Jan 2026 and nothing later in the research folder updates it, so the system verdict is unchanged until fresher evidence arrives. AKD's Jan–Feb tactical daily calls were 1–3 day technical BUYs and do not override the SELL rating. Close Rs 210.75 on 2 Dec 2026 (AKD Technical Daily 02-12-26).",
    killSwitch: cleanKill,
  },
  {
    symbol: "ILP", name: "Interloop Limited", sector: "Textile Composite", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Export champion",
    score: 74,
    thesis: "World-class hosiery exporter; LEED certified plants; multi-year client ties (Nike, Adidas); expanding denim / apparel.",
    risks: ["Expansion capex execution", "Export demand swings"],
    valuationMetric: "P/E & revenue growth",
    entryIdea: "Core export champion. Accumulate during expansion capex cycles.",
    killSwitch: cleanKill,
  },
  {
    symbol: "PSO", name: "Pakistan State Oil", sector: "Oil Marketing Company", group: "blue-chip",
    sleeve: "satellite", verdict: "Trade", classification: "Turnaround trade",
    score: 68,
    thesis: "Dominant OMC market share (>50%); national fuel infrastructure and storage monopoly.",
    risks: ["Circular debt unwind is the whole thesis — no unwind, no upside", "Receivables pile-up"],
    valuationMetric: "P/B & circular debt unwind",
    entryIdea: "Trade turnarounds. Massive upside unlocked only when circular debt is settled.",
    killSwitch: cleanKill,
  },
  {
    symbol: "HALEON", name: "Haleon Pakistan", sector: "Consumer Health", group: "blue-chip",
    sleeve: "core", verdict: "Accumulate", classification: "Defensive anchor",
    score: 78,
    thesis: "Global multinational OTC pharma brands (Panadol, Sensodyne); unmatched brand equity and pricing power.",
    risks: ["Regulatory pricing pressure", "Currency-driven input costs"],
    valuationMetric: "P/E & operating margins",
    entryIdea: "Defensive healthcare anchor. Impervious to economic recessions.",
    killSwitch: cleanKill,
  },
  {
    symbol: "SAZEW", name: "Sazgar Engineering", sector: "Automobile / EV", group: "blue-chip",
    sleeve: "satellite", verdict: "Trade", classification: "Momentum / growth cyclical",
    score: 70,
    thesis: "Pioneer in local hybrid / EV assembly (GWM Haval partnership); explosive earnings and margin growth.",
    risks: ["Auto policy changes", "Momentum reverses fast — cyclical, not core"],
    valuationMetric: "Forward P/E & order backlog",
    entryIdea: "Momentum / growth cyclical. Trade with auto policy and hybrid vehicle adoption.",
    killSwitch: cleanKill,
  },
  {
    symbol: "AIRLINK", name: "Air Link Communication", sector: "Technology / Mobile", group: "blue-chip",
    sleeve: "satellite", verdict: "Monitor", classification: "Growth play",
    score: 68,
    thesis: "Leading smartphone assembler and national distributor (Xiaomi, Tecno, iPhone partnership).",
    risks: ["Working capital and OCF conversion must be watched", "Import policy swings"],
    valuationMetric: "P/E & cash flow conversion",
    entryIdea: "Growth play. Must monitor working capital and OCF conversion.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "No ICR flag in the system notes."),
      kill("Operating cash flow", "watch", "Working capital and OCF conversion are the watch item for this name."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },

  // ---- Penny stock vault (Tab 4) — satellite ----
  {
    symbol: "PIBTL", name: "Pakistan International Bulk Terminal", sector: "Transport / Port Infrastructure", group: "penny",
    sleeve: "satellite", verdict: "Accumulate", classification: "Legitimate Turnaround",
    score: 62,
    thesis: "30-year BOT concession at Port Qasim; USD-linked coal / cement bulk terminal; Reko Diq export gateway ($150M RDMC capex). Profit turnaround Rs 3.37B.",
    risks: ["Reko Diq / Balochistan delays (gateway 2028)", "Coal import policy", "No dividends yet", "High historical debt"],
    valuationMetric: "EV / sales or P/B (turnaround — P/E misleading)",
    entryIdea: "Accumulate on pullbacks. Solid long-term fundamental asset.",
    analystNote:
      "Positive flag — NOT a verdict change: most frequent tactical BUY name in AKD's 2026 dailies (BUY calls on 6 and 30 Jan; 2, 13, 16, 17, 18, 19 and 20 Feb; 18 May; 12 Jun), and JS Global names PIBTL as the Reko Diq port handler (port handling awarded to PIBTL; Reko Diq beneficiary). Also a top weekly laggard, −2.9% WoW (AKD weekly, 30 Nov 2026), and UIN settlement fell 91% → 56% → 49% → 61% across 30 Nov–3 Dec, then 53% → 58% → 62% → 54% across 7/8/9/10 Dec (MA4 56.8, below the 65% scanner gate). AHL names PIBTL an alpha stock in Strategy 2027 (8 Dec): Reko Diq gateway, RDMC ~USD 140mn dedicated infrastructure, PKR 419mn advance received. The folder gives no fundamental rating — do not upgrade on this alone.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "watch", "High historical debt — watch ICR against the 1.5x reject line."),
      kill("Operating cash flow", "pass", "Profit turnaround; no multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "Turnaround is operational, not revaluation-driven, per the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "ASL", name: "Aisha Steel Mills", sector: "Engineering / Steel", group: "penny",
    sleeve: "satellite", verdict: "Trade", classification: "Cyclical Recovery Play",
    score: 58,
    thesis: "Cold-rolled and galvanised coils for auto / appliances; tariff protection (anti-dumping duties on China); export capability. Arif Habib backing.",
    risks: ["High balance sheet debt", "PKR depreciation / imported hot-rolled coil prices", "Cyclical auto demand", "Strong rival, convertible preference shares"],
    valuationMetric: "EV / EBITDA + EV / ton (cyclical — use inverted P/E)",
    entryIdea: "Trade cycles. Buy when auto / appliance demand accelerates and rates drop.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "watch", "High balance sheet debt — ICR is the swing factor."),
      kill("Operating cash flow", "pass", "No multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "CNERGY", name: "Cnergyico PK", sector: "Refinery", group: "penny",
    sleeve: "satellite", verdict: "Trade", classification: "Cyclical Turnaround",
    score: 55,
    thesis: "Pakistan's largest refining capacity (150k bpd); dedicated Single Point Mooring port; brownfield policy upgrades. Returned to profit.",
    risks: ["Massive share dilution (5B+ shares)", "Furnace oil phase-out taxes", "Complex offshore holding structure", "Zero dividends", "Policy / tax shifts"],
    valuationMetric: "EV / EBITDA (cyclical — use inverted P/E)",
    entryIdea: "Trade swings. Ride operational / policy waves; book profits aggressively into spikes.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "No ICR flag in the system notes."),
      kill("Operating cash flow", "pass", "Returned to profit; no multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "watch", "5B+ shares — market-cap math must be checked on every entry."),
    ],
  },
  {
    symbol: "HUMNL", name: "Hum Network", sector: "Technology & Communication", group: "penny",
    sleeve: "satellite", verdict: "Monitor", classification: "Economy-Linked Media Play",
    score: 52,
    thesis: "Leading entertainment content brands (Hum TV, Masala TV, Ten Sports); international broadcast network; asset-rich.",
    risks: ["Non-Shariah", "Ad revenues tied to GDP growth", "Media disruption from YouTube / digital platforms"],
    valuationMetric: "P/E (consolidated) — check consolidated earnings, not standalone",
    entryIdea: "Monitor consolidated earnings. Viable for trade only during economic / advertising booms.",
    analystNote:
      "Most frequent tactical SELL name in AKD's 2026 dailies — SELL calls on 6, 21, 22, 23 and 27 Jan; 10 Feb; 18, 19, 25 and 29 May; 2, 3, 8 and 12 Jun (targets mostly 10.10–13.60). Price fell from ~Rs 13.97 (6 Jan) to Rs 8.24 (2 Dec 2026). Consistent with the Monitor stance — noted, not a new verdict.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "No ICR flag in the system notes."),
      kill("Operating cash flow", "pass", "No multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "watch", "Check consolidated vs standalone earnings before any entry."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "GGGL", name: "Ghani Global Glass", sector: "Pharma Glass Packaging", group: "penny",
    sleeve: "satellite", verdict: "Accumulate", classification: "Decent Compounder",
    score: 60,
    thesis: "Market leader in neutral pharma glass tubing, ampoules and vials; 80+ institutional pharma clients; exports; Shariah-compliant.",
    risks: ["High P/E", "Weak dividends", "Frequent raises / capital dilution", "Family management concentration"],
    valuationMetric: "PEG / P/E vs 5-year history (avoid buying at elevated P/E)",
    entryIdea: "Selective accumulation. Legitimate business; avoid buying at elevated P/E multiples.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "No ICR flag in the system notes."),
      kill("Operating cash flow", "pass", "No multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "ANL", name: "Azgard Nine", sector: "Textile Composite", group: "penny",
    sleeve: "satellite", verdict: "Avoid", classification: "Court-Restructuring Bet",
    score: 38,
    thesis: "Massive industrial denim footprint (Rs 40B+ sales vs ~Rs 5B market cap); high operating leverage; export-oriented. Cheap P/E ~6.",
    risks: ["Longest court-supervised debt restructuring in PSX history", "Plant sale bidder delayed to 31 Dec 2026", "Zero dividends"],
    valuationMetric: "P/E ~6 looks cheap — verify it is trough earnings, not a value trap",
    entryIdea: "Speculative event play. Avoid until final legal clearance and debt settlement.",
    killSwitch: [
      kill("Auditor opinion", "watch", "Court-supervised restructuring — contingencies dominate the notes."),
      kill("Interest coverage / debt", "watch", "Debt restructuring in progress — ICR must be re-checked on settlement."),
      kill("Operating cash flow", "pass", "No multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "Sales vs market cap is the bull case, not a red flag."),
    ],
  },
  {
    symbol: "PACE", name: "Pace (Pakistan)", sector: "Real Estate / Property Development", group: "penny",
    sleeve: "satellite", verdict: "Monitor", classification: "Event-Driven Asset Play",
    score: 45,
    thesis: "First listed real estate company; Pace Circle mega-project integration; positive book value (+Rs 5.53). Debt halved.",
    risks: ["Negative working capital (-Rs 2.36B)", "Real estate project delays", "Pace Circle merger swap ratio dilution risk", "2022 fire unresolved, family disputes"],
    valuationMetric: "P/B vs book value — only after the swap ratio is disclosed",
    entryIdea: "Wait for swap ratio. Do not buy until merger dilution terms are fully disclosed.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "watch", "Negative working capital is a liquidity strain flag."),
      kill("Operating cash flow", "pass", "No multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "TELE", name: "Telecard Limited", sector: "Technology & Communication", group: "penny",
    sleeve: "satellite", verdict: "Avoid", classification: "High-Risk Restructuring",
    score: 35,
    thesis: "61.7% ownership in Supernet Technology (STL); enterprise tech and connectivity integration. Market cap below its STL stake value; returning to profit.",
    risks: ["96% free float — sponsors have no skin in the game", "Extreme P/E (~94x)", "Cash needed for STL right issue"],
    valuationMetric: "SOTP — value the STL stake, then apply the holding discount",
    entryIdea: "Avoid / wait & watch. Supernet asset is positive, but parent holding structure is weak.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "No ICR flag in the system notes."),
      kill("Operating cash flow", "pass", "Returning to profit; no multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "fail", "96% free float — above the 90% reject line. No sponsor skin in the game."),
      kill("Market-cap sanity", "pass", "Market cap below STL stake value is the bull case, not a red flag."),
    ],
  },
  {
    symbol: "KEL", name: "K-Electric", sector: "Power Generation & Distribution", group: "penny",
    sleeve: "satellite", verdict: "Avoid", classification: "Asset Gem / Structural Trap",
    score: 30,
    thesis: "Vertically integrated power utility monopoly in Karachi; approved NEPRA multi-year investment tariff; Shariah; returning to profit.",
    risks: ["27.6B shares (market-cap math cap)", "Rs 267B debt", "Failed Shanghai Electric acquisition", "Chronic circular debt", "Lawsuits", "Zero dividend", "9% free float"],
    valuationMetric: "EV / EBITDA — but the structure, not the multiple, is the problem",
    entryIdea: "Trap for retail. Avoid long-term holding until ownership litigation is legally resolved.",
    killSwitch: [
      kill("Auditor opinion", "watch", "Ownership litigation and contingencies dominate the notes."),
      kill("Interest coverage / debt", "fail", "Rs 267B debt — ICR is the binding constraint."),
      kill("Operating cash flow", "pass", "Returning to profit; no multi-year negative OCF flag in the system notes."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "fail", "9% free float — below the 15% reject line. Liquidity trap."),
      kill("Market-cap sanity", "fail", "27.6B shares caps the upside math — a Rs 10 target is mathematically absurd."),
    ],
  },
  {
    symbol: "WAVES", name: "Waves Corporation", sector: "Consumer Goods / Holding", group: "penny",
    sleeve: "satellite", verdict: "Avoid", classification: "Debt Trap",
    score: 15,
    thesis: "175-year brand legacy in refrigerators / appliances; valuable real estate development assets.",
    risks: ["Debt 3x market cap", "Negative operating cash flow", "70% retail float"],
    valuationMetric: "EV / EBITDA is meaningless under this debt load — the balance sheet is the verdict",
    entryIdea: "Avoid. Crushing debt load negates operational brand value.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "fail", "Debt 3x market cap — cannot service debt from operations."),
      kill("Operating cash flow", "fail", "Negative operating cash flow."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "70% float is inside the band — but it is retail float, not sponsor skin."),
      kill("Market-cap sanity", "fail", "Debt exceeds market cap 3x — the equity math does not work."),
    ],
  },
  {
    symbol: "WAVESAPP", name: "Waves Home Appliances", sector: "Consumer Electronics", group: "penny",
    sleeve: "satellite", verdict: "Avoid", classification: "Dilution Trap",
    score: 12,
    thesis: "Operational manufacturing arm; benefits from summer seasonality and lower interest rate cycles.",
    risks: ["Rs 7.1B debt vs Rs 1 crore cash", "56% right issue used to repay parent loan", "Non-Shariah"],
    valuationMetric: "Do not value on P/E — value the debt first",
    entryIdea: "Avoid. Severe debt service and equity dilution eliminate upside.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "fail", "Rs 7.1B debt vs Rs 1 crore cash."),
      kill("Operating cash flow", "watch", "Seasonal manufacturing cash flow — verify against the debt load."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "fail", "56% right issue to repay a parent loan is dilution, not growth capital."),
    ],
  },
  {
    symbol: "UNITY", name: "Unity Foods", sector: "Food & Personal Care", group: "penny",
    sleeve: "satellite", verdict: "Strict Avoid", classification: "Active Governance Fraud",
    score: 5,
    thesis: "Established consumer staples (Sunridge Flour, Dastak Oil); high-volume national distribution network.",
    risks: ["FIA FIR filed", "Rs 44B accounting discrepancy", "Misappropriation of right issue proceeds", "CEO / CFO resigned", "Wilmar $150M write-off"],
    valuationMetric: "No valuation applies — governance failure overrides every multiple",
    entryIdea: "Strict avoid / exit. Do not touch regardless of price until clean forensic audit.",
    killSwitch: [
      kill("Auditor opinion", "fail", "Active criminal investigation — FIA FIR, Rs 44B accounting gap."),
      kill("Interest coverage / debt", "pass", "Debt is not the binding issue — governance is."),
      kill("Operating cash flow", "fail", "Right issue proceeds misappropriated — cash flow cannot be trusted."),
      kill("Earnings quality", "fail", "Rs 44B accounting discrepancy — earnings are unverifiable."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "fail", "Any price is wrong until a clean forensic audit exists."),
    ],
  },
  {
    symbol: "ASC", name: "Al Shaheer Corporation", sector: "Food & Personal Care", group: "penny",
    sleeve: "satellite", verdict: "Strict Avoid", classification: "Capital Destruction Trap",
    score: 8,
    thesis: "Meat One retail brand; commercial meat export infrastructure; institutional supplier to fast-food chains.",
    risks: ["Burned Rs 39 crore operational cost to make Rs 19 crore revenue", "97% free float via endless rights", "Blocked suspicious takeover", "Non-Shariah despite halal meat"],
    valuationMetric: "No valuation applies — the business destroys capital",
    entryIdea: "Strict avoid. Pure speculative instrument with chronic cash burn.",
    analystNote:
      "AKD Sell on Strength 7.80 → 7.10 (stop 8.10) in BOTH the 27 Nov and 2 Dec 2026 Technical Dailies (closes 7.78 / 7.64) — the only app ticker in either day's call lists on 2 Dec. Consistent with Strict Avoid — noted, not a new verdict.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "fail", "Chronic cash burn — the model cannot service capital."),
      kill("Operating cash flow", "fail", "Spent Rs 39 crore to make Rs 19 crore."),
      kill("Earnings quality", "fail", "Revenue exists, profit does not — the economics are broken."),
      kill("Free float 15-90%", "fail", "97% free float — above the 90% reject line."),
      kill("Market-cap sanity", "pass", "No market-cap math flag in the system notes."),
    ],
  },
  {
    symbol: "FNEL", name: "First National Equities", sector: "Financial Services / Brokerage", group: "penny",
    sleeve: "satellite", verdict: "Strict Avoid", classification: "Speculative Shell",
    score: 10,
    thesis: "Restored broker licence under trading-only category.",
    risks: ["Only 6 full-time employees", "Non-Shariah", "Balance sheet distorted by real estate revaluations", "Zero dividends"],
    valuationMetric: "No valuation applies — no operating business to value",
    entryIdea: "Strict avoid. Pure speculative gambling vehicle with no fundamental investment thesis.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "pass", "Debt is not the binding issue — there is no business."),
      kill("Operating cash flow", "fail", "No operating business generating cash — 6 employees."),
      kill("Earnings quality", "fail", "Balance sheet distorted by real estate revaluations."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "fail", "A shell with revaluation gains is not a business."),
    ],
  },
  {
    symbol: "WTL", name: "WorldCall Telecom", sector: "Technology & Communication", group: "penny",
    sleeve: "satellite", verdict: "Strict Avoid", classification: "Retail Churn Trap",
    score: 12,
    thesis: "Fibre-optic network assets; dark fibre infrastructure.",
    risks: ["Legacy business model obsolete", "Rs 5.35B debt", "5 billion issued shares (Rs 10 price target is mathematically absurd)"],
    valuationMetric: "No valuation applies — the share count breaks the math",
    entryIdea: "Strict avoid. Broker commission engine driven by unsubstantiated retail rumours.",
    killSwitch: [
      kill("Auditor opinion", "pass", "No adverse opinion noted in the system notes."),
      kill("Interest coverage / debt", "fail", "Rs 5.35B debt on an obsolete business model."),
      kill("Operating cash flow", "fail", "Obsolete core — no cash-generating business left."),
      kill("Earnings quality", "pass", "No one-off-driven earnings flag in the system notes."),
      kill("Free float 15-90%", "pass", "No extreme float flag in the system notes."),
      kill("Market-cap sanity", "fail", "5B shares — a Rs 10 target implies an absurd market cap."),
    ],
  },
];

export const BLUE_CHIPS = TICKERS.filter((t) => t.group === "blue-chip");
export const PENNY_VAULT = TICKERS.filter((t) => t.group === "penny");

export function getTicker(symbol: string): Ticker | undefined {
  return TICKERS.find((t) => t.symbol === symbol.toUpperCase());
}

export function killSwitchFailed(t: Ticker): KillCheck[] {
  return t.killSwitch.filter((k) => k.status === "fail");
}

export function killSwitchPassed(t: Ticker): boolean {
  return killSwitchFailed(t).length === 0;
}
