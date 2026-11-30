"use client";

import { useState } from "react";
import { track } from "@/lib/web-events";

/**
 * "On your phone? Send this page to your laptop" — an OPTION for phone
 * visitors, never instead of sign-up (owner, 30 Nov 2026: "we should not move
 * the mobile user completely to desktop. That should be an option for them").
 *
 * The funnel review showed most ad visitors arrive on a phone while the
 * product runs on a laptop. This opens the phone's own share sheet (WhatsApp
 * to themselves, email, AirDrop…) with the sign-up link; where there is no
 * share sheet it copies the link. Nothing is sent by us and nothing is
 * collected. Phones only (sm:hidden at the call site).
 *
 * Event: laptop_link {where, how: share|copy}.
 */
export function LaptopLink({ where, path = "/signup", className = "" }: { where: string; path?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const onClick = async () => {
    const url = `${location.origin}${path}${path.includes("?") ? "&" : "?"}utm_source=laptop_link&utm_medium=share&utm_content=${encodeURIComponent(where)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Coreframe: set up on my laptop", text: "Open this on my laptop to set up Coreframe.", url });
        track("laptop_link", { where, how: "share" });
        return;
      }
    } catch (e) {
      // The person closed the share sheet: nothing to do.
      if ((e as Error)?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("laptop_link", { where, how: "copy" });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* no clipboard: the button does nothing rather than break */
    }
  };

  return (
    <div className={`flex items-center justify-center gap-1 text-[14px] text-ink-2 ${className}`}>
      <span>On your phone?</span>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 items-center font-medium text-blue underline decoration-blue/40 underline-offset-4"
      >
        {copied ? "Link copied" : "Send the link to your laptop"}
      </button>
    </div>
  );
}
