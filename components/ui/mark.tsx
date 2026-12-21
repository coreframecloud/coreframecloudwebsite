/**
 * The yes / no marker for plan rows (owner, 21 Dec 2026: the tick and cross were
 * off-centre and too faint). Drawn as SVG so the glyph sits in the exact centre
 * of its circle at any font, and solid enough to read at a glance.
 *   yes: solid blue circle, white tick.   no: solid red circle, white cross
 *   (owner, 21 Dec 2026: "the no mark must be red", the destructive token).
 * On a blue tile (`onBlue`) the tick inverts to a white circle, blue tick.
 * Size it to the row's line height and nudge it with `className` (e.g. mt-0.5).
 */
export function Mark({ yes, className = "", onBlue = false }: { yes: boolean; className?: string; onBlue?: boolean }) {
  const tone = yes ? (onBlue ? "bg-white text-blue" : "bg-blue text-white") : "bg-destructive text-white";
  return (
    <span aria-hidden="true" className={`grid h-5 w-5 flex-none place-items-center rounded-full ${tone} ${className}`}>
      {yes ? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
          <path d="M3.2 8.4l3.1 3.1 6.5-6.8" />
        </svg>
      ) : (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" className="h-2.5 w-2.5">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      )}
    </span>
  );
}

/** A bare tick for feature lists ("✓ 2 to 10 TB shared storage"), centred on the first line. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`h-4 w-4 flex-none text-blue ${className}`}>
      <path d="M3.2 8.4l3.1 3.1 6.5-6.8" />
    </svg>
  );
}
