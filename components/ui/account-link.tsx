"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSignedIn } from "@/lib/use-signed-in";

/**
 * A call to action that depends on whether the visitor has an account (owner
 * bug, 1 Dec 2026: signed-in visitors still saw "Sign up" / "Get started").
 *
 *   signed out   the children, linking to `href` (sign-up by default)
 *   signed in    `inLabel`, linking to `inHref` (My Activity by default: the
 *                wallet, the builder and the Connect download are all there)
 *
 * Until the browser knows which (lib/use-signed-in.ts) the signed-out link is
 * in the HTML but not shown (.cf-auth-pending: visibility hidden, so the
 * layout does not move and nobody sees the wrong label). A <noscript> rule in
 * the root layout shows it again where scripts never run.
 */
export function AccountLink({
  href = "/signup",
  inHref = "/my-activity",
  inLabel = "Open My Activity",
  className,
  cta,
  children,
}: {
  href?: string;
  inHref?: string;
  inLabel?: ReactNode;
  className?: string;
  /** data-cf-cta for the site beacon. */
  cta?: string;
  children: ReactNode;
}) {
  const signedIn = useSignedIn();
  if (signedIn) {
    return (
      <Link href={inHref} className={className} data-cf-cta={cta ? `${cta}_signed_in` : undefined}>
        {inLabel}
      </Link>
    );
  }
  return (
    <Link href={href} className={`${className ?? ""} ${signedIn === null ? "cf-auth-pending" : ""}`} data-cf-cta={cta}>
      {children}
    </Link>
  );
}
