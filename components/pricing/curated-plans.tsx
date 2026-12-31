/**
 * Curated plans, surfaced where people decide (owner, 5 Dec 2026: "we never
 * mention our plans on the home page or the builder; they are hidden on the
 * pricing page"). The plans are the ones the rate card already publishes:
 * the Small project pack (new accounts) and the passes on the cheapest card. Nothing here
 * is a typed price; a missing block removes its card.
 *
 *   CuratedPlansStrip  the dark "Start with a ready-made plan" band at the top
 *                      of /pricing; each tile's Buy starts the purchase in
 *                      place (components/pricing/plan-buy.tsx).
 *   PlansNudge         one line of chips under a builder: "Not sure how many
 *                      hours?". Where the chips go is the caller's choice
 *                      (same-page #plans on /pricing, the buy cards on
 *                      My Activity).
 *
 * One currency per visitor: everything is in the page's currency only.
 */

import Link from "next/link";
import { formatMoney, type Currency } from "@/lib/money";
import { DISK_NO, PASS_META, PASS_PICK, rateCardOffers, sortPacks, type PassMeta } from "@/lib/block-bookings";
import { keepLine, packCards, packOfferFor, packOnCard, type ProjectPackOffer } from "@/lib/project-pack";
import { publicGpus, type RateCard } from "@/lib/rate-card";
import { starterOfferFor, withArticle, WARM_UP_BUY_PATH, type StarterOffer } from "@/lib/starter-offer";
import { cardLabel, packBullets, passBullets, passExtraTag, saveTag, warmUpBullets, type PlanBullet } from "@/lib/plan-bullets";
import { OfferGate } from "@/components/pricing/offer-gate";
import { CardSwitch, SaveUpTo } from "@/components/pricing/card-switch";
import { PlanBuyButton } from "@/components/pricing/plan-buy";
import { PlanBulletList, PlanPill } from "@/components/pricing/plan-bullet-list";
import { PackIncluded } from "@/components/pricing/pack-included";

export type CuratedPlan = {
  key: string;
  name: string;
  /** Brief bullets, never sentences (owner, 21 Dec 2026). */
  bullets: PlanBullet[];
  price: string;
  /** "New accounts" for the entry plans. */
  tag: string | null;
  /** "Save 24%": the API's discount_pct, rounded down; null without one (never invented). */
  save: string | null;
  /** The pass's one extra badge: "Own disk included", "350 GB disk + Adobe". */
  badge?: string | null;
  /** A short extra under the price: "Once per account". */
  extra: string | null;
  /** The rest of the plan's terms, folded under "More details" on its tile (23 Dec 2026:
   *  the tile is the plan's only place on /pricing, so it carries what the old
   *  sections below said). */
  more?: PlanBullet[];
  /** My Activity's own buy flow for this plan (PlansNudge there). */
  buyHref: string;
  /** The card the band's switch picked: a pass's card, and the entry plans on it (31 Dec 2026). */
  card?: string;
  /** Who it is for (owner, 21 Dec 2026: "brand the packs for who"). */
  audience?: string;
  /** One line over the card: "Recommended" on the pick, who a plan is for on others. */
  ribbon?: string;
  /** "ink" = the dark ribbon (Studio); default blue; the featured tile's is always yellow. */
  ribbonTone?: "ink";
};

/* Who each plan is for, and the one ribbon each may carry (owner, 21 Dec 2026).
   "Most chosen" goes only where it is true: The Side Project is our most-bought
   ready-made plan (checked 21 Dec 2026); no pass has sold yet, so Pro carries
   "Recommended", never a popularity claim, and Studio says who it is for. The
   passes' lines live with the passes (PASS_META), so /pricing's pass tiles say
   the same. */
const AUDIENCE: Record<string, Partial<PassMeta>> = {
  project_pack: { ribbon: "Most chosen by new creators" },
  ...PASS_META,
};

/** Copy review (owner, 28 Dec 2026): the entry plans' lines name the card and the disk, from the rate card. */
function warmUpAudience(w: StarterOffer): string {
  const disk = w.disk_included && w.disk_gb ? `, with your own ${w.disk_gb} GB disk` : "";
  return `Try your own file on ${withArticle(w.gpu_name)}${disk}`;
}

