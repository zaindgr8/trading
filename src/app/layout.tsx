import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import SiteShell from "@/components/SiteShell";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "PSX Copilot — An analyst in your pocket for the PSX",
  description:
    "Analyse any PSX ticker in plain language: forensics, valuation, NCCPL tape, corporate actions — with a score and the exact reasons. Research, not advice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
