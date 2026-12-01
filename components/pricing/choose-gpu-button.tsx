"use client";

import { chooseInBuilder } from "@/lib/builder-gpu";

/**
 * "Choose" on a GPU row (owner, 1 Dec 2026): selects that card in the page's
 * "Build your workstation" builder and scrolls back up to it, where the
 * receipt and the yellow Pay are. An ink pill in the site's language (the
 * home hero's buttons), never a second yellow: Pay is the one primary action.
 */
export function ChooseGpuButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label={`Choose the ${name}`}
      onClick={() => chooseInBuilder(slug)}
      className={`cf-choose ${className}`}
    >
      Choose <span aria-hidden="true">↑</span>
    </button>
  );
}
