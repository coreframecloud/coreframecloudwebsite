"use client";

import { chooseInBuilder } from "@/lib/builder-gpu";

/**
 * A software page's "Start on <card>" (1 Dec 2026): selects that card in the
 * page's "Build your workstation" builder and scrolls to it, where the
 * receipt and Pay are, instead of leaving the page for sign-up first.
 */
export function ChooseStartButton({
  slug,
  name,
  className = "cf-btn-go w-full sm:w-auto sm:px-12",
  where,
}: {
  slug: string;
  name: string;
  className?: string;
  where: string;
}) {
  return (
    <button type="button" className={className} data-cf-cta={where} onClick={() => chooseInBuilder(slug)}>
      Start on {name} <span aria-hidden>→</span>
    </button>
  );
}
