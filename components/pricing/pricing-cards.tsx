/**
 * The two-card ad-hoc / committed price block, shared by the SEO landing pages.
 *
 * It exists because /lumion-cloud-gpu and /enscape-cloud-gpu each carried their
 * own copy of the same block with the same four numbers typed in by hand, and
 * /cloud-rendering-for-architects carried a third variant. Three copies of a
 * price is three chances to be wrong, and on 18 Aug 2026 all three were: they
 * quoted ₹399 "charged per full hour" against an API that has always billed per
 * minute. One component, one source, one place to be right.
 *
 * A server component on purpose — the rate card is fetched on the server and
 * these pages are static, so the numbers are baked at build and revalidated
 * hourly like every other price on the site.
 */

import Link from "next/link";
import { BillingPoints } from "@/components/pricing/billing-points";
import { PointerText } from "@/components/ui/pointer-text";
import {
  adhocRate,
  bestOverageRate,
  entryPlanFee,
  storageRatePerTb,
  type RateCard,
} from "@/lib/rate-card";
import type { Currency } from "@/lib/money";

export function PricingCards({
  card,
  adhocNote,
  currency = "INR",
}: {
  card: RateCard | null;
  /** The visitor's display currency (proxy.ts): one currency per page. */
  currency?: Currency;
  /** Page-specific extra sentence for the ad-hoc card, e.g. storage terms. */
  adhocNote?: string;
}) {
  const adhoc = adhocRate(card, currency);
  const overage = bestOverageRate(card, currency);
  const fromFee = entryPlanFee(card, currency);
  const storage = storageRatePerTb(card, currency);

  return (
    <div className="mt-14 grid gap-4 md:grid-cols-2">
      <div className="rounded-[20px] border border-rule bg-paper-2 p-6">
        <div className="mb-3 text-xs uppercase tracking-wider text-ink-3">Ad-hoc</div>
        <div className="text-4xl font-bold text-ink">
          {adhoc ?? "n/a"} <span className="text-lg font-normal text-ink-3">/ GPU-hr</span>
        </div>
        <BillingPoints card={card} currency={currency} className="mt-3 text-sm leading-6 text-ink-2" />
        {adhocNote ? <PointerText text={adhocNote} className="mt-2 text-sm leading-6 text-ink-2" /> : null}
      </div>

      <div className="rounded-[20px] border border-blue/20 bg-blue/[0.04] p-6">
        <div className="mb-3 text-xs uppercase tracking-wider text-blue/60">
          Committed plans from
        </div>
        <div className="text-4xl font-bold text-ink">
          {overage ?? "n/a"} <span className="text-lg font-normal text-ink-3">/ GPU-hr</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-ink-2">
          Cheaper per hour than ad-hoc at every tier
          {fromFee ? `, from ${fromFee}/month` : ""}. Persistent project storage and
          named seats for your studio.
          {storage ? ` Extra NAS storage ${storage}/TB/month.` : ""}
        </p>
        <Link href="/enterprise" className="mt-2 inline-flex min-h-11 items-center text-sm text-blue hover:underline">
          See plans →
        </Link>
      </div>
    </div>
  );
}
