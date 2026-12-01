import type { ReactNode } from "react";
import type { Currency } from "@/lib/money";
import { billingPoints, type RateCard } from "@/lib/rate-card";

/**
 * How billing works, as pointers (owner, 1 Dec 2026: the one-paragraph
 * billingSentence() was the example of what not to write). The points are
 * billingPoints() from the live rate card; `first` is an optional opening
 * pointer (the price) and `last` a closing one (a link).
 */
export function BillingPoints({
  card,
  currency,
  first,
  last,
  className = "",
}: {
  card: RateCard | null;
  currency: Currency;
  first?: ReactNode;
  last?: ReactNode;
  className?: string;
}) {
  return (
    <ul className={`list-disc space-y-1 pl-5 ${className}`}>
      {first ? <li>{first}</li> : null}
      {billingPoints(card, currency).map((b) => (
        <li key={b}>{b}</li>
      ))}
      {last ? <li>{last}</li> : null}
    </ul>
  );
}
