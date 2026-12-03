import { NextResponse } from "next/server";
import { getScreener, DpsRateLimited } from "@/lib/dps";

/** GET /api/screener — DPS screener rows (P/E, yield, free float, 30d volume). */
export async function GET() {
  try {
    const data = await getScreener();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30" },
    });
  } catch (err) {
    if (err instanceof DpsRateLimited) {
      return NextResponse.json({ rows: [], source: "unavailable", fetchedAt: new Date().toISOString(), note: "DPS rate limit — try again later." }, { status: 429 });
    }
    throw err;
  }
}
