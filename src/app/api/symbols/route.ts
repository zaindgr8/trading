import { NextResponse } from "next/server";
import { getSymbols, DpsRateLimited } from "@/lib/dps";

/** GET /api/symbols — full DPS symbol list (1,076 instruments, 24h cache). */
export async function GET() {
  try {
    const data = await getSymbols();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600" },
    });
  } catch (err) {
    if (err instanceof DpsRateLimited) {
      return NextResponse.json({ symbols: [], source: "unavailable", fetchedAt: new Date().toISOString() }, { status: 429 });
    }
    throw err;
  }
}
