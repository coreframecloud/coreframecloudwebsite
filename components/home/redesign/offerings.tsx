import { TrackedLink } from "@/components/analytics/tracked-link";
import { OFFERINGS, type Offering, type OfferingStatus } from "@/lib/offerings";

type BadgeStatus = OfferingStatus | "Coming soon";

const BADGE: Record<BadgeStatus, string> = {
  // Live wears the highlight yellow (31 Oct 2026); the "soon" states went
  // neutral so they no longer read as a second, paler yellow.
  Live: "cf-hl-fill",
  // Tint, not a solid blue fill (27 Nov 2026): blue fill is for buttons.
  New: "cf-badge-new",
  "Opening soon": "bg-[#e9ebef] text-[#101113]",
  "Coming soon": "bg-[#e9ebef] text-[#101113]",
};

export function StatusBadge({ status, className = "" }: { status: BadgeStatus; className?: string }) {
  return (
    // .cf-badge (globals.css, 31 Oct 2026): fixed height, flex-centred, the
    // text trimmed to its cap height and its trailing tracking cancelled, so
    // the word sits in the optical middle of the pill.
    <span className={`cf-badge ${BADGE[status]} ${className}`}>
      {status === "Live" ? <span className="cf-live-dot cf-badge-dot" aria-hidden /> : null}
      <span className="cf-badge-t">{status}</span>
    </span>
  );
}

/** One theme per product (owner, 16 Oct 2026): GPU = the cinema panel. */
const BAND_TINT: Record<Offering["id"], string> = {
  gpu: "cf-cine",
};

/**
 * The service, compact, for pages that describe Coreframe as a whole
 * (/about, /solutions). Light background, plain links.
 */
export function OfferingsStrip({ location }: { location: string }) {
  return (
    <div className="grid gap-4">
      {OFFERINGS.map((o) => (
        <div key={o.id} className={`flex min-w-0 flex-col rounded-[24px] p-6 ${BAND_TINT[o.id]}`}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-semibold tracking-[0.1em] text-ink-2 uppercase">{o.name}</p>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-3 font-heading text-[20px] leading-[1.25] font-medium text-ink">{o.headline}</p>
          <p className="mt-2 text-[14.5px] leading-[1.55] text-ink-2">{o.line}</p>
          <TrackedLink
            href={o.href}
            event="offering_cta_click"
            params={{ offering: o.id, label: o.longName, location }}
            className="cfh-link mt-auto pt-5 text-ink"
          >
            {o.longName} <span aria-hidden>→</span>
          </TrackedLink>
        </div>
      ))}
    </div>
  );
}
