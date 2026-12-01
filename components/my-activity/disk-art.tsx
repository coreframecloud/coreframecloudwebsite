/**
 * My disk, drawn (owner, 1 Dec 2026: the disk pictures "look so off the design
 * theme"). The brand cover's ink style: thin ink outlines, a peach and a teal
 * wash, no 3D, no logos. A drive whose label window shows "your setup" (app
 * tiles and a settings line); the corner badge says the state:
 *   none  - dashed outline and a plus: not set up yet
 *   ready - a teal tick: kept between sessions
 *   busy  - three dots: being prepared, saved or removed
 *   due   - an exclamation: a renewal is unpaid
 * Decoration only (aria-hidden); the card says the same in words.
 */

type DiskState = "none" | "ready" | "busy" | "due";

const INK = "var(--color-ink)";
const TEAL = "#2a9d93";

export function DiskArt({ state = "ready", className = "" }: { state?: DiskState; className?: string }) {
  const dashed = state === "none" ? "5 5" : undefined;
  const line = { fill: "none", stroke: INK, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const badgeStroke = state === "due" ? "var(--color-destructive)" : state === "ready" ? TEAL : INK;
  return (
    <div aria-hidden="true" className={`relative isolate ${className}`}>
      <span className="absolute top-[14%] left-[8%] -z-10 h-[46%] w-[46%] rounded-full bg-[#f6b9a6] opacity-40 blur-xl" />
      <span className="absolute right-[8%] bottom-[10%] -z-10 h-[50%] w-[50%] rounded-full bg-[#8fd3cb] opacity-45 blur-xl" />
      <svg viewBox="0 0 168 116" className="h-auto w-full">
        {/* the drive: a flat 2.5-inch body, four screws, an edge connector */}
        <rect x="12" y="22" width="132" height="82" rx="10" {...line} fill="rgb(255 255 255 / 0.82)" strokeDasharray={dashed} />
        <g {...line} strokeWidth={1}>
          <circle cx="21" cy="31" r="2" /><circle cx="135" cy="31" r="2" /><circle cx="21" cy="95" r="2" /><circle cx="135" cy="95" r="2" />
        </g>
        <path d="M144 46 h5 v34 h-5" {...line} strokeWidth={1.2} strokeDasharray={dashed} />
        <path d="M146.5 51 v4 M146.5 59 v4 M146.5 67 v4 M146.5 75 v2" {...line} strokeWidth={1} />
        {/* label: "your setup" - three app tiles and a settings line */}
        <rect x="30" y="36" width="84" height="54" rx="6" {...line} strokeWidth={1.2} opacity={state === "none" ? 0.45 : 1} />
        <g opacity={state === "none" ? 0.35 : 1}>
          <rect x="38" y="44" width="16" height="12" rx="2.5" {...line} strokeWidth={1.1} />
          <rect x="58" y="44" width="16" height="12" rx="2.5" {...line} strokeWidth={1.1} stroke={TEAL} fill="rgb(143 211 203 / 0.35)" />
          <rect x="78" y="44" width="16" height="12" rx="2.5" {...line} strokeWidth={1.1} />
          <path d="M38 67 H104 M38 75 H84" {...line} strokeWidth={1.1} />
          <circle cx="98" cy="75" r="3.2" {...line} strokeWidth={1.1} />
        </g>
        {/* activity light */}
        <circle cx="127" cy="84" r="3" fill={state === "ready" ? TEAL : "none"} stroke={state === "ready" ? TEAL : INK} strokeWidth="1.2" />
        {/* state badge */}
        <circle cx="148" cy="22" r="13" fill="var(--color-paper)" stroke={badgeStroke} strokeWidth="1.6" />
        {state === "ready" ? <path d="M142 22.5 l4 4 l8 -8.5" {...line} stroke={TEAL} strokeWidth={2} /> : null}
        {state === "none" ? <path d="M148 16 v12 M142 22 h12" {...line} strokeWidth={1.8} /> : null}
        {state === "busy" ? (
          <g fill={INK}>
            <circle cx="143" cy="22" r="1.6" className="cf-disk-dot" />
            <circle cx="148" cy="22" r="1.6" className="cf-disk-dot" style={{ animationDelay: "160ms" }} />
            <circle cx="153" cy="22" r="1.6" className="cf-disk-dot" style={{ animationDelay: "320ms" }} />
          </g>
        ) : null}
        {state === "due" ? <path d="M148 15.5 v8 M148 28 v0.5" {...line} stroke="var(--color-destructive)" strokeWidth={2.2} /> : null}
      </svg>
    </div>
  );
}
