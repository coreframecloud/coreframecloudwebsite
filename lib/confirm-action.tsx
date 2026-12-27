"use client";

/**
 * In-page confirm (owner, 27 Dec 2026): replaces window.confirm's "OK / Cancel".
 * The title is a verb + noun question ("Remove Priya from the team?") and the main
 * button repeats that action ("Remove from team"), so nobody has to read the text
 * to know what "OK" does. Resolves true only when the action button is pressed.
 */
import { createRoot } from "react-dom/client";
import { useEffect, useRef } from "react";
import { useExit } from "@/lib/use-exit";

export type ConfirmOptions = {
  title: string;
  body?: string;
  /** The action, as a verb + noun: "Remove from team", "Revoke invite". */
  action: string;
  cancel?: string;
  danger?: boolean;
};

function ConfirmDialog({ o, done }: { o: ConfirmOptions; done: (ok: boolean) => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const { closing, requestClose } = useExit(done);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") requestClose(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose]);
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="cf-confirm-title"
      data-closing={closing || undefined}
      onClick={() => requestClose(false)}
    >
      <div className="cf-glass w-full max-w-md rounded-cf p-6" onClick={(e) => e.stopPropagation()}>
        <h2 id="cf-confirm-title" className="font-heading text-[19px] leading-7 font-semibold text-ink">{o.title}</h2>
        {o.body ? <p className="mt-2 text-[15px] leading-6 text-ink-2">{o.body}</p> : null}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={cancelRef} type="button" className="cf-btn-secondary min-h-[44px]" onClick={() => requestClose(false)}>
            {o.cancel ?? "Cancel"}
          </button>
          <button
            type="button"
            className={`min-h-[44px] ${o.danger ? "rounded-cf bg-destructive px-5 font-semibold text-white hover:opacity-90" : "cf-btn-primary"}`}
            onClick={() => requestClose(true)}
          >
            {o.action}
          </button>
        </div>
      </div>
    </div>
  );
}

export function confirmAction(o: ConfirmOptions): Promise<boolean> {
  if (typeof document === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const done = (ok: boolean) => {
      root.unmount();
      host.remove();
      resolve(ok);
    };
    root.render(<ConfirmDialog o={o} done={done} />);
  });
}
