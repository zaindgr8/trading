// Email auth callback — Supabase redirects here after the user clicks the
// confirmation link in their sign-up email (or the password-reset link).
// Exchanges the `code` for a session, records the sign-in in the database
// (profile upsert + auth_events row), then sends the user to the analyser.
// No Google / OAuth is used — email sign-in and sign-up only.
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { recordAuthEvent } from "@/lib/supabase/record";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/#analyser";

  if (!code) {
    return NextResponse.redirect(`${origin}/?auth=missing-code`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/?auth=not-configured`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/?auth=error`);
  }

  // Record this sign-in (and a sign-up event first, if this is the user's
  // first confirmed login — see recordAuthEvent).
  await recordAuthEvent(supabase, data.user, "sign_in");

  return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : "/#analyser"}`);
}