function packAudience(p: ProjectPackOffer): string {
  const names = p.chosen ? [cardLabel(p.gpu_name)] : [...new Set(packCards(p).map((c) => cardLabel(c.gpu_name)))];
  const on = names.length ? ` on the ${names.join(" or ")}` : "";
  return `One project${on}, with your own ${p.disk_gb} GB disk`;
}

/** `perCard`: the /pricing band's view, only the plans that run on the switch's card, with that
 *  card's hours (My Activity keeps the whole list). */
export function curatedPlans(card: RateCard | null, currency: Currency, offerIndex = 0, perCard = false): CuratedPlan[] {
  const out: CuratedPlan[] = [];
  const offers = rateCardOffers(card?.block_bookings, currency);
  // The band's switch picks one card and the band shows only what runs on it (owner,
  // 31 Dec 2026): the Warm-up on its own card, the Side Project with that card's hours.
  const slug = perCard ? offers[offerIndex]?.profile_slug ?? null : null;
  // The Warm-up leads while the API has it on sale (owner, 21 Dec 2026).
  const warm = starterOfferFor(card?.starter_offer, currency);
  if (warm && (!slug || !warm.profile_slug || warm.profile_slug === slug)) {
    out.push({
      key: "warm_up",
      name: warm.label,
      audience: warmUpAudience(warm),
      bullets: warmUpBullets(warm),
      price: formatMoney(warm.price, currency),
      tag: "New accounts",
      save: null,
      extra: "Once per account",
      more: [
        ...(warm.disk_included && warm.disk_gb
          ? [
              { text: `Apps you install and files you save stay on your disk between sessions` },
              { text: `Keep the disk by upgrading within ${warm.days} days; otherwise it is deleted on day ${warm.days}` },
            ]
          : [{ text: DISK_NO, mark: "no" as const }]),
        ...(warm.storage_gb
          ? [{ text: warm.files_keep_days
              ? `${warm.storage_gb} GB file space (N: drive), files kept ${warm.files_keep_days} days after it ends`
              : `${warm.storage_gb} GB file space while it lasts` }]
          : []),
        ...(warm.first_topup_bonus_percent > 0 ? [{ text: `First top-up after it: ${warm.first_topup_bonus_percent}% extra` }] : []),
      ],
      buyHref: WARM_UP_BUY_PATH,
      card: slug ?? undefined,
    });
  }
  const anyPack = packOfferFor(card?.project_pack, currency);
  const pack = anyPack && slug ? (packCards(anyPack).some((c) => c.profile_slug === slug) ? packOnCard(anyPack, slug) : null) : anyPack;
  if (pack) {
    out.push({
      key: "project_pack",
      name: pack.label,
      audience: packAudience(pack),
      bullets: packBullets(pack),
      price: formatMoney(pack.price, currency),
      tag: "New accounts",
      save: null,
      extra: "For one short project",
      more: [
        { text: "Disk locked, not deleted, when it ends" },
        { text: `Keep it: ${keepLine(pack, currency)}` },
        { text: "Once per account, before your first top-up" },
      ],
      buyHref: `/my-activity?pack=1${slug ? `&card=${encodeURIComponent(slug)}` : ""}#project-pack`,
      card: slug ?? undefined,
    });
  }
  // The cheapest card first (owner, 8 Dec 2026: the RTX 5070, same prices, more hours);
  // the band's switch asks for the other cards by index (owner, 21 Dec 2026).
  const offer = offers[offerIndex];
  if (offer) {
    const gpu = cardLabel(offer.profile_name);
    // Owner 21 Dec 2026: bullets (hours, own disk or a fresh machine, the days) and the
    // saving as a percentage; no price per hour, no fine print.
    const packs = sortPacks(offer.packs);
    for (const p of packs) {
      out.push({
        key: p.key,
        name: p.label,
        bullets: passBullets(p, gpu),
        price: formatMoney(p.price, currency),
        tag: null,
        save: saveTag(p.discount_pct),
        badge: passExtraTag(p, packs),
        extra: null,
        buyHref: `/my-activity?pass=${encodeURIComponent(`${offer.profile_slug}.${p.key}`)}#passes`,
        card: offer.profile_slug,
      });
    }
  }
  return out.map((p) => ({ ...p, ...(AUDIENCE[p.key] ?? {}) }));
}

