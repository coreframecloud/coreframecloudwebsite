"use client";

/**
 * RTX 5070 / RTX 5080 switch over the ready-made plans band (owner, 21 Dec 2026:
 * "add the 5080 switch"). The server renders one tile list per card; this only
 * chooses which one shows. The first card (the cheapest) is the default.
 */
import { useState } from "react";

export function CardSwitch({ labels, panes, where }: { labels: string[]; panes: React.ReactNode[]; where: string }) {
  const [i, setI] = useState(0);
  if (panes.length < 2) return <>{panes[0] ?? null}</>;
  return (
    <div>
      <div role="tablist" aria-label="GPU card" className="mt-5 inline-flex gap-1 rounded-full bg-white/10 p-1">
        {labels.map((l, n) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={i === n}
            data-cf-cta={`${where}_plans_card_${n}`}
            onClick={() => setI(n)}
            className={`min-h-10 rounded-full px-4 text-[14px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hl ${
              i === n ? "bg-white text-ink" : "text-white/80 hover:text-white"
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      {panes.map((p, n) => (
        <div key={n} role="tabpanel" hidden={i !== n}>
          {p}
        </div>
      ))}
    </div>
  );
}
