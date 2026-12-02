"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { recordAuthEvent } from "@/lib/supabase/record";
import {
  TICKERS,
  BLUE_CHIPS,
  PENNY_VAULT,
  getTicker,
  killSwitchFailed,
  type Ticker,
} from "@/data/tickers";
import {
  MARKET_TOTALS,
  UIN,
  UIN_KSEALERT_2DEC,
  FIPI_DAILY,
  FIPI_CUMULATIVE,
  FIPI_CUMULATIVE_27NOV,
  FIPI_DEBT_WARNING,
  NDM_FLAGS,
  TAPE_NOTES,
  uinLatest,
} from "@/data/tape";
import {
  RATIOS,
  CORPORATE_ACTIONS,
  ADVANCES_CHECK,
  VALUATION_PLAYBOOK,
  SIX_STAGES,
  SHARIAH_SCREEN,
  DIGEST,
  KSE100_TECHNICAL,
  TICKER_LEVELS,
  ROADMAP,
} from "@/data/reference";

const DISCLAIMER =
  "Research, not advice. PSX Copilot is a research and education tool built on a learned 12-phase system. It is not a licensed investment adviser, not a recommendation, and no returns are guaranteed. Scores are this app's own derivation from the system's checks — not figures from the lessons and not live prices.";

interface LiveQuote {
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

interface LiveData {
  fetchedAt: string;
  source: string;
  delayed: boolean;
  quotes: LiveQuote[];
  indices: { indexId: string; value: number; change: number | null; timestamp: string | null }[];
}

const VERDICT_STYLE: Record<string, string> = {
  Accumulate: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Trade: "bg-amber-100 text-amber-900 border-amber-300",
  Monitor: "bg-sky-100 text-sky-900 border-sky-300",
  Avoid: "bg-orange-100 text-orange-900 border-orange-300",
  "Strict Avoid": "bg-red-100 text-red-900 border-red-300",
};

const VERDICT_BLURB: Record<string, string> = {
  Accumulate: "Worth building a position in — on pullbacks, with the kill-switch passed.",
  Trade: "A timing play, not a core holding — buy the cycle, book profits into strength.",
  Monitor: "Not a buy yet — watch the trigger named in the thesis before acting.",
  Avoid: "Stay away for now — the risks or the structure outweigh the story.",
  "Strict Avoid": "Do not touch at any price until the red flags are cleared.",
};

/** Circular score gauge — the 0–100 app-derived score, made glanceable. */
function ScoreRing({ score, verdict }: { score: number; verdict: string }) {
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
        <circle cx="44" cy="44" r={r} fill="none" stroke="#e7e5e4" strokeWidth="8" />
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
        <text x="44" y="41" textAnchor="middle" fontSize="20" fontWeight="800" fill="#14201b">
          {score}
        </text>
        <text x="44" y="56" textAnchor="middle" fontSize="10" fill="#78716c">
          / 100
        </text>
      </svg>
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-stone-500">System score</p>
        <p className="mt-1 text-sm font-semibold text-stone-800">{VERDICT_BLURB[verdict]}</p>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          App-derived from the system&apos;s checks (verdict, kill-switch, tape, valuation). Not a figure from the
          lessons, not a live price.
        </p>
      </div>
    </div>
  );
}

function fmt(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return n.toLocaleString("en-PK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function Section({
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
    <section id={id} className="scroll-mt-28 rounded-3xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(20,32,27,0.05)] sm:p-7">
      {kicker && (
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">{kicker}</p>
      )}
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900">{title}</h2>
      {sub && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-600">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function LiveBanner({ live, liveError }: { live: LiveData | null; liveError: string | null }) {
  const kse = live?.indices.find((i) => i.indexId === "KSE100");
  return (
    <div className="rounded-3xl bg-emerald-950 p-5 text-white shadow-lg sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">
            <span className="animate-pulse-dot inline-block h-2 w-2 rounded-full bg-emerald-400" />
            Market — delayed, not real-time
          </p>
          <p className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            KSE-100 {kse ? fmt(kse.value, 0) : "—"}
            {kse?.change != null && (
              <span className={`ml-3 align-middle text-lg font-bold ${kse.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {kse.change >= 0 ? "+" : ""}
                {fmt(kse.change, 0)}
              </span>
            )}
          </p>
        </div>
        <div className="text-left text-xs leading-relaxed text-emerald-100/80 sm:text-right">
          {live ? (
            <>
              <p>As of: {kse?.timestamp ?? live.fetchedAt}</p>
              <p>Fetched: {new Date(live.fetchedAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })} PKT</p>
            </>
          ) : (
            <p>{liveError ?? "Loading live data…"}</p>
          )}
        </div>
      </div>
      <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-emerald-100/70">
        Source: PSX Lens (api.psxlens.com), source data PSX. Prices are <strong className="text-white">delayed</strong>,
        published after the 15:30 PKT close — not real-time ticks. No official public PSX API exists; real-time ticks need a
        pyPSX key (see README). If live data fails, this app falls back to the labelled 2 Dec 2026 snapshot — never invented prices.
      </p>
      {!live && liveError && (
        <p className="mt-3 rounded-xl bg-red-900/60 px-3 py-2 text-xs text-red-100">
          Live fetch failed ({liveError}). Showing the last-known snapshot below — labelled as such.
        </p>
      )}
    </div>
  );
}

/** Log in / Sign up modal — open email auth for anyone (Supabase).
 *  Email + password sign-in and sign-up, plus a forgot-password reset link.
 *  No approval, no allowlist, no gatekeeping: anyone can create an account.
 *  A collapsed "Owner login" section at the bottom keeps the old static
 *  username/password check (src/app/api/access/route.ts) as a hidden
 *  fallback for the owner only. Email auth is the login now. */
function LoginModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ownerUser, setOwnerUser] = useState("");
  const [ownerPass, setOwnerPass] = useState("");
  const [ownerError, setOwnerError] = useState<string | null>(null);
  const [ownerBusy, setOwnerBusy] = useState(false);

  const supabase = getSupabaseBrowserClient();

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!supabase) {
      setError("Email login is not configured on this deployment yet — the site owner needs to add the Supabase settings.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback`,
        });
        if (err) {
          setError(err.message);
        } else {
          setNotice("Reset link sent — check your inbox, then click the link to sign in and set a new password from your profile.");
        }
        return;
      }
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (err) {
          setError(err.message);
          return;
        }
        if (data.user) {
          await recordAuthEvent(supabase, data.user, "sign_up");
          if (data.session) {
            await recordAuthEvent(supabase, data.user, "sign_in");
            onSuccess();
            return;
          }
        }
        setNotice("Account created — check your inbox for the confirmation email, then click the link to log in.");
        return;
      }
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) {
        setError(err.message);
        return;
      }
      if (data.user) await recordAuthEvent(supabase, data.user, "sign_in");
      onSuccess();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  // Hidden owner fallback — the old static login, kept only for the owner.
  const submitOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setOwnerError(null);
    setOwnerBusy(true);
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: ownerUser, password: ownerPass }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOwnerError(typeof data?.error === "string" ? data.error : "Login failed. Try again.");
        return;
      }
      onSuccess();
    } catch {
      setOwnerError("Could not reach the server. Check your connection and try again.");
    } finally {
      setOwnerBusy(false);
    }
  };

  const title = mode === "signup" ? "Create account" : mode === "forgot" ? "Reset password" : "Log in";
  const submitLabel = busy
    ? "Checking…"
    : mode === "signup"
      ? "Create account"
      : mode === "forgot"
        ? "Send reset link"
        : "Log in";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Log in or create an account"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-stone-600">
              {mode === "signup"
                ? "Create a free account with your email — no approval needed. Log in to open the analyser, tape, portfolio and paper trading."
                : mode === "forgot"
                  ? "Enter your email and we will send you a link to reset your password."
                  : "Log in to open the analyser, tape, portfolio and paper trading. The landing page stays public."}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close login"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-300 text-lg font-bold hover:border-stone-900"
          >
            ×
          </button>
        </div>

        {/* Sign in / Create account toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-stone-300 bg-stone-100 p-1" role="group" aria-label="Sign in or create an account">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
              }}
              aria-pressed={mode === m}
              className={`min-h-10 rounded-full px-4 py-2 text-sm font-bold ${
                mode === m ? "bg-emerald-800 text-white" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submitEmail} className="mt-4 space-y-3">
          <div>
            <label htmlFor="auth-email" className="text-xs font-bold uppercase tracking-wide text-stone-500">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          {mode !== "forgot" && (
            <div>
              <label htmlFor="auth-password" className="text-xs font-bold uppercase tracking-wide text-stone-500">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={6}
                className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-emerald-700"
              />
              {mode === "signup" && <p className="mt-1 text-xs text-stone-500">At least 6 characters.</p>}
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900">
              {notice}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="min-h-12 w-full rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </form>

        {mode === "signin" && (
          <button
            type="button"
            onClick={() => {
              setMode("forgot");
              setError(null);
              setNotice(null);
            }}
            className="mt-3 w-full text-center text-xs font-semibold text-emerald-800 underline"
          >
            Forgot your password?
          </button>
        )}
        {mode !== "signin" && (
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setNotice(null);
            }}
            className="mt-3 w-full text-center text-xs font-semibold text-emerald-800 underline"
          >
            Back to sign in
          </button>
        )}

        {/* Owner fallback — hidden by default, kept only for the site owner. */}
        <details className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <summary className="cursor-pointer text-xs font-bold text-stone-500">Owner login</summary>
          <form onSubmit={submitOwner} className="mt-3 space-y-2">
            <input
              value={ownerUser}
              onChange={(e) => setOwnerUser(e.target.value)}
              placeholder="Owner username"
              autoComplete="username"
              required
              className="min-h-11 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
            />
            <input
              type="password"
              value={ownerPass}
              onChange={(e) => setOwnerPass(e.target.value)}
              placeholder="Owner password"
              autoComplete="current-password"
              required
              className="min-h-11 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700"
            />
            {ownerError && (
              <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                {ownerError}
              </p>
            )}
            <button
              type="submit"
              disabled={ownerBusy}
              className="min-h-11 w-full rounded-full bg-stone-800 px-4 py-2 text-xs font-bold text-white hover:bg-stone-900 disabled:opacity-60"
            >
              {ownerBusy ? "Checking…" : "Log in as owner"}
            </button>
          </form>
        </details>
      </div>
    </div>
  );
}

