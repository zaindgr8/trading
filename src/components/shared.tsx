"use client";

export const DISCLAIMER =
  "Research, not advice. PSX Copilot is a research and education tool built on a learned 12-phase system. It is not a licensed investment adviser, not a recommendation, and no returns are guaranteed. Scores are this app's own derivation from the system's checks — not figures from the lessons and not live prices.";
export interface LiveQuote {
  symbol: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePct: number | null;
  volume: number | null;
  valueTraded: number | null;
  timestamp: string | null;
  status: "ok" | "unavailable";
}
export interface LiveData {
  fetchedAt: string;
  source: string;
  delayed: boolean;
  quotes: LiveQuote[];
  indices: { indexId: string; value: number; change: number | null; timestamp: string | null }[];
}
export const VERDICT_DOT: Record<string, string> = {
  Accumulate: "bg-emerald-600",
  Trade: "bg-amber-500",
  Monitor: "bg-sky-600",
  Avoid: "bg-orange-500",
  "Strict Avoid": "bg-red-600",
};

/** Verdict as quiet text with a small status dot — one colour per verdict, no coloured pill. */
export function VerdictPill({ verdict }: { verdict: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-stone-50 px-2 py-0.5 text-xs font-medium text-stone-800">
      <span className={`h-1.5 w-1.5 rounded-lg ${VERDICT_DOT[verdict] ?? "bg-stone-400"}`} aria-hidden />
      {verdict}
    </span>
  );
}
export const VERDICT_BLURB: Record<string, string> = {
  Accumulate: "Worth building a position in — on pullbacks, with the kill-switch passed.",
  Trade: "A timing play, not a core holding — buy the cycle, book profits into strength.",
  Monitor: "Not a buy yet — watch the trigger named in the thesis before acting.",
  Avoid: "Stay away for now — the risks or the structure outweigh the story.",
  "Strict Avoid": "Do not touch at any price until the red flags are cleared.",
};

/** Circular score gauge — the 0–100 app-derived score, made glanceable. */
export function ScoreRing({ score, verdict }: { score: number; verdict: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;
  const color =
    verdict === "Strict Avoid" || verdict === "Avoid"
      ? "#dc2626"
      : verdict === "Monitor"
        ? "#0284c7"
        : verdict === "Trade"
          ? "#d97706"
          : "#0b6b4f";
  return (
    <div className="flex items-center gap-4">
      <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`System score ${score} out of 100`}>
        <circle cx="44" cy="44" r={r} fill="none" stroke="#e7dfd2" strokeWidth="8" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          transform="rotate(-90 44 44)"
        />
        <text x="44" y="41" textAnchor="middle" fontSize="20" fontWeight="500" fill="#1f1b16">
          {score}
        </text>
        <text x="44" y="56" textAnchor="middle" fontSize="10" fill="#7b7266">
          / 100
        </text>
      </svg>
      <div>
        <p className="text-xs font-medium text-stone-500">System score</p>
        <p className="mt-1 text-sm font-medium text-stone-800">{VERDICT_BLURB[verdict]}</p>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          App-derived from the system&apos;s checks (verdict, kill-switch, tape, valuation). Not a figure from the
          lessons, not a live price.
        </p>
      </div>
    </div>
  );
}
export function fmt(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return n.toLocaleString("en-PK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
export function Section({
  id,
  kicker,
  title,
  sub,
  children,
}: {
  id: string;
  kicker?: string;
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-stone-200/80 bg-stone-50 p-6 sm:p-8">
      {kicker && (
        <p className="text-xs font-medium text-emerald-700">{kicker}</p>
      )}
      <h2 className="mt-1 text-2xl font-medium text-stone-900">{title}</h2>
      {sub && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-600">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Signature detail — the ticker tape: every ticker's 4-day UIN average with its verdict dot. */
export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  last_sign_in_at: string | null;
  sign_in_count: number;
  created_at: string;
  updated_at: string;
}
export interface AuthEventRow {
  id: string;
  event: string;
  email: string | null;
  created_at: string;
}

/** Your account — the signed-in user's profile, read from the profiles
 *  table (created on sign-up, updated on every sign-in), plus their recent
 *  sign-in history from auth_events. Also lets them set a new password
 *  (used after a forgot-password reset link signs them in). */
