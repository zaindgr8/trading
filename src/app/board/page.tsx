import type { Metadata } from "next";
import { BoardRoute } from "@/components/board";

export const metadata: Metadata = {
  title: "Trading Board — PSX Copilot",
  description:
    "Top movers by change and by volume from the DPS regular-market trading board, with session bid/offer depth where it exists.",
};

export default function Page() {
  return <BoardRoute />;
}
