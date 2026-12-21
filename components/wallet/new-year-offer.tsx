/**
 * "Hello 2027" New Year bonus (owner approved 21 Dec 2026): the two tiers and
 * the end date, as a small calm note (no yellow: the view's one highlight
 * belongs to its own bonus or "Recommended" chip). Shown in the top-up dialog
 * and on My Activity, only when the API sent the offer (eligible accounts,
 * inside the window), in the account's currency.
 */

import { formatMoney, type Currency } from "@/lib/money";
import { newYearEnds, newYearTierLine, type NewYearOffer } from "@/lib/new-year-offer";

export function NewYearOfferNote({
  offer,
  currency,
  onPick,
  className = "",
}: {
  offer: NewYearOffer;
  currency: Currency;
  /** Set the amount to a tier's minimum (a tier becomes a button). */
  onPick?: (min: number) => void;
  className?: string;
}) {
  const tiers = [...offer.tiers].sort((a, b) => a.min - b.min);
  const ends = newYearEnds(offer);
  return (
    <div
      className={`rounded-cf border border-blue/40 bg-blue-soft px-3.5 py-3 text-[13px] leading-5 text-ink-2 ${className}`}
      role="note"
      aria-label={`${offer.name} bonus`}
    >
      <p className="text-[14px] leading-5 font-semibold text-ink">
        {offer.name} bonus{ends ? `, ends ${ends}` : ""}
      </p>
      <ul className="mt-1.5 space-y-1">
        {tiers.map((t) => (
          <li key={t.min}>
            {onPick ? (
              <button
                type="button"
                onClick={() => onPick(t.min)}
                className="cursor-pointer text-left font-medium text-blue-ink underline-offset-2 hover:underline"
              >
                {newYearTierLine(t, currency)}
              </button>
            ) : (
              <span className="font-medium text-ink">{newYearTierLine(t, currency)}</span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-[12.5px] leading-5 text-ink-3">
        {offer.uses_left && offer.uses_left > 1 ? `On up to ${offer.uses_left} top-ups` : "On one top-up"}, as GPU credit for {offer.validity_days ?? 30} days, up to {formatMoney(offer.cap, currency)} extra.
        If another bonus is larger, you get that one.
      </p>
    </div>
  );
}
