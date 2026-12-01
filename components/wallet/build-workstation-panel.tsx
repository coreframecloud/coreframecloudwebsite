"use client";

/**
 * My Activity: "Build your workstation" (offer ladder, owner 1 Dec 2026), the
 * signed-in copy of the /pricing builder. Pay hands the amount to the page,
 * which opens the EXISTING top-up dialog with it preselected; nothing here
 * touches payments.
 *
 * The numbers are this account's own: the bonus from the wallet status
 * (intro offer while it can still be claimed, else the open second-top-up
 * offer, and the bulk tiers), the disk prices from /me/persistent-workstation
 * (first-month price only on an account's first disk). No disk step when the
 * feature is off, the account already has a disk, or the call fails.
 */

import { useEffect, useState } from "react";
import type { Currency } from "@/lib/money";
import type { IntroOffer, RateCard } from "@/lib/rate-card";
import { teamApi } from "@/lib/team";
import {
  builderGpus,
  diskOptions,
  ladderDisk,
  tiersOf,
  topupMax,
  type DiskOffer,
  type IntroBonus,
  type LadderTierApi,
  type SecondTopup,
} from "@/lib/offer-ladder";
import { WorkstationBuilder, type BuilderResult } from "@/components/pricing/workstation-builder";
import type { ComponentProps } from "react";

/** Layout props passed through to the builder (heading, reel, sticky bar...). */
type BuilderLayout = Partial<
  Pick<ComponentProps<typeof WorkstationBuilder>, "heading" | "headingId" | "lead" | "stickyBar" | "stickyFrom" | "reel" | "where" | "initialGpu">
>;

type PwOption = { size_gb: number; price: number; available?: boolean; first_month_price?: number | null; first_month_percent?: number | null };
type PwStatus = {
  enabled?: boolean;
  grace_days?: number;
  workstation?: unknown;
  choices?: { id: string; options?: PwOption[] }[];
};

export type BuilderWallet = {
  intro_offer_available?: boolean;
  intro_offer_bonus_percent_now?: number | null;
  intro_offer_bonus_cap_now?: number | null;
  min_topup_rupees_now?: number;
  bulk_topup_tiers?: LadderTierApi[] | null;
  second_topup_offer?: { percent?: number | null; cap?: number | null; validity_days?: number | null } | null;
};

export default function BuildWorkstationPanel({
  card,
  currency,
  wallet,
  introOffer,
  onPay,
  layout = {},
}: {
  card: RateCard | null;
  currency: Currency;
  wallet: BuilderWallet | null;
  introOffer: IntroOffer | null;
  onPay: (r: BuilderResult) => void;
  layout?: BuilderLayout;
}) {
  const [disk, setDisk] = useState<DiskOffer | null>(null);
  const gpus = builderGpus(card, currency);
  const ladderSlug = ladderDisk(card, currency)?.gpuSlug ?? null;

  useEffect(() => {
    let live = true;
    teamApi("/me/persistent-workstation")
      .then((r) => (r.ok ? (r.json() as Promise<PwStatus>) : null))
      .then((s) => {
        if (!live || !s?.enabled || s.workstation) return;
        const slugs = gpus.map((g) => g.slug);
        const choice =
          (s.choices ?? []).find((c) => ladderSlug && c.id === ladderSlug) ??
          (s.choices ?? []).find((c) => slugs.includes(c.id));
        const options = diskOptions(choice?.options);
        if (!choice || !options.length) return;
        const pct = choice.options?.find((o) => o.first_month_percent != null)?.first_month_percent ?? null;
        setDisk({ gpuSlug: choice.id, firstMonthPercent: pct, graceDays: s.grace_days ?? null, options });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once per open; the slugs come from the same card
  }, [ladderSlug, card]);

  if (!gpus.length || !wallet) return null;

  const introOn = wallet.intro_offer_available === true && introOffer != null;
  const introPct = wallet.intro_offer_bonus_percent_now ?? introOffer?.bonusPercent ?? null;
  const intro: IntroBonus | null =
    introOn && introPct && introPct > 0
      ? {
          percent: introPct,
          cap: wallet.intro_offer_bonus_cap_now ?? introOffer?.bonusCap ?? null,
          min: introOffer!.price,
          validityDays: introOffer!.validityDays,
        }
      : null;
  const so = wallet.second_topup_offer;
  const second: SecondTopup | null =
    !introOn && so && so.percent && so.percent > 0
      ? { percent: so.percent, cap: so.cap && so.cap > 0 ? so.cap : null, windowDays: null, validityDays: so.validity_days ?? null }
      : null;
  // On a first top-up the bulk ladder never applies (never stacks with the intro).
  const tiers = introOn ? [] : tiersOf(wallet.bulk_topup_tiers);
  const min =
    wallet.min_topup_rupees_now ??
    (currency === "USD" ? card?.usd?.topup_min ?? null : card?.wallet?.min_topup_rupees ?? null);

  return (
    <WorkstationBuilder
      currency={currency}
      gpus={gpus}
      disk={disk}
      intro={intro}
      second={second}
      tiers={tiers}
      minTopup={min}
      maxTopup={topupMax(card, currency)}
      onPay={onPay}
      headingId="ma-build"
      lead="Pick a GPU and your hours, and keep your own Windows if you like. Pay opens the usual top-up with this amount."
      signedIn
      preferGpu={ladderSlug}
      {...layout}
    />
  );
}
