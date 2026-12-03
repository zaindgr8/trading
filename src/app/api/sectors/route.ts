import { NextResponse } from "next/server";
import { getSectors, DpsRateLimited } from "@/lib/dps";

/** GET /api/sectors — DPS sector summary (38 sectors). */
export async function GET() {
  try {
    const data = await getSectors();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30" },
    });
  } catch (err) {
    if (err instanceof DpsRateLimited) {
      return NextResponse.json({ sectors: [], source: "unavailable", fetchedAt: new Date().toISOString() }, { status: 429 });
    }
    throw err;
  }
}
