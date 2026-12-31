"use client";

/**
 * RTX 5070 / RTX 5080 switch over the ready-made plans band (owner, 21 Dec 2026:
 * "add the 5080 switch"). The server renders one tile list per card; this only
 * chooses which one shows. The first card (the cheapest) is the default.
 *
 * The passes section uses the same tabs (CardTabs, light tone) and, on /pricing,
 * the same shared card (useSharedCard), so both switches always agree.
 */
import { useSharedCard } from "@/components/pricing/plan-buy";
import { useSlideDir, useTabPill } from "@/lib/use-tab-pill";

export function CardTabs({
  labels,
  where,
  index,
  onChange,
  tone = "dark",
  className = "",
}: {
  labels: string[];
  where: string;
  index: number;
  onChange: (n: number) => void;
  tone?: "dark" | "light";
  className?: string;
}) {
  const dark = tone === "dark";
  // The fill slides between the cards (lib/use-tab-pill.ts); until it is measured the chosen tab paints its own.
  const { ref, pill, ready } = useTabPill<HTMLDivElement>(`${index}|${labels.join()}`);
  return (
    <div ref={ref} role="tablist" aria-label="GPU card" className={`relative inline-flex gap-1 rounded-full p-1 ${dark ? "bg-white/10" : "bg-ink/[0.06]"} ${className}`}>
      <span className={`cf-tab-pill rounded-full ${dark ? "bg-white" : "bg-ink"}`} {...pill} />
      {labels.map((l, n) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={index === n}
          data-cf-cta={`${where}_plans_card_${n}`}
          onClick={() => onChange(n)}
          className={`relative min-h-10 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
            dark ? "focus-visible:outline-white" : "focus-visible:outline-blue"
          } ${
            index === n
              ? dark
                ? `${ready ? "" : "bg-white"} text-ink`
                : `${ready ? "" : "bg-ink"} text-white`
              : dark
                ? "text-white/80 hover:text-white"
                : "text-ink-2 hover:text-ink"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function CardSwitch({
  labels,
  panes,
  where,
  caption,
}: {
  labels: string[];
  panes: React.ReactNode[];
  where: string;
  /** A plain line under the switch naming the chosen card, "{card}" filled in (owner, 31 Dec 2026: "be very clear"). */
  caption?: string;
}) {
  const [i, setI] = useSharedCard();
  const at = Math.min(i, Math.max(0, panes.length - 1));
  // Next card's plans come in from the right, the previous card's from the left.
  const dir = useSlideDir(at);
  if (panes.length < 2) return <>{panes[0] ?? null}</>;
  return (
    <div>
      <CardTabs labels={labels} where={where} index={at} onChange={setI} className="mt-5" />
      {caption ? (
        <p aria-live="polite" className="mt-2.5 text-[14px] leading-6 text-white/75">
          {caption.replace("{card}", labels[at] ?? "")}
        </p>
      ) : null}
      {panes.map((p, n) => (
        <div key={n} role="tabpanel" hidden={at !== n} data-cf-slide={dir ?? undefined}>
          {p}
        </div>
      ))}
    </div>
  );
}

/** The best saving on the card the switch has chosen ("Save up to 31%" on the 5070, 28% on the 5080). */
export function SaveUpTo({ values }: { values: number[] }) {
  const [i] = useSharedCard();
  const at = Math.min(i, Math.max(0, values.length - 1));
  return <>{values[at] || Math.max(0, ...values)}</>;
}