/** Shown in place of the app sections until the visitor logs in. */
function LockedApp({ onLogIn }: { onLogIn: () => void }) {
  return (
    <section id="app-locked" aria-label="App locked" className="scroll-mt-28 rounded-3xl border border-stone-200/80 bg-white p-6 text-center sm:p-10">
      <p className="text-3xl" aria-hidden="true">🔒</p>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight">Log in to open the app.</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
        The analyser, tape tool, digest, portfolio tracker and paper trading are for logged-in users. Anyone can create a
        free account with their email — log in to open them. Everything you saw above stays free to read.
      </p>
      <button
        onClick={onLogIn}
        className="mt-5 inline-flex min-h-12 items-center rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900"
      >
        Log in / Sign up
      </button>
    </section>
  );
}

function Analyser({ liveMap }: { liveMap: Map<string, LiveQuote> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "core" | "satellite" | "accumulate" | "avoid">("all");
  const [selected, setSelected] = useState<Ticker>(TICKERS[0]);
  const matches = useMemo(() => {
    const q = query.trim().toUpperCase();
    return TICKERS.filter((t) => {
      if (filter === "core" && t.sleeve !== "core") return false;
      if (filter === "satellite" && t.sleeve !== "satellite") return false;
      if (filter === "accumulate" && t.verdict !== "Accumulate") return false;
      if (filter === "avoid" && t.verdict !== "Avoid" && t.verdict !== "Strict Avoid") return false;
      if (!q) return true;
      return t.symbol.includes(q) || t.name.toUpperCase().includes(q);
    });
  }, [query, filter]);
  const live = liveMap.get(selected.symbol);
  const uin = UIN[selected.symbol];
  const fails = killSwitchFailed(selected);
  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All 30" },
    { key: "core", label: "Core" },
    { key: "satellite", label: "Satellite" },
    { key: "accumulate", label: "Accumulate" },
    { key: "avoid", label: "Avoid" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ticker or company — e.g. OGDC, PIBTL, Meezan…"
          aria-label="Search ticker or company"
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-base outline-none focus:border-emerald-700 focus:bg-white sm:text-sm"
        />
        <select
          value={selected.symbol}
          onChange={(e) => setSelected(getTicker(e.target.value) ?? TICKERS[0])}
          aria-label="Choose a ticker"
          className="min-h-12 rounded-xl border border-stone-300 bg-white px-3 py-3 text-sm"
        >
          {matches.map((t) => (
            <option key={t.symbol} value={t.symbol}>
              {t.symbol} — {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter tickers">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`min-h-10 rounded-full border px-4 py-2 text-xs font-bold ${
              filter === f.key
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-stone-300 bg-white text-stone-700 hover:border-emerald-700"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="self-center text-xs text-stone-500">
          {matches.length} of 30 tickers{query ? ` matching “${query.trim()}”` : ""}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">
              {selected.symbol} — {selected.name}
            </h3>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${VERDICT_STYLE[selected.verdict]}`}>
              {selected.verdict}
            </span>
            <span className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
              {selected.classification}
            </span>
            <span className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
              {selected.sleeve === "core" ? "Core" : "Satellite"} · {selected.sector}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-700">{selected.thesis}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Valuation</p>
              <p className="text-sm">{selected.valuationMetric}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Entry idea</p>
              <p className="text-sm">{selected.entryIdea}</p>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Risks</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-zinc-700">
              {selected.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <ScoreRing score={selected.score} verdict={selected.verdict} />
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Live quote (delayed)</p>
            {live && live.status === "ok" && live.price != null ? (
              <div className="mt-1 text-sm">
                <p className="text-2xl font-bold">Rs {fmt(live.price)}</p>
                <p className={live.change != null && live.change >= 0 ? "text-emerald-700" : "text-red-700"}>
                  {live.change != null ? `${live.change >= 0 ? "+" : ""}${fmt(live.change)} (${fmt(live.changePct)}%)` : "—"} · Vol {live.volume?.toLocaleString("en-PK") ?? "—"}
                </p>
                <p className="mt-1 text-xs text-zinc-500">As of {live.timestamp ?? "—"} · PSX Lens / PSX (delayed)</p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-zinc-500">
                Live quote unavailable — last known: see tape snapshot (UIN 13 Nov–2 Dec 2026). No price invented.
              </p>
            )}
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Tape — UIN % (14-day series)</p>
            <p className="mt-1 text-sm">
              2 Dec: <strong>{uin.series[13]}%</strong> · MA4 (27 Nov–2 Dec): <strong>{uin.ma4}%</strong> · 13 Nov:{" "}
              <strong>{uin.series[0]}%</strong> · Change:{" "}
              <strong>{uin.chg >= 0 ? "+" : ""}{uin.chg}pp</strong>
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              NCCPL daily files, 13 Nov–2 Dec 2026. Judge the 3–4 day average, not one day. Not live — published ~5 PM daily.
            </p>
          </div>
          {TICKER_LEVELS[selected.symbol] && (
            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                Technical levels — AKD, 2 Dec 2026 (close Rs {TICKER_LEVELS[selected.symbol].close})
              </p>
              <p className="mt-1 text-sm">
                Support: <strong>{TICKER_LEVELS[selected.symbol].s1} / {TICKER_LEVELS[selected.symbol].s2} / {TICKER_LEVELS[selected.symbol].s3}</strong>
              </p>
              <p className="text-sm">
                Pivot: <strong>{TICKER_LEVELS[selected.symbol].pivot}</strong> · Resistance:{" "}
                <strong>{TICKER_LEVELS[selected.symbol].r1} / {TICKER_LEVELS[selected.symbol].r2} / {TICKER_LEVELS[selected.symbol].r3}</strong>
              </p>
              <p className="mt-1 text-xs text-zinc-500">AKD Technical Daily 02-12-26, synopsis table. Levels only — not a call.</p>
            </div>
          )}
          {selected.analystNote && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Analyst flag — note, not a verdict change</p>
              <p className="mt-1 text-sm text-amber-900">{selected.analystNote}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-zinc-200 p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold">Kill-switch — 12-minute forensic audit</h4>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${fails.length === 0 ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>
            {fails.length === 0 ? "PASSED — no automatic reject" : `${fails.length} AUTOMATIC REJECT${fails.length > 1 ? "S" : ""}`}
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {selected.killSwitch.map((k) => (
            <div key={k.label} className={`rounded-lg border px-3 py-2 text-sm ${k.status === "fail" ? "border-red-300 bg-red-50" : k.status === "watch" ? "border-amber-300 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
              <p className="font-semibold">
                {k.status === "fail" ? "✕ " : k.status === "watch" ? "⚠ " : "✓ "}{k.label}
              </p>
              <p className="text-xs text-zinc-600">{k.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="font-bold">6-stage breakdown for this ticker</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {SIX_STAGES.map((s) => (
            <div key={s.stage} className="rounded-xl border border-zinc-200 p-3 text-sm">
              <p className="font-semibold">{s.stage}: {s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">{s.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="font-bold">All 30 tickers</h4>
        <p className="text-xs text-stone-500">Tap any ticker to open its full report. The list follows your search and filters above.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {matches.map((t) => (
            <button
              key={t.symbol}
              onClick={() => setSelected(t)}
              className={`min-h-10 rounded-full border px-3 py-2 text-xs font-semibold ${t.symbol === selected.symbol ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300 bg-white hover:border-emerald-700"}`}
            >
              {t.symbol} · {t.score}
            </button>
          ))}
          {matches.length === 0 && (
            <p className="text-sm text-stone-500">No tickers match that search. Try a symbol like OGDC or a name like Meezan.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function TapeSection() {
  return (
    <div>
      <div className="rounded-xl border-2 border-red-300 bg-red-50 p-4">
        <p className="font-bold text-red-900">⚠ High UIN % alone is NOT a buy.</p>
        <p className="mt-1 text-sm text-red-800">
          On 1 Dec 2026, WAVES settled 98%, PACE 91%, WAVESAPP 92%, UNITY 77%, FNEL 81% — all Avoid / Strict Avoid.
          On 27 Nov, UNITY settled 89.76% — still Strict Avoid. The quadrant needs price direction, which the NCCPL files
          do not carry. High settlement + price up = accumulation; high settlement + price down = distribution. The UIN
          file is half the quadrant. Judge the 3–4 day moving average (MA4), not one day.
        </p>
      </div>

      <h4 className="mt-5 font-bold">Market totals — 14 trading days, 13 Nov–2 Dec 2026</h4>
      <p className="text-xs text-zinc-500">
        Sums of all ~491 symbol rows in each NCCPL UIN file (via BMA Research). 30 Nov totals corrected vs the earlier
        2-day file: 660.9M shares / PKR 43.06B / 59.8% settled by volume — the old 635.1M / 62.2% excluded FLYNG and IMS.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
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

      <h4 className="mt-5 font-bold">Per-stock UIN % — 2 Dec and the 3–4 day moving average</h4>
      <p className="text-xs text-zinc-500">
        UIN % (volume) from the NCCPL daily files, 13 Nov–2 Dec 2026. MA4 = mean over 27 Nov, 30 Nov, 1 Dec, 2 Dec;
        MA3 = mean over 30 Nov, 1 Dec, 2 Dec. Highest MA4: ATLH 89.0, WAVESAPP 87.0, ASC 85.5. Lowest MA4: KEL 54.2.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
              <th className="py-2 pr-2">Ticker</th>
              <th className="py-2 pr-2">2 Dec UIN</th>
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
                  <td className="py-1.5 pr-2">{u.series[13]}%</td>
                  <td className="py-1.5 pr-2">
                    <span className="mr-2 inline-block h-2 w-16 overflow-hidden rounded-full bg-stone-200 align-middle">
                      <span
                        className={`block h-full rounded-full ${u.ma4 >= 65 ? "bg-emerald-600" : "bg-amber-500"}`}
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
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLE[t.verdict]}`}>{t.verdict}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-bold">KseAlert — 2 Dec 2026 UIN % (top-30-by-value only)</h4>
      <p className="text-xs text-zinc-500">
        KseAlert covers these 9 tickers on 2 Dec 2026 and publishes no market total for that day. EFERT is not one of
        the app&apos;s 30 tickers; it is shown because KseAlert covers it.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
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
                <td className="py-1.5">{UIN[k.symbol] ? `${uinLatest(k.symbol)}%` : "— (not in the 30)"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mt-5 font-bold">FIPI / LIPI — foreign flows, 13 Nov–2 Dec 2026</h4>
      <p className="text-xs text-zinc-500">
        Daily FIPI net (USD mn) from the BMA Capital daily investor-flow tables (NCCPL data). Positive = net foreign
        buying that day. Cumulative figures: {FIPI_CUMULATIVE.source}.
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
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
          2 Dec: <strong>{FIPI_CUMULATIVE.day2Dec}</strong> · 1 Dec: <strong>{FIPI_CUMULATIVE.dec1}</strong> · 30 Nov:{" "}
          <strong>{FIPI_CUMULATIVE.nov30}</strong>
        </p>
        <p className="mt-1">
          WTD (30 Nov–2 Dec): <strong>{FIPI_CUMULATIVE.wtd30NovTo2Dec}</strong> · MTD (1–2 Dec):{" "}
          <strong>{FIPI_CUMULATIVE.mtd1To2Dec}</strong> · FYTD (1 Jul–2 Dec):{" "}
          <strong>{FIPI_CUMULATIVE.fytd1JulTo2Dec}</strong>
        </p>
        <p className="mt-1 text-xs text-zinc-600">{FIPI_CUMULATIVE_27NOV.note} Source: {FIPI_CUMULATIVE_27NOV.source} — FIPI CYTD {FIPI_CUMULATIVE_27NOV.cytd}, MTD {FIPI_CUMULATIVE_27NOV.mtdNov}.</p>
      </div>
      <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{FIPI_DEBT_WARNING}</p>

      <h4 className="mt-5 font-bold">NDM off-market flags</h4>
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

      <h4 className="mt-5 font-bold">What the tape teaches</h4>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700">
        {TAPE_NOTES.map((n) => (
          <li key={n.slice(0, 40)}>{n}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        The system wants a 3–4 day UIN moving average and 10–30 day cumulative FIPI/LIPI flows. The MA4 is now live in
        this build (as of 2 Dec 2026); a daily ingest of the NCCPL files would keep it current — that job is not in this
        build yet. All figures are labelled with their source and date; nothing here is real-time.
      </p>
    </div>
  );
}

function DigestSection() {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      <div>
        <h4 className="font-bold">Market tape summary</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.marketSummary}</p>
      </div>
      <div>
        <h4 className="font-bold">KSE-100 technical levels — {KSE100_TECHNICAL.source}</h4>
        <p className="mt-1 text-zinc-700">
          Close <strong>{KSE100_TECHNICAL.close.toLocaleString("en-PK")}</strong> ({KSE100_TECHNICAL.change >= 0 ? "+" : ""}
          {KSE100_TECHNICAL.change}, +{KSE100_TECHNICAL.changePct}%) · RSI <strong>{KSE100_TECHNICAL.rsi}</strong> ·{" "}
          {KSE100_TECHNICAL.detail}
        </p>
        <p className="mt-1 text-zinc-700">
          Support: <strong>{KSE100_TECHNICAL.support.join(" / ")}</strong> · Resistance:{" "}
          <strong>{KSE100_TECHNICAL.resistance.join(" / ")}</strong> · Stance: <strong>{KSE100_TECHNICAL.stance}</strong>
        </p>
        <p className="mt-1 text-zinc-700">
          Next catalyst: {KSE100_TECHNICAL.catalyst} Policy rate: {KSE100_TECHNICAL.policyRate}
        </p>
        <p className="mt-1 text-xs text-zinc-500">{KSE100_TECHNICAL.priorDay}</p>
      </div>
      <div>
        <h4 className="font-bold">FIPI / LIPI reading framework</h4>
        <p className="mt-1 text-zinc-700">{DIGEST.fipiLipi}</p>
        <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{DIGEST.fipiLipiNote}</p>
      </div>
      <div>
        <h4 className="font-bold">Tape-signal movers (from the real prints)</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.movers.map((m) => (
            <li key={m.symbol}><strong>{m.symbol}:</strong> {m.text}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="font-bold">Corporate-action watch items</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {DIGEST.watchItems.map((w) => (
            <li key={w.symbol}><strong>{w.symbol}:</strong> {w.text}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface Holding {
  id: string;
  symbol: string;
  shares: number;
  buyPrice: number;
  adtvRs: number | null;
  borrowed: boolean;
}

function PortfolioSection({
  liveMap,
  supabaseUserId,
}: {
  liveMap: Map<string, LiveQuote>;
  supabaseUserId: string | null;
}) {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  // Signed in with email: load the user's saved holdings from Supabase
  // (their own rows only, enforced by RLS). Otherwise holdings stay
  // in-session only, as before.
  useEffect(() => {
    if (!supabaseUserId) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    supabase
      .from("user_holdings")
      .select("id, ticker, quantity, buy_price")
      .eq("user_id", supabaseUserId)
      .then(({ data }) => {
        if (cancelled || !data) return;
        setHoldings(
          (data as { id: string; ticker: string; quantity: number; buy_price: number }[]).map((r) => ({
            id: r.id,
            symbol: r.ticker,
            shares: Number(r.quantity),
            buyPrice: Number(r.buy_price),
            adtvRs: null,
            borrowed: false,
          })),
        );
        setSaveNote("Loaded your saved holdings from your account.");
      });
    return () => {
      cancelled = true;
    };
  }, [supabaseUserId]);
  const [symbol, setSymbol] = useState("MEBL");
  const [shares, setShares] = useState("100");
  const [buyPrice, setBuyPrice] = useState("");
  const [adtv, setAdtv] = useState("");
  const [borrowed, setBorrowed] = useState(false);
  const [divLog, setDivLog] = useState<{ id: number; symbol: string; amount: number; reinvested: boolean }[]>([]);
  const [divSymbol, setDivSymbol] = useState("MEBL");
  const [divAmount, setDivAmount] = useState("");
  const [divReinvested, setDivReinvested] = useState(true);

  const addHolding = () => {
    const n = Number(shares);
    const p = Number(buyPrice);
    if (!Number.isFinite(n) || n <= 0 || !Number.isFinite(p) || p <= 0) return;
    if (borrowed) return; // zero-leverage guardrail: blocked, never added
    setHoldings((h) => [
      ...h,
      { id: `local-${Date.now()}`, symbol, shares: n, buyPrice: p, adtvRs: adtv ? Number(adtv) : null, borrowed: false },
    ]);
    if (supabaseUserId) {
      // Save to the user's account (upsert by user + ticker). Totals are
      // recomputed from the local list so the DB stays in sync.
      const existing = holdings.filter((h) => h.symbol === symbol);
      const totalShares = existing.reduce((sum, h) => sum + h.shares, 0) + n;
      const totalCost = existing.reduce((sum, h) => sum + h.shares * h.buyPrice, 0) + n * p;
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase
          .from("user_holdings")
          .upsert(
            { user_id: supabaseUserId, ticker: symbol, quantity: totalShares, buy_price: totalCost / totalShares },
            { onConflict: "user_id,ticker" },
          )
          .then(({ error }) => {
            setSaveNote(
              error
                ? "Could not save to your account — holding kept in this session only."
                : "Saved to your account.",
            );
          });
      }
    } else {
      setSaveNote("Saved in this session only — log in with your email to keep holdings in your account.");
    }
  };

  const clearHoldings = async () => {
    setHoldings([]);
    if (supabaseUserId) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("user_holdings").delete().eq("user_id", supabaseUserId);
      }
    }
  };

  const valueOf = (h: Holding) => {
    const live = liveMap.get(h.symbol);
    const price = live?.price ?? h.buyPrice;
    return { price, value: h.shares * price };
  };
  const total = holdings.reduce((s, h) => s + valueOf(h).value, 0);
  const coreValue = holdings
    .filter((h) => getTicker(h.symbol)?.sleeve === "core")
    .reduce((s, h) => s + valueOf(h).value, 0);
  const corePct = total > 0 ? (coreValue / total) * 100 : 0;

  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-xl border border-zinc-200 p-4">
        <p className="font-bold">
          Add a holding {supabaseUserId ? "(saved to your account)" : "(in-session only — log in with your email to save it)"}
        </p>
        {saveNote && <p className="mt-1 text-xs font-semibold text-emerald-800">{saveNote}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="rounded-lg border border-zinc-300 px-2 py-2">
            {TICKERS.map((t) => (
              <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
            ))}
          </select>
          <input value={shares} onChange={(e) => setShares(e.target.value)} placeholder="Shares" inputMode="decimal" className="w-24 rounded-lg border border-zinc-300 px-2 py-2" />
          <input value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} placeholder="Buy price (Rs)" inputMode="decimal" className="w-32 rounded-lg border border-zinc-300 px-2 py-2" />
          <input value={adtv} onChange={(e) => setAdtv(e.target.value)} placeholder="ADTV (Rs, optional)" inputMode="decimal" className="w-40 rounded-lg border border-zinc-300 px-2 py-2" />
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={borrowed} onChange={(e) => setBorrowed(e.target.checked)} />
            Bought on margin / borrowed money
          </label>
          <button onClick={addHolding} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Add</button>
        </div>
        {borrowed && (
          <p className="mt-2 rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-xs font-semibold text-red-800">
            ⛔ Zero-leverage guardrail: this system is 100% cash, no MTS / MFS / futures. A borrowed-money holding is blocked and will not be added.
          </p>
        )}
      </div>

      {holdings.length === 0 ? (
        <p className="text-zinc-500">No holdings yet. Add one above to see the core / satellite band and the one-session exit check.</p>
      ) : (
        <>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="font-bold">Core / satellite band</p>
            <p className="mt-1">
              Total value: <strong>Rs {fmt(total, 0)}</strong> · Core: <strong>{fmt(corePct, 1)}%</strong> · Satellite: <strong>{fmt(100 - corePct, 1)}%</strong>
            </p>
            <p className={`mt-1 text-xs font-semibold ${corePct >= 60 && corePct <= 70 ? "text-emerald-700" : "text-amber-700"}`}>
              Target: core 60–70% / satellite 30–40%.{" "}
              {corePct >= 60 && corePct <= 70 ? "✓ Within band." : "⚠ Outside band — rebalance toward the target."}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-zinc-500">
                  <th className="py-2 pr-2">Holding</th>
                  <th className="py-2 pr-2">Value</th>
                  <th className="py-2 pr-2">Sleeve</th>
                  <th className="py-2">One-session exit check</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const v = valueOf(h);
                  const exitOk = h.adtvRs == null ? null : v.value <= 0.2 * h.adtvRs;
                  return (
                    <tr key={h.id} className="border-b border-zinc-100">
                      <td className="py-1.5 pr-2 font-semibold">{h.symbol} · {h.shares} @ Rs {fmt(h.buyPrice)}</td>
                      <td className="py-1.5 pr-2">Rs {fmt(v.value, 0)} <span className="text-xs text-zinc-500">(live Rs {fmt(v.price)})</span></td>
                      <td className="py-1.5 pr-2">{getTicker(h.symbol)?.sleeve === "core" ? "Core" : "Satellite"}</td>
                      <td className="py-1.5 text-xs">
                        {exitOk === null
                          ? "Not checked — enter ADTV to test the ≤20% of ADTV rule."
                          : exitOk
                            ? "✓ Position ≤ 20% of ADTV — exitable in one session."
                            : "✕ Position > 20% of ADTV — cannot exit in one session. Reduce size."}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button onClick={() => void clearHoldings()} className="text-xs font-semibold text-red-700 underline">Clear all holdings</button>
        </>
      )}

      <div className="rounded-xl border border-zinc-200 p-4">
        <p className="font-bold">Dividend reinvestment log — 100% reinvestment rule</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <select value={divSymbol} onChange={(e) => setDivSymbol(e.target.value)} className="rounded-lg border border-zinc-300 px-2 py-2">
            {TICKERS.map((t) => (
              <option key={t.symbol} value={t.symbol}>{t.symbol}</option>
            ))}
          </select>
          <input value={divAmount} onChange={(e) => setDivAmount(e.target.value)} placeholder="Dividend received (Rs)" inputMode="decimal" className="w-44 rounded-lg border border-zinc-300 px-2 py-2" />
          <label className="flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={divReinvested} onChange={(e) => setDivReinvested(e.target.checked)} />
            Reinvested 100%
          </label>
          <button
            onClick={() => {
              const a = Number(divAmount);
              if (!Number.isFinite(a) || a <= 0) return;
              setDivLog((d) => [...d, { id: Date.now(), symbol: divSymbol, amount: a, reinvested: divReinvested }]);
              setDivAmount("");
            }}
            className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white"
          >
            Log dividend
          </button>
        </div>
        {divLog.length > 0 && (
          <ul className="mt-2 space-y-1">
            {divLog.map((d) => (
              <li key={d.id} className="text-xs">
                {d.symbol}: Rs {fmt(d.amount, 0)} — {d.reinvested ? "✓ reinvested 100%" : "⚠ NOT reinvested — breaks the compounding rule"}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface PaperPosition {
  symbol: string;
  shares: number;
  buyPrice: number;
}

function PaperTradingSection({ liveMap, liveReady }: { liveMap: Map<string, LiveQuote>; liveReady: boolean }) {
  const [cash, setCash] = useState(1_000_000);
  const [positions, setPositions] = useState<PaperPosition[]>([]);
  const [amount, setAmount] = useState("50000");
  const [log, setLog] = useState<string[]>([]);

  const scan = useMemo(() => {
    return TICKERS.map((t) => {
      const fails = killSwitchFailed(t);
      const uin = UIN[t.symbol].ma4;
      const uinLatestDay = uinLatest(t.symbol);
      const live = liveMap.get(t.symbol);
      const priceUp = live?.changePct == null ? null : live.changePct > 0;
      let decision: string;
      let ok = false;
      if (fails.length > 0) {
        decision = `BLOCKED — kill-switch fail: ${fails.map((f) => f.label).join(", ")}`;
      } else if (t.verdict === "Avoid" || t.verdict === "Strict Avoid") {
        decision = `BLOCKED — system verdict is ${t.verdict}`;
      } else if (uin < 65) {
        decision = `BLOCKED — UIN MA4 (27 Nov–2 Dec) ${uin}% is below the 65% entry gate`;
      } else if (priceUp === null) {
        decision = "BLOCKED — price direction unknown (live quote unavailable), Quadrant-1 cannot be confirmed";
      } else if (!priceUp) {
        decision = `NO BUY — price down + UIN MA4 ${uin}% is Quadrant-3 distribution, not accumulation`;
      } else {
        decision = `BUY SIGNAL — Quadrant-1: price up + UIN MA4 ${uin}% + kill-switch passed`;
        ok = true;
      }
      return { t, uin, uinLatestDay, priceUp, decision, ok };
    });
  }, [liveMap]);

  const buy = (symbol: string, price: number) => {
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0 || amt > cash) return;
    const shares = Math.floor(amt / price);
    if (shares <= 0) return;
    const cost = shares * price;
    setCash((c) => c - cost);
    setPositions((p) => {
      const ex = p.find((x) => x.symbol === symbol);
      if (ex) {
        const totalShares = ex.shares + shares;
        const avg = (ex.shares * ex.buyPrice + cost) / totalShares;
        return p.map((x) => (x.symbol === symbol ? { ...x, shares: totalShares, buyPrice: avg } : x));
      }
      return [...p, { symbol, shares, buyPrice: price }];
    });
    setLog((l) => [`PAPER BUY ${symbol}: ${shares} @ Rs ${fmt(price)} (Rs ${fmt(cost, 0)})`, ...l]);
  };

  const sell = (pos: PaperPosition) => {
    const live = liveMap.get(pos.symbol);
    const price = live?.price ?? pos.buyPrice;
    const proceeds = pos.shares * price;
    setCash((c) => c + proceeds);
    setPositions((p) => p.filter((x) => x.symbol !== pos.symbol));
    setLog((l) => [
      `PAPER SELL ${pos.symbol}: ${pos.shares} @ Rs ${fmt(price)} (Rs ${fmt(proceeds, 0)}) — P&L Rs ${fmt(proceeds - pos.shares * pos.buyPrice, 0)}`,
      ...l,
    ]);
  };

  const portfolioValue =
    cash + positions.reduce((s, p) => s + p.shares * (liveMap.get(p.symbol)?.price ?? p.buyPrice), 0);

  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
        <p className="font-bold text-amber-900">SIMULATION ONLY — paper trading. No real money, no broker connection, no live orders.</p>
        <p className="mt-1 text-xs text-amber-800">
          Rule engine: paper buy only on Quadrant-1 tape (price up + UIN MA4 ≥ 65%, 27 Nov–2 Dec 2026) + passed kill-switch + valuation gate.
          Sells on Quadrant-2/3. Everything else is rejected with its reason shown. Price direction comes from the delayed live
          quote — if it is unavailable, buys are blocked rather than guessed.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 p-4">
        <p>Virtual cash: <strong>Rs {fmt(cash, 0)}</strong></p>
        <p>Portfolio value: <strong>Rs {fmt(portfolioValue, 0)}</strong></p>
        <p>P&L vs PKR 1M start: <strong className={portfolioValue >= 1_000_000 ? "text-emerald-700" : "text-red-700"}>Rs {fmt(portfolioValue - 1_000_000, 0)}</strong></p>
        <label className="flex items-center gap-2 text-xs">
          Amount per paper trade (Rs)
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="w-28 rounded-lg border border-zinc-300 px-2 py-1.5" />
        </label>
        <button onClick={() => { setCash(1_000_000); setPositions([]); setLog([]); }} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold">Reset paper portfolio</button>
      </div>

      {positions.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-bold">Paper positions</p>
          <ul className="mt-2 space-y-1">
            {positions.map((p) => {
              const live = liveMap.get(p.symbol);
              const price = live?.price ?? p.buyPrice;
              return (
                <li key={p.symbol} className="flex flex-wrap items-center gap-3">
                  <span><strong>{p.symbol}</strong> · {p.shares} @ Rs {fmt(p.buyPrice)} → now Rs {fmt(price)}</span>
                  <button onClick={() => sell(p)} className="rounded-lg bg-emerald-800 px-3 py-1 text-xs font-semibold text-white">Paper sell</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <p className="font-bold">Signal scanner — all 30 names {liveReady ? "(live price direction available)" : "(live quotes unavailable — buys blocked until they load)"}</p>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {scan.map(({ t, uin, uinLatestDay, decision, ok }) => {
            const live = liveMap.get(t.symbol);
            return (
              <div key={t.symbol} className={`rounded-xl border p-3 ${ok ? "border-emerald-300 bg-emerald-50" : "border-zinc-200"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{t.symbol} · {t.verdict} · Score {t.score}</p>
                  {ok && live?.price != null && (
                    <button onClick={() => buy(t.symbol, live.price!)} className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white">Paper buy</button>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  MA4 UIN {uin}% · 2 Dec {uinLatestDay}% · {live?.changePct != null ? `price ${live.changePct >= 0 ? "up" : "down"} ${fmt(live.changePct)}% (delayed)` : "price direction unknown"}
                </p>
                <p className="mt-1 text-xs font-semibold">{decision}</p>
              </div>
            );
          })}
        </div>
      </div>

      {log.length > 0 && (
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="font-bold">Paper trade log</p>
          <ul className="mt-2 space-y-1 text-xs">
            {log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PlaybooksSection() {
  return (
    <div className="space-y-6 text-sm">
      <div>
        <h4 className="font-bold">Valuation — right tool for the sector</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {VALUATION_PLAYBOOK.map((v) => (
            <div key={v.sector} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{v.sector}: {v.tool}</p>
              <p className="text-xs text-zinc-600">{v.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">Rules: use at least 2 ratios; compare same sector and 5-year history; cheap can be a value trap — ask why it is cheap; fair value is a range, not an exact number.</p>
      </div>
      <div>
        <h4 className="font-bold">Corporate actions playbook</h4>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {CORPORATE_ACTIONS.map((c) => (
            <div key={c.title} className="rounded-xl border border-zinc-200 p-3">
              <p className="font-semibold">{c.title}</p>
              <p className="mt-1 text-xs text-zinc-700">{c.mechanism}</p>
              <p className="mt-1 text-xs"><strong>Protocol:</strong> {c.protocol}</p>
              <p className="mt-1 text-xs text-red-700"><strong>Trap:</strong> {c.trap}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-bold">{ADVANCES_CHECK.title}</h4>
        <p className="mt-1 text-xs text-zinc-500">Source: {ADVANCES_CHECK.source}. A new lens from the audio lessons — it does not exist in the written 12-phase system yet.</p>
        <p className="mt-2 text-zinc-700">{ADVANCES_CHECK.mechanism}</p>
        <p className="mt-2 font-semibold">Checks</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {ADVANCES_CHECK.checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-2 font-semibold">Risks</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-700">
          {ADVANCES_CHECK.risks.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">{ADVANCES_CHECK.flag}</p>
      </div>
      <div>
        <h4 className="font-bold">Shariah screen (KMI-30) — as a quality filter</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-700">
          {SHARIAH_SCREEN.map((s) => (
            <li key={s.rule}>{s.rule}: <strong>{s.limit}</strong></li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-zinc-500">Passing the screen is not a guarantee of returns. The screen is a feature, not a fatwa.</p>
      </div>
      <div>
        <h4 className="font-bold">Ratios glossary — 13 ratios</h4>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead>
              <tr className="border-b text-left uppercase tracking-wide text-zinc-500">
                <th className="py-2 pr-2">Ratio</th>
                <th className="py-2 pr-2">Formula</th>
                <th className="py-2 pr-2">Healthy</th>
                <th className="py-2">Sectors / meaning</th>
              </tr>
            </thead>
            <tbody>
              {RATIOS.map((r) => (
                <tr key={r.name} className="border-b border-zinc-100 align-top">
                  <td className="py-1.5 pr-2 font-semibold">{r.name}</td>
                  <td className="py-1.5 pr-2">{r.formula}</td>
                  <td className="py-1.5 pr-2">{r.healthy}</td>
                  <td className="py-1.5">{r.sectors} — {r.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  last_sign_in_at: string | null;
  sign_in_count: number;
  created_at: string;
  updated_at: string;
}

interface AuthEventRow {
  id: string;
  event: string;
  email: string | null;
  created_at: string;
}

/** Your account — the signed-in user's profile, read from the profiles
 *  table (created on sign-up, updated on every sign-in), plus their recent
 *  sign-in history from auth_events. Also lets them set a new password
 *  (used after a forgot-password reset link signs them in). */
function ProfileSection({
  user,
  profile,
  events,
}: {
  user: User | null;
  profile: ProfileRow | null;
  events: AuthEventRow[];
}) {
  const [newPass, setNewPass] = useState("");
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passBusy, setPassBusy] = useState(false);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setPassMsg("Supabase is not configured on this deployment.");
      return;
    }
    setPassBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPass });
    setPassBusy(false);
    if (error) {
      setPassMsg(error.message);
    } else {
      setNewPass("");
      setPassMsg("Password updated.");
    }
  };

  const fmtDate = (iso: string | null | undefined) =>
    iso ? new Date(iso).toLocaleString("en-PK", { timeZone: "Asia/Karachi" }) + " PKT" : "—";

  return (
    <div className="space-y-4 text-sm">
      {user ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Email</p>
              <p className="mt-1 font-semibold break-all">{profile?.email ?? user.email ?? "—"}</p>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-zinc-500">Name</p>
              <p className="mt-1 font-semibold">{profile?.full_name ?? user.user_metadata?.full_name ?? "—"}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Member since</p>
              <p className="mt-1 font-semibold">{fmtDate(profile?.created_at ?? user.created_at)}</p>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-zinc-500">Last sign-in</p>
              <p className="mt-1 font-semibold">{fmtDate(profile?.last_sign_in_at)}</p>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-zinc-500">Total sign-ins</p>
              <p className="mt-1 font-semibold">{profile?.sign_in_count ?? 0}</p>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="font-bold">Recent sign-ins</p>
            {events.length === 0 ? (
              <p className="mt-1 text-xs text-zinc-500">No sign-in history recorded yet.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs">
                {events.map((ev) => (
                  <li key={ev.id}>
                    {ev.event === "sign_up" ? "Signed up" : "Signed in"} — {fmtDate(ev.created_at)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : (
        <p className="text-zinc-600">
          Signed in with the owner login — no email profile is attached to this session. Log in with your email
          account to see your profile and sign-in history here.
        </p>
      )}
      {user && (
        <form onSubmit={changePassword} className="rounded-xl border border-zinc-200 p-4">
          <p className="font-bold">Change password</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 6 characters)"
              autoComplete="new-password"
              required
              minLength={6}
              className="min-w-56 flex-1 rounded-lg border border-zinc-300 px-3 py-2"
            />
            <button
              type="submit"
              disabled={passBusy}
              className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-60"
            >
              {passBusy ? "Saving…" : "Update password"}
            </button>
          </div>
          {passMsg && <p className="mt-2 text-xs font-semibold">{passMsg}</p>}
        </form>
      )}
    </div>
  );
}

export default function Home() {
  const [live, setLive] = useState<LiveData | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  // Two ways in: a Supabase email account (the login now — anyone can
  // sign up) or the hidden owner fallback (static username/password,
  // /api/access cookie). Either one unlocks the app sections.
  const [sbUser, setSbUser] = useState<User | null>(null);
  const [sbChecked, setSbChecked] = useState(false);
  const [staticAuthed, setStaticAuthed] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [authEvents, setAuthEvents] = useState<AuthEventRow[]>([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);
  const hashHandledRef = useRef(false);

  // Gated app sections: they are NOT rendered at all while logged out, so a
  // plain <a href="#analyser"> has no target in the DOM and clicking it only
  // changes the URL hash with no visible effect. Every gated link therefore
  // goes through this handler: logged in -> smooth-scroll to the real
  // section; logged out -> open the log-in modal (and remember where the
  // user wanted to go, so a successful login lands them there).
  const GATED_IDS = ["analyser", "tape", "digest", "portfolio", "paper", "playbooks", "roadmap", "profile"];
  // null while either auth check is still running — the page shows
  // "Checking access…" until both have resolved.
  const authResolved = sbChecked && staticAuthed !== null;
  const authed: boolean | null = authResolved ? sbUser !== null || staticAuthed === true : null;

  const scrollToTarget = (targetId: string) => {
    const tryScroll = (attempts: number) => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else if (attempts > 0) {
        // Sections render after `authed` flips true; retry briefly.
        setTimeout(() => tryScroll(attempts - 1), 80);
      }
    };
    tryScroll(12);
  };

  const handleGatedClick = (e: React.MouseEvent, targetId: string) => {
    e.preventDefault();
    if (authed) {
      window.history.replaceState(null, "", `#${targetId}`);
      scrollToTarget(targetId);
    } else {
      setPendingTarget(targetId);
      setLoginOpen(true);
    }
  };

  // Direct hash load (e.g. /#paper): logged in -> scroll to the section;
  // logged out -> open the log-in modal instead of sitting silently at the hero.
  useEffect(() => {
    if (authed === null || hashHandledRef.current) return;
    hashHandledRef.current = true;
    const hash = window.location.hash.replace("#", "");
    if (!GATED_IDS.includes(hash)) return;
    if (authed) {
      scrollToTarget(hash);
    } else {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => {
        setPendingTarget(hash);
        setLoginOpen(true);
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/access")
      .then((r) => r.json())
      .then((d: { authed?: boolean }) => {
        if (!cancelled) setStaticAuthed(!!d.authed);
      })
      .catch(() => {
        if (!cancelled) setStaticAuthed(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Supabase session: restore on load, then follow auth changes.
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => setSbChecked(true), 0);
      return;
    }
    let cancelled = false;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!cancelled) setSbUser(data.user);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setSbChecked(true);
      });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) setSbUser(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load the signed-in user's profile + recent sign-in history for the
  // profile view (their own rows only, enforced by RLS).
  useEffect(() => {
    if (!sbUser) {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => {
        setProfile(null);
        setAuthEvents([]);
      }, 0);
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", sbUser.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setProfile((data as ProfileRow | null) ?? null);
      });
    supabase
      .from("auth_events")
      .select("id, event, email, created_at")
      .eq("user_id", sbUser.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => {
        if (!cancelled) setAuthEvents((data as AuthEventRow[] | null) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [sbUser]);

  const refreshAuth = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      setSbUser(data.user);
      setSbChecked(true);
    }
    try {
      const d = await (await fetch("/api/access")).json();
      setStaticAuthed(!!d.authed);
    } catch {
      setStaticAuthed(false);
    }
  };

  const logOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut().catch(() => {});
    await fetch("/api/access", { method: "DELETE" }).catch(() => {});
    setSbUser(null);
    setStaticAuthed(false);
    setProfile(null);
    setAuthEvents([]);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/live")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d: LiveData) => {
        if (!cancelled) setLive(d);
      })
      .catch((e: Error) => {
        if (!cancelled) setLiveError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const liveMap = useMemo(
    () => new Map((live?.quotes ?? []).map((q) => [q.symbol, q])),
    [live],
  );

  return (
    <div className="min-h-full bg-[#f8f7f4] text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl flex-nowrap items-center gap-2 px-4 sm:gap-3">
          <a href="#top" className="flex shrink-0 items-center gap-2 text-base font-extrabold tracking-tight sm:text-lg">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-sm font-extrabold text-white">P</span>
            <span className="hidden whitespace-nowrap min-[420px]:inline">PSX Copilot</span>
          </a>
          <nav className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-x-1 overflow-x-auto text-[13px] font-medium whitespace-nowrap text-stone-600 sm:gap-x-2 sm:text-sm" aria-label="Sections">
            <a href="#what-you-get" className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">What you get</a>
            <a href="#analyser" onClick={(e) => handleGatedClick(e, "analyser")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Analyser</a>
            <a href="#tape" onClick={(e) => handleGatedClick(e, "tape")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Tape</a>
            <a href="#digest" onClick={(e) => handleGatedClick(e, "digest")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Digest</a>
            <a href="#portfolio" onClick={(e) => handleGatedClick(e, "portfolio")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Portfolio</a>
            <a href="#paper" onClick={(e) => handleGatedClick(e, "paper")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Paper Trading</a>
            <a href="#playbooks" onClick={(e) => handleGatedClick(e, "playbooks")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Playbooks</a>
            <a href="#faq" className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">FAQ</a>
            <a href="#roadmap" onClick={(e) => handleGatedClick(e, "roadmap")} className="shrink-0 rounded px-1.5 py-1 hover:text-emerald-800">Roadmap</a>
          </nav>
          {authed ? (
            <span className="flex shrink-0 items-center gap-2">
              {sbUser && (
                <a
                  href="#profile"
                  onClick={(e) => handleGatedClick(e, "profile")}
                  title={sbUser.email ?? ""}
                  className="hidden max-w-36 truncate text-xs font-semibold text-stone-600 hover:text-emerald-800 md:inline"
                >
                  {profile?.full_name ?? sbUser.email ?? "My account"}
                </a>
              )}
              <a
                href="#analyser"
                onClick={(e) => handleGatedClick(e, "analyser")}
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900 sm:h-10 sm:px-4 sm:text-sm"
              >
                Open analyser →
              </a>
              <button
                onClick={logOut}
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-stone-300 px-3 text-xs font-bold text-stone-700 hover:border-stone-900 sm:h-10 sm:px-4 sm:text-sm"
              >
                Log out
              </button>
            </span>
          ) : (
            <button
              onClick={() => setLoginOpen(true)}
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900 sm:h-10 sm:px-4 sm:text-sm"
            >
              Log in
            </button>
          )}
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-10">
        {/* Hero — the startup front door: one promise, one action, proof points. */}
        <div className="animate-fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Built on a 12-phase PSX system · Research, not advice
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            An analyst in your pocket for the <span className="text-emerald-800">PSX</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Type any ticker and get the full research verdict — forensics, valuation, tape, corporate actions — in plain
            language, with a score and the exact reasons. No tips, no rumours, no guesswork.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#analyser"
              onClick={(e) => handleGatedClick(e, "analyser")}
              className="inline-flex min-h-12 items-center rounded-full bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-900"
            >
              Analyse a ticker →
            </a>
            {!authed && (
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex min-h-12 items-center rounded-full border-2 border-emerald-800 bg-white px-6 py-3 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
              >
                Log in
              </button>
            )}
            <a
              href="#paper"
              onClick={(e) => handleGatedClick(e, "paper")}
              className="inline-flex min-h-12 items-center rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-stone-800 hover:border-emerald-700"
            >
              Try paper trading — PKR 1M virtual
            </a>
          </div>
          <dl className="mt-8 grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4">
            {[
              ["30", "tickers researched"],
              ["6", "kill-switch checks per ticker"],
              ["14 days", "of real NCCPL tape data"],
              ["PKR 1M", "virtual paper-trading cash"],
            ].map(([big, small]) => (
              <div key={small} className="rounded-2xl border border-stone-200/80 bg-white p-4">
                <dt className="text-2xl font-extrabold tracking-tight text-emerald-900">{big}</dt>
                <dd className="mt-0.5 text-xs leading-snug text-stone-500">{small}</dd>
              </div>
            ))}
          </dl>
        </div>

        <LiveBanner live={live} liveError={liveError} />

        {/* What you get — the offer, in plain language. No pricing, product first. */}
        <section id="what-you-get" aria-label="What you get" className="animate-fade-up scroll-mt-28">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">What you get</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Everything you need to research a PSX stock — in one place.
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
            No tips, no Telegram rumours, no ten tabs open. You get a system, applied to every ticker, with the reasons
            shown — so you can decide for yourself.
          </p>
          <div className="mt-5 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["30-ticker analyser", "Pick any of 30 researched stocks — 15 blue chips and 15 penny names. You get a verdict (Accumulate, Trade, Monitor, Avoid), a 0–100 score, the thesis in plain words, the risks, and the entry idea."],
              ["Kill-switch audit", "A 12-minute forensic check on every ticker — auditor opinion, debt, cash flow, earnings quality, free float, market-cap maths. If it fails, the app says so plainly and blocks the trade."],
              ["Real NCCPL tape tool", "Real settlement data from NCCPL for 13 Nov–2 Dec 2026 (14 trading days) — who actually took delivery, and who was just day-trading — with the 3–4 day moving average and the warning that high settlement alone is never a buy."],
              ["Daily digest", "A short daily briefing: what the market did, what the tape says, and which corporate actions need your attention — with the exact protocol for each one."],
              ["Portfolio tracker", "Add your holdings and see your core 60–70% / satellite 30–40% balance, whether each position can exit in one session, and a dividend log that keeps you reinvesting 100%. No margin — the guardrail blocks it."],
              ["Paper trading — PKR 1M virtual", "Practise the exact same rules with PKR 1,000,000 of virtual cash. The scanner only buys on Quadrant-1 tape plus a passed kill-switch — and tells you why it blocked everything else. No real money, no broker connection."],
              ["Playbooks & ratios glossary", "The valuation playbook by sector, the corporate-actions playbook (rights, buybacks, bonus, splits, IPOs, dividends), the customer-advances (float) check, the Shariah screen, and 13 ratios explained in plain language."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-stone-200/80 bg-white p-5">
                <p className="font-bold">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works — 3 steps, plain language. */}
        <div className="grid items-stretch gap-3 sm:grid-cols-3">
          {[
            ["1 · Search", "Pick a ticker", "Search OGDC, PIBTL or any of the 30 researched names — blue chips and the penny vault."],
            ["2 · Read the verdict", "Score, verdict, reasons", "A 0–100 app-derived score, the kill-switch audit, and what would have to change for the verdict to change."],
            ["3 · Check the tape", "Then practise, free", "See real NCCPL settlement before you act — then test the same rules with PKR 1M of paper money."],
          ].map(([step, title, body]) => (
            <div key={step} className="rounded-2xl border border-stone-200/80 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">{step}</p>
              <p className="mt-2 font-bold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{body}</p>
            </div>
          ))}
        </div>

        {/* Who it is for — new PSX investors who need a system, not tips. */}
        <section aria-label="Who it is for" className="rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Who it is for</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight">Built for new PSX investors who want a system — not tips.</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
            If you are starting out on the Pakistan Stock Exchange and you are tired of WhatsApp rumours, “hot tips” and
            charts you do not understand, this is for you. PSX Copilot gives you the same checklist a serious analyst runs —
            forensics first, valuation second, tape last — and explains every answer in plain language, so you learn the system
            while you use it.
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">
            It is not for people looking for a guaranteed pick, a shortcut, or someone to trade for them. There are no
            guaranteed picks here — and if a stock fails the kill-switch, the app tells you to walk away.
          </p>
        </section>

        {/* FAQ — short, honest answers. */}
        <section id="faq" aria-label="Frequently asked questions" className="scroll-mt-28 rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Questions</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight">Before you ask</h2>
          <div className="mt-4 space-y-4">
            {[
              ["Is this investment advice?", "No. PSX Copilot is research, not advice. It is a research and education tool built on a learned 12-phase system. It is not a licensed investment adviser, not a recommendation to buy or sell, and no returns are guaranteed. You make your own decision."],
              ["Are the prices live?", "No — they are delayed. Quotes come from PSX Lens (source data PSX) and are published after the 15:30 PKT close, not as real-time ticks. Every live figure shows its timestamp and source, and if the fetch fails the app falls back to the labelled 2 Dec 2026 snapshot — it never invents a price."],
              ["Is the trading real?", "No. Paper trading only — PKR 1,000,000 of virtual cash, no real money, no broker connection, no live orders. It exists so you can practise the system's rules before risking anything real."],
              ["What does the score mean?", "The 0–100 score is this app's own derivation from the system's checks — verdict, kill-switch, tape and valuation. It is not a figure from the lessons and not a live price."],
              ["Why do some good-looking stocks say Avoid?", "Because the kill-switch comes first. A stock can have a great story and still fail on debt, cash flow, governance or free float — WAVES settled 98% on 1 Dec and is still Avoid. The system would rather miss a trade than hold a trap."],
            ].map(([q, a]) => (
              <div key={q} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0">
                <p className="font-bold">{q}</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final call to action — back to the analyser. */}
        <section aria-label="Start analysing" className="rounded-3xl bg-emerald-950 p-6 text-center text-white sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Stop guessing. Start with one ticker.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-emerald-100/80">
            Pick any of the 30 researched stocks and see the verdict, the score and the exact reasons — free, in under a minute.
          </p>
          <a
            href="#analyser"
            onClick={(e) => handleGatedClick(e, "analyser")}
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-white px-6 py-3 text-sm font-bold text-emerald-950 hover:bg-emerald-100"
          >
            Analyse a ticker →
          </a>
        </section>

        {/* App sections — gated behind log-in. Landing above stays public. */}
        {authed ? (
          <>
        <Section id="profile" kicker="Your account" title="Your profile" sub="Your account, from your profile — created when you signed up, updated on every sign-in.">
          <ProfileSection user={sbUser} profile={profile} events={authEvents} />
        </Section>

        <Section id="analyser" kicker="Step 1 · Analyser" title="Ticker analyser" sub="30 tickers: 15 blue chips (core) + 15 penny vault (satellite). Scores are the app's own derivation — not lesson figures, not live prices.">
          <Analyser liveMap={liveMap} />
        </Section>

        <Section id="tape" kicker="Step 2 · Tape" title="Tape tool — real NCCPL data" sub="UIN settlement from the NCCPL daily files, 13 Nov–2 Dec 2026 (14 trading days), with the 3–4 day moving average and FIPI/LIPI flows. Daily snapshot, published ~5 PM — not real-time.">
          <TapeSection />
        </Section>

        <Section id="digest" kicker="Daily briefing" title={`Daily Digest — ${DIGEST.date}`} sub="Market tape, FIPI/LIPI framework, tape movers and corporate-action watch items.">
          <DigestSection />
        </Section>

        <Section id="portfolio" kicker="Your money" title="Portfolio tracker" sub="Core 60-70% / satellite 30-40%, ADTV exit rule, dividend reinvestment, zero-leverage guardrail. Saved to your account when you are logged in with email.">
          <PortfolioSection liveMap={liveMap} supabaseUserId={sbUser?.id ?? null} />
        </Section>

        <Section id="paper" kicker="Practise first" title="Paper trading — bot roadmap, simulation only" sub="Same rule set the future bot will use. No real money, no broker connection.">
          <PaperTradingSection liveMap={liveMap} liveReady={live !== null} />
        </Section>

        <Section id="playbooks" kicker="Learn the system" title="Playbooks & ratios" sub="Valuation by sector, corporate actions, the customer-advances (float) check, Shariah screen, and the 13-ratio glossary from the system.">
          <PlaybooksSection />
        </Section>

        <Section id="roadmap" kicker="What's next" title="Roadmap" sub="Analyser first, bot phase 2 via a partner API — there is no public retail broker API.">
          <div className="space-y-4 text-sm">
            {ROADMAP.map((r) => (
              <div key={r.phase} className="rounded-xl border border-stone-200 p-4">
                <p className="font-bold">{r.phase}</p>
                <p className="mt-1 text-stone-700">{r.title}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
                  {r.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 p-4">
                <p className="font-bold">Blue-chip watchlist ({BLUE_CHIPS.length})</p>
                <p className="mt-1 text-xs text-stone-600">{BLUE_CHIPS.map((t) => t.symbol).join(" · ")}</p>
              </div>
              <div className="rounded-xl border border-stone-200 p-4">
                <p className="font-bold">Penny vault ({PENNY_VAULT.length})</p>
                <p className="mt-1 text-xs text-stone-600">{PENNY_VAULT.map((t) => t.symbol).join(" · ")}</p>
              </div>
            </div>
          </div>
        </Section>
          </>
        ) : authed === null ? (
          <p className="py-10 text-center text-sm text-stone-500">Checking access…</p>
        ) : (
          <LockedApp onLogIn={() => setLoginOpen(true)} />
        )}

        <footer className="rounded-3xl border border-stone-200/80 bg-white p-5 text-xs leading-relaxed text-stone-500 sm:p-6">
          <p><strong className="text-stone-700">Data &amp; honesty notes.</strong> Live quotes: PSX Lens (api.psxlens.com), source data PSX — delayed, published after the 15:30 PKT close, not real-time ticks; no official public PSX API exists. UIN / FIPI-LIPI: NCCPL daily files, 13 Nov–2 Dec 2026 (14 trading days), via BMA Research; FIPI cumulatives FinHisaab / NCCPL, 2 Dec 2026; KseAlert 2 Dec UIN % for 9 tickers. Technical levels: AKD Technical Daily 02-12-26. System content: the 12-phase PSX system learned from Mehwish NDU Botim&apos;s audio lessons via Google AI Studio, and the 6-tab CSV Zain pasted on 1 Dec 2026. {DISCLAIMER}</p>
          <p className="mt-2">PSX Copilot · DevMate · Built Dec 2026. Market data is licensed by PSX — get a licence (marketdatarequest@psx.com.pk) before commercial use.</p>
        </footer>
      </main>
      {loginOpen && (
        <LoginModal
          onClose={() => setLoginOpen(false)}
          onSuccess={() => {
            setLoginOpen(false);
            void refreshAuth();
            // Land the user where they were trying to go (default: analyser).
            // Sections only render after `authed` flips, so retry until the
            // target exists in the DOM.
            const target = pendingTarget ?? "analyser";
            setPendingTarget(null);
            scrollToTarget(target);
          }}
        />
      )}
    </div>
  );
}
