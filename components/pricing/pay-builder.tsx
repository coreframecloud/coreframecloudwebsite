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
 *   /me/persistent-workstation), and "Pay ₹X" opens the EXISTING top-up
 *   dialog (components/wallet/top-up-dialog.tsx) on this page, preselected
 *   with the amount. Nothing about payments is decided here. If the order
 *   had My disk in it, closing the dialog after a paid top-up goes to the My
 *   disk card in My Activity, where the disk is set up from the wallet.
 *
 * A team member's wallet is the organisation's, topped up by its admin:
 * their Pay goes to My Activity as before.
 */

import { useEffect, useState, type ComponentProps } from "react";
import { useSignedIn } from "@/lib/use-signed-in";
import { WorkstationBuilder, type BuilderResult } from "@/components/pricing/workstation-builder";
import BuildWorkstationPanel, { type BuilderWallet } from "@/components/wallet/build-workstation-panel";
import TopUpDialog, { type BulkTier } from "@/components/wallet/top-up-dialog";
import { apiFetch, cachedUser } from "@/lib/session";
import { API_BASE } from "@/lib/api-base";
import { useRateCard } from "@/lib/use-rate-card";
import { introOfferFor, introOfferForAccount, publicGpus, shortGpuName, type AccountIntroOffer } from "@/lib/rate-card";
import { parseCurrency } from "@/lib/money";
import { downloadPath, startGpu } from "@/lib/gpu-start";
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
  const [order, setOrder] = useState<BuilderResult | null>(null);
  const [paid, setPaid] = useState(false);
  const member = signedIn && cachedUser()?.customer_type === "b2b";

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

  const onPay = (r: BuilderResult) => {
    if (member) {
      startGpu({ gpu: r.gpuSlug, amount: r.amount }, where);
      return;
    }
    setPaid(false);
    setOrder(r);
  };

  const cur = parseCurrency(wallet?.wallet_currency) ?? data.currency;
  const introOffer = wallet && card ? introOfferForAccount(introOfferFor(card, cur), wallet) : null;
  const gpu = order ? publicGpus(card).find((g) => g.slug === order.gpuSlug) : null;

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
        <WorkstationBuilder {...data} second={null} where={where} onPay={onPay} signedIn {...layout} />
      )}
      {order ? (
        <TopUpDialog
          open
          onClose={() => {
            const disk = order.diskGb;
            setOrder(null);
            if (paid && disk) window.location.assign("/my-activity#my-disk");
          }}
          onCredited={() => setPaid(true)}
          onPending={() => setPaid(true)}
          user={(cachedUser() as { full_name?: string; email?: string; id?: string } | null) ?? null}
          minTopupNow={wallet?.min_topup_rupees_now ?? null}
          introOffer={wallet?.intro_offer_available ? introOffer : null}
          isFirstTopup={wallet?.intro_offer_available === true}
          presetAmount={order.amount > 0 ? order.amount : null}
          checkout={order.amount > 0 ? "fixed" : "any"}
          defaultCountry={wallet?.country_code ?? null}
          bulkTiers={wallet?.bulk_topup_tiers ?? null}
          walletCurrency={wallet?.wallet_currency ?? null}
          forGpu={gpu ? { name: shortGpuName(gpu.name), href: downloadPath(gpu.slug) } : null}
          next={order.diskGb ? { label: "Set up My disk", text: `Next, set up your ${order.diskGb} GB My disk in My Activity.`, href: "/my-activity#my-disk" } : null}
        />
      ) : null}
    </>
  );
}