/** A hand-drawn arrow that draws itself as it scrolls into view (CSS only, see .cf-scribble). */
export function Scribble({ className = "", down = false }: { className?: string; down?: boolean }) {
  if (down) {
    return (
      <svg viewBox="0 0 90 120" fill="none" aria-hidden className={`cf-scribble ${className}`}>
        <path pathLength={1} d="M8 8c34-2 56 18 44 38-9 15-30 4-20-10 12-16 40-2 38 34-1 16-6 30-12 40" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path pathLength={1} d="M44 98l14 14 12-18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 170 96" fill="none" aria-hidden className={`cf-scribble ${className}`}>
      <path
        pathLength={1}
        d="M6 14c28-10 70-12 96 6 22 15 14 40-6 38-18-2-14-28 8-30 24-2 44 18 52 52"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path pathLength={1} d="M142 70l14 12 6-18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "Start with a ready-made plan" as a dark band so it stands out from the white
 * page (owner, 8 Dec 2026: "must be contrast color so people look at it"), with
 * hand-drawn arrows that lead the eye into the plan tiles. On /pricing, right
 * under the header. Each tile's Buy starts the purchase in place (plan-buy.tsx).
 *
 * Owner, 21 Dec 2026: Pro (PASS_PICK) is the featured tile, filled blue with the
 * yellow ribbon, badge and button, slightly larger; every other tile is plain
 * white (Studio's ribbon is dark, never yellow).
 * One yellow highlight per view, so the entry plan (`starFirst`) gets a neutral
 * white halo, not a yellow ring, and the decorations here are white.
 */
export function CuratedPlansStrip({
  card,
  currency,
  where = "pricing",
  allHref = null,
  wrapClass = "cfh-wrap",
  className = "",
  title,
  sub,
  starFirst = false,
  id,
}: {
  card: RateCard | null;
  currency: Currency;
  where?: string;
  allHref?: string | null;
  wrapClass?: string;
  className?: string;
  title?: React.ReactNode;
  sub?: React.ReactNode;
  /** A neutral halo on the entry plan (/pricing, owner 21 Dec 2026). */
  starFirst?: boolean;
  /** The section's id; /pricing passes "plans" so links to /pricing#plans land here. */
  id?: string;
}) {
  const cards = rateCardOffers(card?.block_bookings, currency);
  const planSets = (cards.length ? cards : [null]).map((_, n) => curatedPlans(card, currency, n, true));
  const plans = planSets[0];
  if (!plans.length) return null;
  const cardLabels = cards.map((o) => cardLabel(o.profile_name));
  // The best saving on each card, so "Save up to" follows the switch (owner, 31 Dec 2026).
  const bests = planSets.map((set) => Math.max(0, ...set.map((p) => Number(/(\d+)%/.exec(p.save ?? "")?.[1] ?? 0))));
  const best = Math.max(0, ...bests);
  // Same tile width on every card, so a card with fewer plans centres them instead of stretching.
  const most = Math.max(...planSets.map((set) => set.length));
  const titleId = `${where}-plans-title`;
  // The Side Project's "What's included" pop-up rides on its tile (it sat in the
  // section below until 23 Dec 2026).
  const pack = packOfferFor(card?.project_pack, currency);
  const packGpuFor = (slug?: string) => {
    if (!pack) return null;
    const on = packOnCard(pack, slug);
    return publicGpus(card).find((g) => g.slug === on.profile_slug) ?? publicGpus(card).find((g) => g.slug === pack.profile_slug) ?? null;
  };
  return (
    <section
      className={`relative isolate mt-10 scroll-mt-20 overflow-hidden bg-night py-12 text-white sm:mt-14 sm:py-16 ${className}`}
      id={id ?? `${where === "home" ? "home" : "plans"}-band`}
      aria-labelledby={titleId}
      data-cf-section="curated-plans"
    >
      {/* A soft blue glow so the band reads as a stage, not a slab. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_15%_0%,rgb(45_127_249/0.35),transparent_70%),radial-gradient(40%_60%_at_95%_100%,rgb(45_127_249/0.16),transparent_70%)]"
      />
      <div className={wrapClass}>
        <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="min-w-0 max-w-[52rem]">
            <h2 id={titleId} className="cf-head text-[26px] leading-[1.15] text-white sm:text-[36px]">
              {title ?? <>Still deciding? Take a ready-made plan.</>}
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-white/75 sm:text-[16px]">
              {sub ?? <>Hours paid up front for less, with My disk where it helps. {currency === "USD" ? "No GST." : "GST included."}</>}
            </p>
          </div>
          {allHref ? (
            <Link
              href={allHref}
              data-cf-cta={`${where}_plans_all`}
              className="text-[14.5px] font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
            >
              Compare all plans
            </Link>
          ) : null}
        </div>

        {/* The arrows: one from the heading into the tiles, one to the best saving. */}
        <div className="relative mt-3 hidden h-[72px] lg:block" aria-hidden>
          <Scribble className="absolute left-[2%] top-0 h-[84px] w-[150px] text-white/70" />
          {best ? (
            <div className="absolute right-[6%] top-0 flex items-start gap-2 text-white/85">
              <span className="mt-1 -rotate-3 font-heading text-[18px] font-medium">
                Save up to <SaveUpTo values={bests} />%
              </span>
              <Scribble className="h-[78px] w-[120px] -scale-x-100 rotate-6" />
            </div>
          ) : null}
        </div>

        <CardSwitch
          where={where}
          labels={cardLabels}
          caption="Showing plans for the {card}"
          panes={planSets.map((set, n) => (
            <ul
              key={n}
              style={{ "--cf-n": set.length, "--cf-most": most } as React.CSSProperties}
              className="mt-7 grid items-stretch gap-x-3 gap-y-6 sm:grid-cols-2 lg:mt-5 lg:grid-cols-[repeat(var(--cf-n),calc((100%_-_(var(--cf-most)_-_1)*1rem)/var(--cf-most)))] lg:justify-center lg:gap-x-4"
            >
              {set.map((p) => {
                const gate = p.key === "warm_up" ? "starter_offer" : p.key === "project_pack" ? "project_pack" : null;
                const tile = (
                  // Phone (owner, 21 Dec 2026): the entry plans, then the pick (Pro), then the other passes.
                  <li key={p.key} className={`min-w-0 ${gate ? "max-sm:order-1" : p.key === PASS_PICK ? "max-sm:order-2" : "max-sm:order-3"}`}>
                    <PlanTile
                      plan={p}
                      where={where}
                      featured={p.key === PASS_PICK}
                      halo={starFirst && p.key === set[0]?.key}
                      gpu={p.card ? cardLabels[n] : undefined}
                      pack={p.key === "project_pack" && pack ? { offer: p.card ? packOnCard(pack, p.card) : pack, gpu: packGpuFor(p.card), currency } : undefined}
                    />
                  </li>
                );
                return gate ? (
                  <OfferGate key={p.key} offer={gate}>
                    {tile}
                  </OfferGate>
                ) : (
                  tile
                );
              })}
            </ul>
          ))}
        />
        <p className="mt-5 text-[13.5px] leading-6 text-white/70">
          Running a studio or a class?{" "}
          <Link href="/pricing#pricing" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
            See team plans
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

/** One plan tile in the band: name and pill, who it is for, bullets, price and Buy. */
function PlanTile({
  plan: p,
  where,
  featured,
  halo,
  gpu,
  pack,
}: {
  plan: CuratedPlan;
  where: string;
  featured: boolean;
  halo: boolean;
  gpu?: string;
  pack?: { offer: ProjectPackOffer; gpu: React.ComponentProps<typeof PackIncluded>["gpu"]; currency: Currency };
}) {
  const pill = (
    <>
      {p.save ? <PlanPill tone={featured ? "hl" : "save"}>{p.save}</PlanPill> : p.tag ? <PlanPill>{p.tag}</PlanPill> : null}
      {p.badge ? <PlanPill tone={featured ? "onBlue" : "neutral"}>{p.badge}</PlanPill> : null}
    </>
  );
  return (
    <div
      data-cf-plan={p.key}
      // A faint light follows a fine pointer over the tile (app/motion.css, spotlight).
      data-cf-spot={featured ? "white" : "blue"}
      className={`relative flex h-full flex-col gap-3 rounded-[20px] p-4 pt-5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] sm:p-5 sm:pt-6 ${
        featured
          ? "z-10 bg-blue text-white shadow-[0_26px_60px_-20px_rgb(47_107_224/0.75)] lg:scale-[1.04]"
          : `bg-white text-ink ${halo ? "ring-2 ring-white/60 ring-offset-2 ring-offset-night" : ""}`
      }`}
    >
      {/* The ribbon sits on the top edge, so every tile's name lines up (owner, 21 Dec 2026). */}
      {p.ribbon ? (
        <p
          className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-0.5 text-[12px] leading-5 font-semibold whitespace-nowrap shadow-sm ${
            featured ? "bg-hl text-hl-ink" : p.ribbonTone === "ink" ? "bg-ink text-white ring-1 ring-white/45" : "bg-blue text-white ring-2 ring-night"
          }`}
        >
          {p.ribbon}
        </p>
      ) : null}
      <div>
        <p className={`text-[17px] leading-6 font-semibold ${featured ? "text-white" : "text-ink"}`}>{p.name}</p>
        <div className="mt-1.5 flex min-h-6 flex-wrap gap-1.5">{pill}</div>
      </div>
      {p.audience ? <p className={`text-[13px] leading-5 font-medium sm:min-h-10 ${featured ? "text-white" : "text-blue-ink"}`}>{p.audience}</p> : null}
      <PlanBulletList bullets={p.bullets} onBlue={featured} />
      {p.more?.length ? (
        // Collapsed, never hidden: the terms are in the page for readers and crawlers.
        <details className="cf-acc group/more -mt-1 text-[13.5px]">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-medium text-blue-ink underline decoration-blue/30 underline-offset-4 [&::-webkit-details-marker]:hidden">
            More details
            <span aria-hidden className="transition-transform group-open/more:rotate-90">&rsaquo;</span>
          </summary>
          <PlanBulletList bullets={p.more} className="mt-1 text-[13.5px]!" />
          {pack ? <PackIncluded offer={pack.offer} currency={pack.currency} gpu={pack.gpu} className="mt-2" /> : null}
        </details>
      ) : null}
      <div className={`mt-auto border-t pt-3 ${featured ? "border-white/25" : "border-rule"}`}>
        {/* Price, then a full-width Buy: the same footer on every tile, so they line up. */}
        <span className={`block font-heading text-[26px] leading-8 font-bold whitespace-nowrap tabular-nums ${featured ? "text-white" : "text-ink"}`}>{p.price}</span>
        <PlanBuyButton
          planKey={p.key}
          card={p.card}
          label={`Buy ${p.name}${gpu ? ` on ${gpu}` : ""}`}
          cta={`${where}_plan_${p.key}`}
          className={`cf-press mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition hover:brightness-95 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[3px] motion-reduce:transform-none ${
            featured ? "bg-hl text-hl-ink focus-visible:outline-white" : "bg-ink text-white focus-visible:outline-blue"
          }`}
        >
          Buy now <span aria-hidden>&rarr;</span>
        </PlanBuyButton>
        <p className={`mt-2 min-h-5 text-center text-[12.5px] leading-5 ${featured ? "text-white/80" : "text-ink-2"}`}>{p.extra ?? ""}</p>
      </div>
    </div>
  );
}

/** Under a builder: one line, two or three plan chips. */
export function PlansNudge({
  plans,
  hrefFor,
  allHref,
  where,
  className = "",
}: {
  plans: CuratedPlan[];
  hrefFor: (p: CuratedPlan) => string;
  allHref: string;
  where: string;
  className?: string;
}) {
  // The pack (if offered) and the Pro and Studio passes side by side (owner, 21 Dec 2026: Pro is the
  // pick, Studio for heavy, everyday users).
  const pick = plans.filter((p) => p.key === "project_pack" || p.key === "pro" || p.key === "studio").slice(0, 3);
  if (!pick.length) return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[16px] border border-rule bg-paper-2 px-4 py-3 ${className}`}
      data-cf-section="plans-nudge"
    >
      <p className="text-[14px] leading-6 text-ink">
        <span className="font-semibold">Not sure how many hours?</span> <span className="text-ink-2">Pick a ready-made plan:</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {pick.map((p) => (
          <li key={p.key}>
            <a
              href={hrefFor(p)}
              data-cf-cta={`${where}_plan_${p.key}`}
              className="group/chip cf-press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-paper-2 hover:border-ink active:border-ink active:bg-ink active:text-white focus:border-ink focus:bg-ink focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {p.name}
              <span className="tabular-nums text-ink-2 group-hover/chip:text-ink group-active/chip:text-white/80 group-focus/chip:text-white/80">· {p.price}</span>
            </a>
          </li>
        ))}
      </ul>
      <a href={allHref} data-cf-cta={`${where}_plans_all`} className="text-[13.5px] font-medium text-ink underline decoration-rule-strong underline-offset-4 sm:ml-auto">
        All plans
      </a>
    </div>
  );
}
