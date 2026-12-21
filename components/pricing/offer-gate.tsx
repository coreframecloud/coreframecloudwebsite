"use client";

/**
 * New-account offers (The Warm-up, The Side Project) hide for a signed-in
 * account that cannot buy them (owner, 21 Dec 2026: a paid account still saw
 * them on /pricing). The API decides: /customer/gpu-extras sends each offer
 * only to an account that may buy it, or already holds one. Signed out, or
 * not known yet: shown, as the page is for new visitors first.
 */

import { useSignedIn } from "@/lib/use-signed-in";
import { useGpuExtras } from "@/components/my-activity/gpu-extras";

export function OfferGate({ offer, children }: { offer: "starter_offer" | "project_pack"; children: React.ReactNode }) {
  const signedIn = useSignedIn();
  const { extras } = useGpuExtras(signedIn === true);
  if (signedIn === true && extras) {
    const o = extras[offer] as { eligible?: boolean } | null | undefined;
    if (!o || o.eligible !== true) return null;
  }
  return <>{children}</>;
}
