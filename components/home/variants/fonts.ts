import { Bricolage_Grotesque, Instrument_Serif, Inter_Tight } from "next/font/google";

/**
 * One display face per home layout under review (27 Dec 2026). Body copy stays
 * Inter in all three (the header, footer and every other page use it), and the
 * time counter uses the site's monospace. Each face is loaded only by the
 * preview route that uses it.
 */

/** Layout A: Inter Tight. Inter's own display cut, so headline and body read as one family. */
export const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-inter-tight",
  display: "swap",
});

/** Layout B: Instrument Serif, roman and italic. The site already sets its statement lines in the italic. */
export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

/** Layout C: Bricolage Grotesque. A heavier grotesque with some character, for one big statement. */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-bricolage",
  display: "swap",
});
