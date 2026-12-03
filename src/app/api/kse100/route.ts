import { NextResponse } from "next/server";
import { getKse100, DpsRateLimited } from "@/lib/dps";

/** GET /api/kse100 — KSE-100 headline + all 100 constituents with weights. */
export async function GET() {
  try {
    const data = await getKse100();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30" },
    });
  } catch (err) {
    if (err instanceof DpsRateLimited) {
      return NextResponse.json({ summary: null, constituents: [], count: 0, source: "unavailable", fetchedAt: new Date().toISOString(), note: "DPS rate limit — try again later." }, { status: 429 });
    }
    throw err;
  }
}
