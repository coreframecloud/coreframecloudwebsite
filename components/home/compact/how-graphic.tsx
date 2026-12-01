import type { CSSProperties } from "react";

/**
 * "What is Coreframe?" as one picture (owner, 1 Dec 2026, third pass: explain
 * it graphically before asking anyone to pay). Your laptop on one side, the
 * cloud workstation on the other, a dashed stream between them, and the three
 * steps as labels on a line under it. The look is the LinkedIn cover's: ink
 * outlines, a peach and a teal wash, Poppins labels.
 *
 * The drawings are inline SVG; every word is real text beside them, so it
 * stays readable on a phone (the picture stacks top to bottom there) and a
 * crawler reads it. Colours are custom properties set here from `tone`, so
 * the same drawing sits on a light band or a dark one. The stream's dashes
 * drift (.cf-stream in app/motion.css) and stand still under reduced motion.
 *
 * Words: "16–96 GB VRAM" is the owner's approved range wording; the rest
 * restates the home page's own "What is Coreframe?" answer. No price here.
 */

const TONES: Record<"light" | "dark", Record<string, string>> = {
  light: {
    "--g-ink": "var(--color-ink)",
    "--g-sub": "var(--color-ink-2)",
    "--g-card": "rgb(255 255 255 / 0.72)",
    "--g-rule": "oklch(17.74% 0.0044 264.46 / 0.16)",
    "--g-stream": "var(--cfx-teal-ink)",
    "--g-wash-a": "#f6b9a6",
    "--g-wash-b": "#8fd3cb",
    "--g-wash-o": "0.55",
  },
  dark: {
    "--g-ink": "#ffffff",
    "--g-sub": "rgb(255 255 255 / 0.72)",
    "--g-card": "rgb(255 255 255 / 0.06)",
    "--g-rule": "rgb(255 255 255 / 0.2)",
    "--g-stream": "#8fd3cb",
    "--g-wash-a": "#ee7a5a",
    "--g-wash-b": "#2a9d93",
    "--g-wash-o": "0.28",
  },
};

