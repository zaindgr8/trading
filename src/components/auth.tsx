"use client";

import { useState } from "react";
import { Lock, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { recordAuthEvent } from "@/lib/supabase/record";

export function LoginModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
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
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-stone-50 p-6 shadow-[0_8px_24px_rgba(23,19,16,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-medium">{title}</h2>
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-300 hover:border-stone-900"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>

        {/* Sign in / Create account toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-stone-300 bg-stone-100 p-1" role="group" aria-label="Sign in or create an account">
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
              className={`min-h-10 rounded-md px-4 py-2 text-sm font-medium ${
                mode === m ? "bg-emerald-800 text-white" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={submitEmail} className="mt-4 space-y-3">
          <div>
            <label htmlFor="auth-email" className="text-xs font-medium text-stone-500">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="mt-1 min-h-12 w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          {mode !== "forgot" && (
            <div>
              <label htmlFor="auth-password" className="text-xs font-medium text-stone-500">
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
                className="mt-1 min-h-12 w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-emerald-700"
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
            className="min-h-12 w-full rounded-lg bg-emerald-800 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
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
          <summary className="cursor-pointer text-xs font-medium text-stone-500">Owner login</summary>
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
              className="min-h-11 w-full rounded-lg bg-stone-800 px-4 py-2 text-xs font-medium text-white hover:bg-stone-900 disabled:opacity-60"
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
export function LockedApp({ onLogIn }: { onLogIn: () => void }) {
  return (
    <section id="app-locked" aria-label="App locked" className="scroll-mt-24 rounded-2xl border border-stone-200/80 bg-stone-50 p-6 text-center sm:p-10">
      <Lock className="mx-auto h-6 w-6 text-stone-500" strokeWidth={1.5} aria-hidden />
      <h2 className="mt-3 text-2xl font-medium">Log in to open the app</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
        The analyser, tape tool, digest, portfolio tracker and paper trading are for logged-in users. Anyone can create a
        free account with their email — log in to open them. Everything you saw above stays free to read.
      </p>
      <button
        onClick={onLogIn}
        className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-emerald-800 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-900"
      >
        Log in / Sign up
      </button>
    </section>
  );
}
