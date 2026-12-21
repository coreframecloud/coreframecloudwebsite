/**
 * Buying a ready-made plan (owner, 21 Dec 2026: "buy in place, no friction").
 *
 * One place that turns a plan the account may buy (from GET /customer/gpu-extras,
 * in the ACCOUNT's currency) into the fixed-price order the top-up dialog pays
 * (components/wallet/top-up-dialog.tsx FixedCheckout: purpose gpu_pass /
 * project_pack / starter_offer). /checkout and My Activity both use it, so the
 * order, its price (the API checks it as the expected price) and the words
 * after payment are the same wherever the plan is bought.
 *
 * Why /checkout and not a dialog on /pricing: Razorpay only ever opens on a
 * strict-CSP page (owner, 8 Dec 2026; components/pricing/pay-builder.tsx and
 * lib/page-policy.ts). /pricing is a prerendered page with the lighter policy,
 * so its Buy buttons do everything else in place (sign-in and back, the GPU
 * choice) and then load /checkout, a strict page that opens the payment at once.
 */

import type { FixedCheckout } from "@/components/wallet/top-up-dialog";
import type { GpuExtras } from "@/components/my-activity/gpu-extras";
import { passLine, type BlockOffer, type BlockOfferPack } from "@/lib/block-bookings";
import { cardLabel, packBullets, passBullets, warmUpBullets, type PlanBullet } from "@/lib/plan-bullets";
import { PACK_NAME, packCards, packOnCard, packSummary, type ProjectPackOffer } from "@/lib/project-pack";
import { starterSummary, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";

export const WARM_UP_KEY = "warm_up";
export const PACK_KEY = "project_pack";

/** The plans that are for new accounts only (OfferGate, sign-up rather than sign-in). */
export const isNewAccountPlan = (key: string) => key === WARM_UP_KEY || key === PACK_KEY;

/** A plan key from a URL: the API's pack keys and our two offer keys are short snake_case. */
export function cleanPlanKey(v: string | null | undefined): string | null {
  return v && /^[a-z][a-z0-9_]{0,31}$/.test(v) ? v : null;
}

/** A card slug from a URL ("rtx-5070"). */
export function cleanCardSlug(v: string | null | undefined): string | null {
  return v && /^[a-z0-9][a-z0-9-]{0,63}$/.test(v) ? v : null;
}

const query = (key: string, card?: string | null) =>
  `buy=${encodeURIComponent(key)}${card ? `&card=${encodeURIComponent(card)}` : ""}`;

/** The strict checkout page for one plan. */
export const planCheckoutPath = (key: string, card?: string | null) => `/checkout?${query(key, card)}`;

/** Back on /pricing with the purchase resumed (after sign-in). */
export const planResumePath = (key: string, card?: string | null) => `/pricing?${query(key, card)}`;

/** The order, and what to say once it is paid. */
export type PlanOrder = {
  key: string;
  name: string;
  order: FixedCheckout;
  bullets: PlanBullet[];
  /** "Your Studio pass is active." */
  ready: string;
};

const passName = (label: string) => (/pass$/i.test(label) ? label : `${label} pass`);

export function passOrder(o: BlockOffer, p: BlockOfferPack): PlanOrder {
  const gpu = cardLabel(o.profile_name);
  return {
    key: p.key,
    name: passName(p.label),
    order: { price: p.price, label: p.label, summary: passLine(p, gpu), profile_slug: o.profile_slug, purpose: "gpu_pass", pack_key: p.key },
    bullets: passBullets(p, gpu),
    ready: `Your ${passName(p.label)} is active on the ${gpu}.`,
  };
}

/** `o` should already be on its card (packOnCard). */
export function packOrder(o: ProjectPackOffer): PlanOrder {
  return {
    key: PACK_KEY,
    name: PACK_NAME,
    order: { price: o.price, label: PACK_NAME, summary: packSummary(o), profile_slug: o.profile_slug, purpose: "project_pack" },
    bullets: packBullets(o),
    ready: `${PACK_NAME} is being set up. It is ready in a minute or two.`,
  };
}

export function starterOrder(o: StarterOffer): PlanOrder {
  return {
    key: WARM_UP_KEY,
    name: WARM_UP_NAME,
    order: { price: o.price, label: WARM_UP_NAME, summary: starterSummary(o), purpose: "starter_offer" },
    bullets: warmUpBullets(o),
    ready: `Your ${o.minutes} minutes on the ${o.gpu_name} are being set up. They are ready in a minute or two.`,
  };
}

export type CardChoice = { slug: string; label: string; detail: string; price: number };

export type PlanResolution =
  | { kind: "order"; plan: PlanOrder }
  /** More than one card and none chosen: ask (RTX 5070 / RTX 5080 with each price). */
  | { kind: "choose"; name: string; choices: CardChoice[] }
  | { kind: "unavailable"; message: string };

/** What the account can buy for `key` (and `card`), from its own gpu-extras. */
export function resolvePlan(extras: GpuExtras, key: string, card: string | null): PlanResolution {
  if (key === WARM_UP_KEY) {
    const o = extras.starter_offer;
    if (o?.mine) return { kind: "unavailable", message: `You already have ${WARM_UP_NAME}. It is in My Activity.` };
    if (!o || o.eligible !== true || !(o.price > 0)) {
      return { kind: "unavailable", message: o?.message || `${WARM_UP_NAME} is for new accounts, before their first top-up.` };
    }
    return { kind: "order", plan: starterOrder(o) };
  }
  if (key === PACK_KEY) {
    const o = extras.project_pack;
    if (o?.mine) return { kind: "unavailable", message: `You already have ${PACK_NAME}. It is in My Activity.` };
    if (!o || o.eligible !== true || !(o.price > 0)) {
      return { kind: "unavailable", message: o?.message || `${PACK_NAME} is for new accounts, before their first top-up.` };
    }
    const cards = packCards(o);
    const chosen = card ? cards.find((c) => c.profile_slug === card) : cards.length === 1 ? cards[0] : null;
    if (!chosen) {
      return {
        kind: "choose",
        name: PACK_NAME,
        choices: cards.map((c) => ({ slug: c.profile_slug, label: cardLabel(c.gpu_name), detail: `${c.hours} hours`, price: o.price })),
      };
    }
    return { kind: "order", plan: packOrder(packOnCard(o, chosen.profile_slug)) };
  }
  const offers = (extras.block_bookings?.offers ?? []).filter((x) => x.packs?.some((p) => p.key === key));
  if (!offers.length) return { kind: "unavailable", message: "This pass is not on sale for your account right now." };
  const offer = card ? offers.find((x) => x.profile_slug === card) : offers.length === 1 ? offers[0] : null;
  if (!offer) {
    return {
      kind: "choose",
      name: passName(offers[0].packs.find((p) => p.key === key)!.label),
      choices: offers.map((x) => {
        const p = x.packs.find((pp) => pp.key === key)!;
        return { slug: x.profile_slug, label: cardLabel(x.profile_name), detail: `${Math.round(p.hours * 10) / 10} hours`, price: p.price };
      }),
    };
  }
  return { kind: "order", plan: passOrder(offer, offer.packs.find((p) => p.key === key)!) };
}
