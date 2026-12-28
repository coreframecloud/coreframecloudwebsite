/**
 * Two currencies, and only two (owner, 15 Oct 2026): INR for India, USD for
 * every other billing country.
 *
 * Two different questions use this module and must never be confused:
 *
 *   - ACCOUNT currency: fixed at sign-up from the billing country, reported by
 *     the API (`/payments/config` -> currency, `/customer/me/wallet` ->
 *     wallet_currency). It decides what a customer is charged. Never inferred
 *     from an IP address.
 *   - VISITOR currency: DISPLAY ONLY, from Cloudflare's CF-IPCountry header
 *     (see proxy.ts). It decides which prices a stranger is shown, nothing
 *     more, and a page shows that one currency only (owner, 18 Oct 2026).
 *
 * USD prices carry no GST (export of services, zero-rated under LUT); INR
 * prices include GST.
 */

export type Currency = "INR" | "USD";

/** "INR" / "USD" from anything the API or a query string might hand us. */
export function parseCurrency(v: unknown): Currency | null {
  if (typeof v !== "string") return null;
  const c = v.trim().toUpperCase();
  return c === "USD" || c === "INR" ? c : null;
}

/**
 * Visitor currency from a CF-IPCountry value. Absent, "IN", "XX" (unknown) and
 * "T1" (Tor) all mean INR: when in doubt, show the home market's prices.
 */
export function currencyForCountry(country: string | null | undefined): Currency {
  const c = (country ?? "").trim().toUpperCase();
  if (!c || c === "IN" || c === "XX" || c === "T1") return "INR";
  return "USD";
}

/**
 * How a visitor outside India pays, in one line (copy review, owner 28 Dec
 * 2026). Shown on the USD view only; the same facts as lib/guides.ts pay().
 */
export const USD_PAY_LINE = "Pay by card in US dollars, no GST (export of services).";

/**
 * The answer to "is it too far away?" for a buyer outside India (copy review,
 * owner 28 Dec 2026). Said wherever the page says the workstations are in India.
 */
export const ABROAD_LINE = "Customers outside India use the same workstations. If video calls work well on your connection, try it on yours.";

/**
 * "₹1,499" (en-IN) / "$5.99", "$15" (en-US).
 *
 * Whole amounts print without decimals; a fractional amount prints two places
 * ("$5.99", "₹4.98"). Never rounds a fractional price to a whole one: "$6"
 * for a $5.99 rate would be a price we do not charge.
 */
export function formatMoney(value: number, currency: Currency): string {
  const cents = Math.round(value * 100);
  const whole = cents % 100 === 0;
  const opts: Intl.NumberFormatOptions = whole
    ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  const n = cents / 100;
  return currency === "USD"
    ? `$${n.toLocaleString("en-US", opts)}`
    : `₹${n.toLocaleString("en-IN", opts)}`;
}

export type UsdBulkTier = { min: number; percent: number; bonus: number };

/**
 * The USD first-top-up offer (owner, 18 Oct 2026: $20 = 8 hours abroad), as
 * the control plane publishes it in `usd.intro_offer`. Null or absent while
 * the offer is off: the site then advertises nothing (no fallback constant,
 * so a page never promises what billing is not crediting).
 */
export type UsdIntroOfferApi = {
  price: number;
  hours: number;
  hourly_rate?: number | null;
  bonus?: number | null;
  validity_days?: number | null;
  gpu_name?: string | null;
  /** Every GPU the hours may be spent on, cheapest first (owner, 21 Oct 2026). */
  eligible_gpus?: string[];
  eligible_slugs?: string[];
  /** 23 Nov 2026: the bonus is this percent of the first top-up, up to `bonus_cap`. */
  bonus_percent?: number | null;
  bonus_cap?: number | null;
};

/** The `usd` block of GET /public/rate-card. */
export type UsdRateCard = {
  currency: "USD";
  /** The CHEAPEST public GPU's dollar rate per hour (the ladder's "from"
   *  price, 21 Oct 2026); each GPU's own rate is `gpus[].usd_hourly_rate`. */
  gpu_hourly: number;
  cfd_quote_fee_small: number;
  cfd_quote_fee_large: number;
  cfd_quote_fee_small_max_cells: number;
  topup_min_first: number;
  topup_min: number;
  topup_max: number;
  bulk_topup_tiers: UsdBulkTier[];
  /** Storage above the allowance, per TB per month (approved 15 Oct 2026). */
  storage_rate_per_tb_month: number;
  /** Team per-seat fee per month, derived from the rupee fee (INR / 96 x 1.5, up to .99). */
  b2b_per_user_monthly_fee: number;
  gst_included: boolean;
  /** Published only while the USD intro offer is on (18 Oct 2026). Never in
   *  USD_FALLBACK: see introOfferFor() in lib/rate-card.ts. */
  intro_offer?: UsdIntroOfferApi | null;
};

/**
 * The approved USD prices (owner, 15 Oct 2026), used ONLY when the control
 * plane does not publish its `usd` block yet. This is the one place they are
 * typed; everything else reads usdRates().
 */
export const USD_FALLBACK: UsdRateCard = {
  currency: "USD",
  /** The cheapest public GPU's rate ("from $X"); 3.49 since the GPU ladder
   *  of 21 Oct 2026 (was 5.99). Per-GPU rates come from `gpus[].usd_hourly_rate`. */
  gpu_hourly: 3.49,
  cfd_quote_fee_small: 15,
  cfd_quote_fee_large: 39,
  cfd_quote_fee_small_max_cells: 5_000_000,
  topup_min_first: 20,
  topup_min: 20,
  topup_max: 1000,
  bulk_topup_tiers: [
    { min: 50, percent: 5, bonus: 2.5 },
    { min: 100, percent: 10, bonus: 10 },
    { min: 200, percent: 15, bonus: 30 },
  ],
  storage_rate_per_tb_month: 15.99,
  b2b_per_user_monthly_fee: 0.99,
  gst_included: false,
};

/** The published USD block, field by field over the fallback. */
export function usdRates(card: { usd?: Partial<UsdRateCard> | null } | null | undefined): UsdRateCard {
  const u = card?.usd;
  if (!u) return USD_FALLBACK;
  return {
    ...USD_FALLBACK,
    ...Object.fromEntries(Object.entries(u).filter(([, v]) => v != null)),
    currency: "USD",
  } as UsdRateCard;
}
