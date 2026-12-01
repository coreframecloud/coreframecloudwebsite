/**
 * "There is more below" (owner, 1 Dec 2026: from the hero down nothing told a
 * visitor the builder was next). A small label and a down arrow in a yellow
 * disc that drifts a few pixels (.cf-cue-arrow in app/motion.css; still under
 * reduced motion). A plain in-page link to #build, so it works without script.
 * `tone="dark"` for the dark heroes.
 */
export function ScrollCue({
  href = "#build",
  label = "Configure your workstation",
  tone = "light",
  className = "",
}: {
  href?: string;
  label?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <a
      href={href}
      data-cf-cta="scroll_cue"
      className={`group inline-flex min-h-11 items-center gap-3 text-[13px] font-semibold tracking-[0.08em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 ${
        tone === "dark" ? "!text-white focus-visible:outline-white" : "text-ink focus-visible:outline-ink"
      } ${className}`}
    >
      <span>{label}</span>
      <span className="grid h-8 w-8 place-items-center rounded-full bg-hl text-hl-ink transition-transform duration-200 group-hover:translate-y-0.5">
        <svg viewBox="0 0 16 16" className="cf-cue-arrow h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" />
        </svg>
      </span>
    </a>
  );
}
