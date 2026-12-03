import { NextResponse } from "next/server";
import { getMarketWatch, DpsRateLimited, type MarketKind } from "@/lib/dps";

/**
 * GET /api/market-watch?market=regular|futures|csf|debt
 * Server-side cached DPS Market Watch (5-min TTL). The client never
 * calls DPS directly. DPS has no official public API — see src/lib/dps.ts
 * for the licensing flag.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const market = (url.searchParams.get("market") ?? "regular") as MarketKind;
  const kind: MarketKind = ["regular", "futures", "csf", "debt"].includes(market) ? market : "regular";
  try {
    const data = await getMarketWatch(kind);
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
