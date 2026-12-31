/**
 * The bullets on a plan tile (lib/plan-bullets.ts): a blue tick for what is
 * included, a red cross and red text for what is not, a plain dot otherwise.
 * `onBlue` for the featured (filled blue) tile. A pass's disk line also gets
 * the installed-software "i" (software-info.tsx).
 */
import { Mark } from "@/components/ui/mark";
import { SoftwareInfo } from "@/components/pricing/software-info";
import type { PlanBullet } from "@/lib/plan-bullets";

export function PlanBulletList({ bullets, onBlue = false, className = "" }: { bullets: PlanBullet[]; onBlue?: boolean; className?: string }) {
  return (
    <ul className={`space-y-2 text-[14px] leading-5 ${onBlue ? "text-white" : "text-ink"} ${className}`}>
      {bullets.map((b) => (
        <li key={b.text} className="flex gap-2">
          {b.mark ? (
            <Mark yes={b.mark === "yes"} onBlue={onBlue} />
          ) : (
            <span aria-hidden="true" className="grid h-5 w-5 flex-none place-items-center">
              <span className={`h-1.5 w-1.5 rounded-full ${onBlue ? "bg-white/70" : "bg-ink-3"}`} />
            </span>
          )}
          <span className={b.mark === "no" ? (onBlue ? "font-medium text-white" : "font-medium text-destructive") : b.mark === "yes" ? "font-medium" : undefined}>
            {b.text}
            {b.software ? <SoftwareInfo info={b.software} onBlue={onBlue} /> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The one pill style on plan tiles: neutral ("New accounts"), save ("Save 24%"), or yellow (the featured plan's saving). */
export function PlanPill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "save" | "hl" | "onBlue" }) {
  const t =
    tone === "onBlue"
      ? "border-white/45 bg-transparent text-white"
      : tone === "hl"
      ? "border-transparent bg-hl text-hl-ink"
      : tone === "save"
        ? "border-blue/25 bg-blue-soft text-blue-ink"
        : "border-rule bg-paper text-ink-2";
  return <span className={`inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 text-[12px] font-semibold ${t}`}>{children}</span>;
}

/** GPU tags on plan cards (colour preview, 31 Dec 2026): on unless the build sets
 *  NEXT_PUBLIC_CF_GPU_TAGS=0, so both looks can be shown to the owner. */
export const SHOW_GPU_TAGS = process.env.NEXT_PUBLIC_CF_GPU_TAGS !== "0";

/**
 * Which card a plan runs on, as a small tag: RTX 5080 = solid FRAME blue, RTX 5070 =
 * outlined in FRAME blue on white (so it does not read as the light-blue "Save" pill).
 * On a blue (featured) tile the tag turns white so it still reads.
 */
export function GpuChip({ name, onBlue = false }: { name: string; onBlue?: boolean }) {
  const t = onBlue
    ? "border-transparent bg-white text-blue-ink"
    : /5080/.test(name)
      ? "border-blue bg-blue text-white"
      : "border-blue bg-white text-blue-ink";
  return <span className={`inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full border-[1.5px] px-2.5 text-[12px] font-semibold ${t}`}>{name}</span>;
}
