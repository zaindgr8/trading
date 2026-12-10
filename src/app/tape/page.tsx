import type { Metadata } from "next";
import { TapeRoute } from "@/components/tape";

export const metadata: Metadata = {
  title: "Tape — PSX Copilot",
  description:
    "Real NCCPL UIN settlement data for 13 Nov–10 Dec 2026, with the 3–4 day moving average and FIPI/LIPI flows.",
};

export default function Page() {
  return <TapeRoute />;
}
