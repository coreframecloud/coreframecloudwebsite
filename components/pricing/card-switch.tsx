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
  return (
    <div role="tablist" aria-label="GPU card" className={`inline-flex gap-1 rounded-full p-1 ${dark ? "bg-white/10" : "bg-ink/[0.06]"} ${className}`}>
      {labels.map((l, n) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={index === n}
          data-cf-cta={`${where}_plans_card_${n}`}
          onClick={() => onChange(n)}
          className={`min-h-10 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
            dark ? "focus-visible:outline-white" : "focus-visible:outline-blue"
          } ${
            index === n
              ? dark
                ? "bg-white text-ink"
                : "bg-ink text-white"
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

export function CardSwitch({ labels, panes, where }: { labels: string[]; panes: React.ReactNode[]; where: string }) {
  const [i, setI] = useSharedCard();
  if (panes.length < 2) return <>{panes[0] ?? null}</>;
  const at = Math.min(i, panes.length - 1);
  return (
    <div>
      <CardTabs labels={labels} where={where} index={at} onChange={setI} className="mt-5" />
      {panes.map((p, n) => (
        <div key={n} role="tabpanel" hidden={at !== n}>
          {p}
        </div>
      ))}
    </div>
  );
}
