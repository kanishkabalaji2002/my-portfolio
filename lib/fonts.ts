import { DM_Mono, DM_Serif_Display, Geist_Mono } from "next/font/google";

/** DM Mono (weights 400 and 500). */
export const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"] });

/** Shared DM Serif Display instance (weight 400). Prefer General Sans on site surfaces. */
export const caseSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
});

/** Geist Mono for nav tabs and Lab labels/captions. Exposed as `--font-geist-mono`. */
export const monoFont = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});
