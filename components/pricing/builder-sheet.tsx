"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PayBuilder } from "@/components/pricing/pay-builder";
import type { VisitorBuilderData } from "@/lib/offer-ladder";
import { useExit } from "@/lib/use-exit";

/**
 * "Pick a GPU" on the home page's GPU card (owner, 1 Dec 2026: pay on the
 * same page, no navigation): opens "Build your workstation" in a sheet over
 * the page, with the same receipt and yellow Pay as /pricing. Pay is the
 * sign-up CTA (lib/gpu-start.ts). Rendered into <body> so the dark hero's
 * colours do not leak into the light sheet. Escape, the close button and a
 * click on the backdrop close it; focus goes to the close button on open
 * and back to the opener on close.
 */
export function BuilderSheetButton({
  data,
  label,
  className,
  where,
}: {
  data: VisitorBuilderData;
  label: string;
  className?: string;
  where: string;
}) {
  const [open, setOpen] = useState(false);
  const { closing, requestClose: closeSheet } = useExit(() => setOpen(false));
  const opener = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    window.addEventListener("keydown", onKey);
    const back = opener.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      back?.focus();
    };
  }, [open, closeSheet]);

  return (
    <>
      <button ref={opener} type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)} data-cf-cta={where}>
        {label}
      </button>
      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
              data-closing={closing || undefined}
              onClick={() => closeSheet()}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="sheet-build-title"
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-paper px-4 pt-4 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] sm:max-h-[calc(100dvh-2rem)] sm:max-w-[1080px] sm:rounded-[24px] sm:px-6 sm:pt-5 xl:max-w-[1200px]"
              >
                <div className="flex items-center justify-between gap-3 pb-3">
                  <div className="min-w-0">
                    <h2 id="sheet-build-title" className="font-heading text-[22px] leading-7 font-medium text-ink sm:text-[26px] sm:leading-8">
                      Build your workstation
                    </h2>
                    <p className="text-[14px] leading-5 text-ink-2">Pick a GPU and your hours. The total updates as you go.</p>
                  </div>
                  <button
                    ref={closeBtn}
                    type="button"
                    onClick={() => closeSheet()}
                    aria-label="Close"
                    className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[18px] text-ink-2 transition hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
                  >
                    ✕
                  </button>
                </div>
                <div className="pb-4 sm:pb-6">
                  <PayBuilder
                    data={data}
                    where={where}
                    layout={{ heading: null, headingId: "sheet-build", stickyBar: "sticky", reel: { where: `${where}_sheet` } }}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
