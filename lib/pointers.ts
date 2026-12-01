/**
 * Prose into pointers (owner's standing rule, 1 Dec 2026: every explainer and
 * answer is crisp and pointer-based; no paragraphs where bullets work).
 *
 * Hand-written pointers use "Lead.\n- point\n- point" and are taken as they
 * are. Any other text of two or more sentences is split at its sentence ends,
 * one pointer per sentence, with the words unchanged, so a fact can never be
 * altered by this function: it only changes how the same sentences are laid
 * out. A short opening such as "Yes." or "No." stays as the lead. One
 * sentence stays a sentence.
 */
export type Pointers = { lead: string | null; points: string[] };

/** Abbreviations whose full stop does not end a sentence. */
const ABBREV = /\b(incl|excl|approx|e\.g|i\.e|vs|Rs|etc|St|Dr|Mr|Ms|Mrs|Pvt|Ltd|Inc|Jr|Sr|U\.S|U\.K|a\.m|p\.m)\.$/i;

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let cur = "";
  // Split after . ! ? when a new sentence plainly starts (capital, digit, quote, currency sign).
  const parts = text.trim().split(/(?<=[.!?])\s+(?=["'“‘(]?[A-Z0-9₹$])/);
  for (const part of parts) {
    cur = cur ? `${cur} ${part}` : part;
    // "incl. GST": the stop belonged to an abbreviation, keep going.
    if (ABBREV.test(cur)) continue;
    out.push(cur);
    cur = "";
  }
  if (cur) out.push(cur);
  return out;
}

export function toPointers(text: string): Pointers {
  const t = text.trim();
  if (t.includes("\n")) {
    const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);
    const lead = lines.filter((l) => !l.startsWith("- ")).join(" ");
    return { lead: lead || null, points: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)) };
  }
  const s = splitSentences(t);
  if (s.length < 2) return { lead: t, points: [] };
  // "Yes." / "No." / "Yes, during a session." open the answer; the rest are the pointers.
  const first = s[0];
  const short = first.split(/\s+/).length <= 5;
  const rest = short ? s.slice(1) : s;
  if (short && rest.length < 2) return { lead: t, points: [] };
  return { lead: short ? first : null, points: rest.map((p) => p.replace(/\.$/, "")) };
}