const ink = { fill: "none", stroke: "var(--g-ink)", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Laptop() {
  return (
    <svg viewBox="0 0 120 84" className="h-auto w-[104px] sm:w-[120px]" aria-hidden="true">
      <g {...ink}>
        <rect x="18" y="6" width="84" height="56" rx="4" />
        <path d="M6 72h108l-8-8H14z" />
        <rect x="25" y="13" width="70" height="7" rx="1.5" strokeWidth="1.1" stroke="var(--g-stream)" />
        <rect x="27" y="27" width="17" height="12" rx="1.5" strokeWidth="1.1" />
        <rect x="49" y="27" width="17" height="12" rx="1.5" strokeWidth="1.1" />
        <path d="M27 47h58M27 53h38" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

/** A three-fan graphics card, outline only. */
function Gpu() {
  const fan = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy="36" r="19" />
      <circle cx={cx} cy="36" r="4.5" />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M${cx} 31.5 q7 -5 4 -13`} strokeWidth="1" transform={`rotate(${a} ${cx} 36)`} />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 200 72" className="h-auto w-full max-w-[220px]" aria-hidden="true">
      <g {...ink}>
        <rect x="4" y="6" width="192" height="60" rx="8" />
        <rect x="11" y="13" width="178" height="46" rx="5" strokeWidth="1.1" />
        {[42, 100, 158].map(fan)}
      </g>
    </svg>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" className="mt-[3px] h-4 w-4 flex-none" fill="none" stroke="var(--g-stream)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  );
}

export function HowGraphic({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <figure
      data-tone={tone}
      className={`relative isolate min-w-0 ${className}`}
      style={TONES[tone] as CSSProperties}
      aria-label="How Coreframe works: a cloud workstation with an RTX GPU, Windows and your software, streamed to your laptop and billed by the minute."
    >
      {/* The washes: two soft blobs behind the drawing, decoration only. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <span className="absolute top-[6%] left-[22%] h-[26%] w-[56%] rounded-full blur-3xl sm:top-[14%] sm:left-[2%] sm:h-[46%] sm:w-[24%]" style={{ background: "var(--g-wash-a)", opacity: "var(--g-wash-o)" }} />
        <span className="absolute right-[14%] bottom-[22%] h-[40%] w-[72%] rounded-full blur-3xl sm:right-[8%] sm:bottom-[26%] sm:h-[50%] sm:w-[34%]" style={{ background: "var(--g-wash-b)", opacity: "var(--g-wash-o)" }} />
      </div>

      <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-0">
        {/* Your laptop */}
        <div className="flex shrink-0 flex-col items-center text-center sm:w-[150px]">
          <Laptop />
          <p className="mt-2 font-heading text-[16px] leading-5 font-medium" style={{ color: "var(--g-ink)" }}>Your laptop</p>
          <p className="text-[13px] leading-5" style={{ color: "var(--g-sub)" }}>Windows or Mac</p>
        </div>

        {/* The stream: across on a desktop, down on a phone. */}
        <div className="flex min-w-0 flex-col items-center sm:flex-1 sm:px-2">
          <p className="hidden text-center font-heading text-[14px] leading-5 font-medium sm:block" style={{ color: "var(--g-ink)" }}>Streamed to you</p>
          <svg viewBox="0 0 200 24" preserveAspectRatio="none" className="hidden h-6 w-full sm:block" aria-hidden="true">
            <path className="cf-stream" d="M196 12 C150 2 110 22 12 12" fill="none" stroke="var(--g-stream)" strokeWidth="1.8" strokeDasharray="6 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M20 6 L8 12 L20 18" fill="none" stroke="var(--g-stream)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg viewBox="0 0 24 44" className="h-11 w-6 sm:hidden" aria-hidden="true">
            <path className="cf-stream" d="M12 42 V8" fill="none" stroke="var(--g-stream)" strokeWidth="1.8" strokeDasharray="6 6" strokeLinecap="round" />
            <path d="M6 12 L12 3 L18 12" fill="none" stroke="var(--g-stream)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="text-center text-[13px] leading-5" style={{ color: "var(--g-sub)" }}>
            <span className="sm:hidden">Streamed to you, </span>billed by the minute
          </p>
        </div>

        {/* The cloud workstation */}
        <div
          className="w-full max-w-[340px] shrink-0 rounded-[20px] border p-4 sm:w-[300px] sm:p-5"
          style={{ background: "var(--g-card)", borderColor: "var(--g-rule)" }}
        >
          <p className="font-heading text-[16px] leading-5 font-medium" style={{ color: "var(--g-ink)" }}>Your cloud workstation</p>
          <div className="mt-3">
            <Gpu />
          </div>
          <ul className="mt-3 space-y-1.5 text-[14px] leading-5" style={{ color: "var(--g-ink)" }}>
            <li className="flex gap-2"><Tick />RTX GPU, 16–96 GB VRAM</li>
            <li className="flex gap-2"><Tick />Windows + your software installed</li>
            <li className="flex gap-2"><Tick />Files kept in India</li>
          </ul>
        </div>
      </div>

      {/* The three steps, as labels on one line. */}
      <ol className="mt-5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-t pt-4 text-[13px] sm:gap-x-2 sm:text-[13.5px] leading-5 sm:mt-6" style={{ borderColor: "var(--g-rule)", color: "var(--g-ink)" }}>
        {["Sign up", "Top up", "Launch in Connect"].map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true" style={{ color: "var(--g-stream)" }}>→</span> : null}
            <span className="grid h-5 w-5 place-items-center rounded-full text-[11.5px] font-semibold" style={{ background: "var(--g-ink)", color: tone === "dark" ? "var(--color-night)" : "#fff" }}>{i + 1}</span>
            <span className="font-medium">{s}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
