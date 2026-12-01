import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "psx_access";
const SESSION_LABEL = "psx-copilot-access-v1";

/**
 * Single-user access, checked server-side against env vars only.
 * ACCESS_USERNAME / ACCESS_PASSWORD are never in source or the repo —
 * set them in .env.local for local dev and in Vercel env vars for deploys.
 * The session cookie is an HMAC of a fixed label keyed by the password,
 * so the server can verify it statelessly without storing sessions.
 */
function expectedToken(password: string): string {
  return createHmac("sha256", password).update(SESSION_LABEL).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

function configured(): { username: string; password: string } | null {
  const username = process.env.ACCESS_USERNAME;
  const password = process.env.ACCESS_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

export async function GET() {
  const cfg = configured();
  if (!cfg) return NextResponse.json({ authed: false, configured: false });
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value ?? "";
  return NextResponse.json({ authed: safeEqual(token, expectedToken(cfg.password)), configured: true });
}

export async function POST(req: Request) {
  const cfg = configured();
  if (!cfg) {
    return NextResponse.json(
      { error: "Access login is not configured on this deployment." },
      { status: 503 },
    );
  }
  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!safeEqual(username, cfg.username) || !safeEqual(password, cfg.password)) {
    return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, expectedToken(cfg.password), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
