import { NextResponse } from "next/server";
import {
  fetchLiveIndices,
  fetchLiveQuotes,
  LIVE_SOURCE,
} from "@/lib/live";
import { TICKERS } from "@/data/tickers";

/**
 * GET /api/live?symbols=OGDC,LUCK,PIBTL
 * No `symbols` param = all 30 system tickers.
 * Response: { fetchedAt, source, delayed, quotes[], indices[] }.
 * Every quote carries its own exchange timestamp. A failed symbol is
 * returned as status "unavailable" — never invented. The client falls back
 * to the labelled Dec 2026 snapshot when live data is unavailable.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const param = url.searchParams.get("symbols");
  const symbols = param
    ? param
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 60)
    : TICKERS.map((t) => t.symbol);

  const [quotes, indices] = await Promise.all([
    fetchLiveQuotes(symbols),
    fetchLiveIndices(),
  ]);

  return NextResponse.json(
    {
      fetchedAt: new Date().toISOString(),
      source: LIVE_SOURCE,
      delayed: true,
      note: "Delayed PSX prices via PSX Lens (published after the 15:30 PKT close). Not real-time ticks. NCCPL UIN / FIPI-LIPI are daily files and are not part of this endpoint — see the Tape section for the labelled Dec 2026 snapshot.",
      quotes,
      indices: indices.filter((i) =>
        ["KSE100", "KSE30", "KMI30", "ALLSHR"].includes(i.indexId),
      ),
    },
    {
      headers: {
        // Short edge cache; the server layer already caches upstream for 60s.
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
      },
    },
  );
}
