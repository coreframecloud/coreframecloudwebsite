"use client";

/**
 * The plan pop-up, shared by the Side Project's "What's included"
 * (pack-included.tsx) and the passes' installed-software "i"
 * (software-info.tsx): a portal sheet that rises from the bottom on a phone
 * and centres on a wider screen. Focus moves to Close when it opens; Esc, a
 * click outside or Close shuts it (the caller returns focus to its opener).
 * No inline scripts, so it is fine under /pricing's CSP.
 */

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useExit } from "@/lib/use-exit";

const noSubscribe = () => () => {};
export function useIsClient(): boolean {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

export function InfoSheet({ title, onClose: closeNow, children }: { title: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const { closing, requestClose: onClose } = useExit(closeNow);
  const isClient = useIsClient();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeFn = useRef(onClose);
  useEffect(() => {
    closeFn.current = onClose;
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeFn.current();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [isClient]);

  if (!isClient) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
      data-closing={closing || undefined}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[22px] bg-paper text-ink shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-[22px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3 sm:px-6">
          <h2 id={titleId} className="font-heading text-[20px] leading-7 font-medium text-balance text-ink">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center text-ink-3 transition hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
          {children}
          <button type="button" onClick={onClose} className="cf-btn-secondary mt-4 min-h-[44px] w-full">
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
