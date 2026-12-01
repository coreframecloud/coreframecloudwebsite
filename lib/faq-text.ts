/**
 * A pointer answer as one plain paragraph, for FAQPage structured data and
 * anywhere else that needs text (owner, 1 Dec 2026: answers are written as
 * pointers, "Lead.\n- One\n- Two", which <FaqList/> draws as a list):
 * "Lead.\n- One\n- Two" -> "Lead. One. Two." A plain sentence passes through.
 */
export function plainAnswer(a: string): string {
  if (!a.includes("\n")) return a;
  return a
    .split("\n")
    .map((l) => l.trim().replace(/^- /, ""))
    .filter(Boolean)
    .map((l) => (/[.!?:]$/.test(l) ? l : `${l}.`))
    .join(" ");
}
