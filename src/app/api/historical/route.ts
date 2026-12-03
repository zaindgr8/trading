import { NextResponse } from "next/server";
import { getHistorical, DpsRateLimited } from "@/lib/dps";

/** GET /api/historical?symbol=OGDC — DPS daily OHLCV history (15-min cache). */
export async function GET(request: Request) {
  const symbol = new URL(request.url).searchParams.get("symbol")?.trim().toUpperCase() ?? "";
  if (!symbol || !/^[A-Z0-9-]{1,12}$/.test(symbol)) {
    return NextResponse.json({ error: "symbol query param required" }, { status: 400 });
  }
  try {
    const data = await getHistorical(symbol);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60" },
    });
  } catch (err) {
    if (err instanceof DpsRateLimited) {
      return NextResponse.json({ symbol, bars: [], source: "unavailable", fetchedAt: new Date().toISOString() }, { status: 429 });
    }
    throw err;
  }
}
