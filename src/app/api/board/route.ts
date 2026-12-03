import { NextResponse } from "next/server";
import { getBoard, DpsRateLimited } from "@/lib/dps";

/** GET /api/board — DPS trading board (REG/main) with bid/offer depth. */
export async function GET() {
  try {
    const data = await getBoard();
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
