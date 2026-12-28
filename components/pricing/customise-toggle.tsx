"use client";

/**
 * The workstation builder, folded behind one button (owner, 21 Dec 2026: the
 * pricing page went straight to a ₹4,000 order, "too much to ask"; ready-made
 * plans come first, then "Customise" for anyone who wants to set their own
 * hours and disk). Opens by itself when the link asks for #build.
 */

import { useEffect, useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export function CustomiseToggle({ children, cards = null }: { children: React.ReactNode; /** "RTX 5070 or RTX 5080", from the rate card. */ cards?: string | null }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#build") setOpen(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="build-panel"
        data-cf-cta={open ? "pricing_customise_close" : "pricing_customise_open"}
        className="cf-press flex w-full items-center justify-between gap-4 rounded-[20px] border border-rule-strong bg-paper px-5 py-4 text-left transition hover:border-ink sm:px-6"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue/10 text-blue">
            <SlidersHorizontal size={20} strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] leading-6 font-semibold text-ink">Customise your own</span>
            <span className="block text-[14px] leading-5 text-ink-2">{`Choose the ${cards ?? "GPU"}, your hours, and whether to keep your disk.`}</span>
          </span>
        </span>
        <ChevronDown size={22} className={`shrink-0 text-ink transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div id="build-panel" hidden={!open} className="pt-4">
        {children}
      </div>
    </div>
  );
}
