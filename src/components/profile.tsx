"use client";

import { RequireAuth, useSite } from "./SiteShell";
import { Section } from "./shared";

import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AuthEventRow, ProfileRow } from "./shared";

export function ProfileSection({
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
              <p className="text-xs font-medium text-zinc-500">Email</p>
              <p className="mt-1 font-semibold break-all">{profile?.email ?? user.email ?? "—"}</p>
              <p className="mt-3 text-xs font-medium text-zinc-500">Name</p>
              <p className="mt-1 font-semibold">{profile?.full_name ?? user.user_metadata?.full_name ?? "—"}</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-medium text-zinc-500">Member since</p>
              <p className="mt-1 font-semibold">{fmtDate(profile?.created_at ?? user.created_at)}</p>
              <p className="mt-3 text-xs font-medium text-zinc-500">Last sign-in</p>
              <p className="mt-1 font-semibold">{fmtDate(profile?.last_sign_in_at)}</p>
              <p className="mt-3 text-xs font-medium text-zinc-500">Total sign-ins</p>
              <p className="mt-1 font-semibold">{profile?.sign_in_count ?? 0}</p>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <p className="font-medium">Recent sign-ins</p>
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
          <p className="font-medium">Change password</p>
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

/** /profile — the signed-in user's account, gated behind log-in. */
export function ProfileRoute() {
  const { sbUser, profile, authEvents } = useSite();
  return (
    <RequireAuth target="/profile">
      <Section
        id="profile"
        kicker="Your account"
        title="Your profile"
        sub="Your account, from your profile — created when you signed up, updated on every sign-in."
      >
        <ProfileSection user={sbUser} profile={profile} events={authEvents} />
      </Section>
    </RequireAuth>
  );
}
