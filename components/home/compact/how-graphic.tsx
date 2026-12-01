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

/** A three-fan graphics card in the ink style of the brand cover (1 Dec 2026), centred. */
function Gpu() {
  return (
    <svg viewBox="0 0 212 90" className="h-auto w-[180px] sm:w-[200px]" aria-hidden="true">
      <g {...ink}>
        <path d="M14 10 H6 V72 H14" />
        <rect x="14" y="6" width="192" height="68" rx="9" />
        <rect x="22" y="14" width="176" height="52" rx="6" strokeWidth="1.1" />
        <circle cx="52" cy="40" r="20" /><circle cx="52" cy="40" r="4.4" /><path d="M57.2 40.0 Q65.9 41.4 67.0 50.7" strokeWidth="1" /><path d="M56.0 43.3 Q61.8 50.0 56.6 57.8" strokeWidth="1" /><path d="M52.9 45.1 Q53.0 54.0 44.1 56.6" strokeWidth="1" /><path d="M49.4 44.5 Q43.8 51.4 35.3 47.6" strokeWidth="1" /><path d="M47.1 41.8 Q38.4 43.5 34.3 35.1" strokeWidth="1" /><path d="M47.1 38.2 Q39.4 33.9 41.6 24.8" strokeWidth="1" /><path d="M49.4 35.5 Q46.2 27.2 53.8 21.7" strokeWidth="1" /><path d="M52.9 34.9 Q55.8 26.5 65.1 27.1" strokeWidth="1" /><path d="M56.0 36.7 Q63.6 32.1 70.3 38.6" strokeWidth="1" /><circle cx="106" cy="40" r="20" /><circle cx="106" cy="40" r="4.4" /><path d="M111.2 40.0 Q119.9 41.4 121.0 50.7" strokeWidth="1" /><path d="M110.0 43.3 Q115.8 50.0 110.6 57.8" strokeWidth="1" /><path d="M106.9 45.1 Q107.0 54.0 98.1 56.6" strokeWidth="1" /><path d="M103.4 44.5 Q97.8 51.4 89.3 47.6" strokeWidth="1" /><path d="M101.1 41.8 Q92.4 43.5 88.3 35.1" strokeWidth="1" /><path d="M101.1 38.2 Q93.4 33.9 95.6 24.8" strokeWidth="1" /><path d="M103.4 35.5 Q100.2 27.2 107.8 21.7" strokeWidth="1" /><path d="M106.9 34.9 Q109.8 26.5 119.1 27.1" strokeWidth="1" /><path d="M110.0 36.7 Q117.6 32.1 124.3 38.6" strokeWidth="1" /><circle cx="160" cy="40" r="20" /><circle cx="160" cy="40" r="4.4" /><path d="M165.2 40.0 Q173.9 41.4 175.0 50.7" strokeWidth="1" /><path d="M164.0 43.3 Q169.8 50.0 164.6 57.8" strokeWidth="1" /><path d="M160.9 45.1 Q161.0 54.0 152.1 56.6" strokeWidth="1" /><path d="M157.4 44.5 Q151.8 51.4 143.3 47.6" strokeWidth="1" /><path d="M155.1 41.8 Q146.4 43.5 142.3 35.1" strokeWidth="1" /><path d="M155.1 38.2 Q147.4 33.9 149.6 24.8" strokeWidth="1" /><path d="M157.4 35.5 Q154.2 27.2 161.8 21.7" strokeWidth="1" /><path d="M160.9 34.9 Q163.8 26.5 173.1 27.1" strokeWidth="1" /><path d="M164.0 36.7 Q171.6 32.1 178.3 38.6" strokeWidth="1" />
        <path d="M58 74 V80 H156 V74" />
        <path d="M64 78 v5" strokeWidth="1" /><path d="M71 78 v5" strokeWidth="1" /><path d="M78 78 v5" strokeWidth="1" /><path d="M85 78 v5" strokeWidth="1" /><path d="M92 78 v5" strokeWidth="1" /><path d="M99 78 v5" strokeWidth="1" /><path d="M106 78 v5" strokeWidth="1" /><path d="M113 78 v5" strokeWidth="1" /><path d="M120 78 v5" strokeWidth="1" /><path d="M127 78 v5" strokeWidth="1" /><path d="M134 78 v5" strokeWidth="1" /><path d="M141 78 v5" strokeWidth="1" /><path d="M148 78 v5" strokeWidth="1" />
        <path d="M168 6 V1 H190 V6" />
      </g>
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

        {/* The cloud workstation, mirroring the laptop: drawing, then name,
            then three facts as quiet chips (owner, 1 Dec 2026: centred, one font). */}
        <div className="flex w-full max-w-[360px] shrink-0 flex-col items-center text-center sm:w-[320px]">
          <div
            className="flex w-full justify-center rounded-[22px] border px-5 py-5"
            style={{ background: "var(--g-card)", borderColor: "var(--g-rule)" }}
          >
            <Gpu />
          </div>
          <p className="mt-3 font-heading text-[16px] leading-5 font-medium" style={{ color: "var(--g-ink)" }}>Your cloud workstation</p>
          <p className="text-[13px] leading-5" style={{ color: "var(--g-sub)" }}>RTX GPU · 16–96 GB VRAM</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-1.5 text-[12.5px] leading-5" style={{ color: "var(--g-ink)" }}>
            {["Windows + your apps", "Files kept in India"].map((t) => (
              <li key={t} className="rounded-full border px-2.5 py-0.5" style={{ borderColor: "var(--g-rule)" }}>{t}</li>
            ))}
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
