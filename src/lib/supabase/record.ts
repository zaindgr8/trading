// Record a sign-up / sign-in in the database.
//
// Called after a successful Supabase auth (email sign-in, email sign-up
// with a session, and the /auth/callback exchange after email confirmation).
// It does two things, both under Row Level Security — a user can only touch
// their own rows:
//   1. Upsert the user's profile (email, name, avatar, last_sign_in_at,
//      sign_in_count). On 'sign_in' the count goes up by 1 and the last
//      sign-in time is set; on 'sign_up' the profile is created with a
//      count of 0.
//   2. Insert a row in auth_events ('sign_up' or 'sign_in'). When recording
//      a 'sign_in' for a user who has no 'sign_up' event yet (e.g. they
//      signed up before this recording existed, or confirmed via email),
//      a 'sign_up' row is inserted first so the history is complete.
//
// The migration also ships a database trigger that creates the profile row
// automatically when a new auth.users row appears, so a profile always
// exists even if this app-side insert is ever missed. Failures here are
// swallowed (logged to console) — auth itself must never break because
// the bookkeeping write failed.
import type { SupabaseClient } from "@supabase/supabase-js";

export interface AuthUserLike {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}

function metaString(meta: Record<string, unknown> | null | undefined, key: string): string | null {
  const v = meta?.[key];
  return typeof v === "string" && v.length > 0 ? v : null;
}

export async function recordAuthEvent(
  supabase: SupabaseClient,
  user: AuthUserLike,
  event: "sign_up" | "sign_in",
): Promise<void> {
  try {
    const now = new Date().toISOString();
    const email = user.email ?? null;
    const fullName =
      metaString(user.user_metadata, "full_name") ??
      metaString(user.user_metadata, "name");
    const avatarUrl =
      metaString(user.user_metadata, "avatar_url") ??
      metaString(user.user_metadata, "picture");

    // Read the current profile so the sign-in count increments correctly.
    const { data: existing } = await supabase
      .from("profiles")
      .select("sign_in_count")
      .eq("id", user.id)
      .maybeSingle();

    const signInCount =
      event === "sign_in" ? (existing?.sign_in_count ?? 0) + 1 : (existing?.sign_in_count ?? 0);

    const profileRow: Record<string, unknown> = {
      id: user.id,
      email,
      full_name: fullName,
      avatar_url: avatarUrl,
      sign_in_count: signInCount,
      updated_at: now,
    };
    if (event === "sign_in") profileRow.last_sign_in_at = now;

    await supabase.from("profiles").upsert(profileRow, { onConflict: "id" });

    // Make sure a 'sign_up' event exists before recording a sign-in.
    if (event === "sign_in") {
      const { data: signUpRow } = await supabase
        .from("auth_events")
        .select("id")
        .eq("user_id", user.id)
        .eq("event", "sign_up")
        .limit(1)
        .maybeSingle();
      if (!signUpRow) {
        await supabase.from("auth_events").insert({
          user_id: user.id,
          email,
          event: "sign_up",
        });
      }
    }

    await supabase.from("auth_events").insert({
      user_id: user.id,
      email,
      event,
    });
  } catch (err) {
    // Bookkeeping must never break login.
    console.error("recordAuthEvent failed (non-fatal):", err);
  }
}
