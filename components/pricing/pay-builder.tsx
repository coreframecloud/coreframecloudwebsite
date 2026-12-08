"use client";

/**
 * The "Build your workstation" builder for the public pages (/pricing,
 * /usd/pricing, the home page's sheet), signed in or not (owner, 1 Dec 2026).
 *
 *   Signed out: the visitor builder in the page's currency; Pay is "Sign up
 *   and pay", the same route as Launch (sign-up, then the payment step with
 *   this amount, lib/gpu-start.ts).
 *
 *   Signed in (lib/session.ts isSignedIn, the site's usual check): the
 *   account's own numbers, as in My Activity (wallet status: intro offer,
 *   second top-up, bulk tiers, the account's currency; first-disk price from
 *   /me/persistent-workstation), and "Pay ₹X" goes to the payment step in
 *   My Activity (/my-activity?topup=1&gpu=..&amount=..&disk=..), where the
 *   top-up dialog opens preselected. Nothing about payments is decided here.
 *
 * WHY PAYMENT IS NOT ON THIS PAGE (8 Dec 2026, owner: "balance both security
 * and functionality"). Public pages are prerendered with the lighter CSP
 * ('unsafe-inline', lib/page-policy.ts); My Activity keeps the strict nonce
 * policy. Razorpay checkout therefore only ever opens on a strict page. The
 * cost is one page load between Pay and the payment sheet.
 */

import { useEffect, useState, type ComponentProps } from "react";
import { useSignedIn } from "@/lib/use-signed-in";
import { WorkstationBuilder, type BuilderResult } from "@/components/pricing/workstation-builder";
import BuildWorkstationPanel, { type BuilderWallet } from "@/components/wallet/build-workstation-panel";
import type { BulkTier } from "@/components/wallet/top-up-dialog";
import { apiFetch } from "@/lib/session";
import { API_BASE } from "@/lib/api-base";
import { useRateCard } from "@/lib/use-rate-card";
import { introOfferFor, introOfferForAccount, type AccountIntroOffer } from "@/lib/rate-card";
import { parseCurrency } from "@/lib/money";
import { startGpu } from "@/lib/gpu-start";
import type { VisitorBuilderData } from "@/lib/offer-ladder";

type Layout = Partial<
  Pick<ComponentProps<typeof WorkstationBuilder>, "heading" | "headingId" | "lead" | "stickyBar" | "stickyFrom" | "reel" | "initialGpu">
>;

type Wallet = BuilderWallet &
  AccountIntroOffer & {
    wallet_currency?: string | null;
    country_code?: string | null;
    bulk_topup_tiers?: BulkTier[] | null;
  };

export function PayBuilder({ data, where, layout = {} }: { data: VisitorBuilderData; where: string; layout?: Layout }) {
  // null until the browser has read its own storage (lib/use-signed-in.ts):
  // the label is then a plain "Pay", never "Sign up and pay" shown to someone
  // who is signed in (owner bug, 1 Dec 2026).
  const known = useSignedIn();
  const signedIn = known === true;
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [failed, setFailed] = useState(false);
  const card = useRateCard(signedIn);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    apiFetch(`${API_BASE}/me/wallet`, { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Wallet>) : null))
      .then((w) => {
        if (!live) return;
        if (w) setWallet(w);
        else setFailed(true);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [signedIn]);

  // Signed out, or the account could not be read: the visitor builder.
  if (!signedIn || failed) {
    return <WorkstationBuilder {...data} second={null} where={where} payWord={known === null ? "Pay" : "Sign up and pay"} {...layout} />;
  }

  // Signed in (team members too): the payment step on My Activity, a strict page.
  const onPay = (r: BuilderResult) => {
    startGpu({ gpu: r.gpuSlug, amount: r.amount > 0 ? r.amount : null, disk: r.diskGb }, where);
  };

  const cur = parseCurrency(wallet?.wallet_currency) ?? data.currency;
  const introOffer = wallet && card ? introOfferForAccount(introOfferFor(card, cur), wallet) : null;

  return (
    <>
      {wallet && card ? (
        <BuildWorkstationPanel
          card={card}
          currency={cur}
          wallet={wallet}
          introOffer={introOffer}
          onPay={onPay}
          layout={{ ...layout, where }}
        />
      ) : (
        // While the wallet loads: the page's own numbers, already saying "Pay".
        <WorkstationBuilder {...data} second={null} where={where} onPay={onPay} {...layout} />
      )}
    </>
  );
}
