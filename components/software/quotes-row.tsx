import { testimonialsFor } from "@/lib/testimonials";

/**
 * What customers said, word for word (lib/testimonials.ts: approved wording,
 * never edited), as one quiet row of three, the most relevant to this page
 * first. It replaces the dark carousel band on the application pages (1 Dec
 * 2026, second premium pass): the band was half a screen and moved on its
 * own. Three cards on a desktop; on a phone one row that scrolls sideways,
 * faded at the edges. Renders nothing when there are no quotes.
 */
export function QuotesRow({ page }: { page: string }) {
  const items = testimonialsFor(page).slice(0, 3);
  if (!items.length) return null;
  return (
    <section className="px-5 pt-[clamp(28px,3.6vw,48px)]" aria-labelledby="customer-quotes" data-cf-section="quotes">
      <div className="cf-page">
        <h2 id="customer-quotes" className="cf-section-title">What customers say.</h2>
        <ul className="-mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [mask-image:linear-gradient(90deg,transparent,black_20px,black_calc(100%-20px),transparent)] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:[mask-image:none]">
          {items.map((t) => (
            <li key={t.name} className="flex w-[84%] shrink-0 snap-start flex-col rounded-[20px] border border-rule bg-paper-2 p-5 sm:w-[46%] lg:w-auto">
              <blockquote className="text-[14.5px] leading-[1.55] text-ink-2">
                <span className="font-semibold text-ink">{t.lead}</span>
                {t.rest ? ` ${t.rest}` : ""}
              </blockquote>
              <p className="mt-auto pt-3 text-[13px] leading-5 text-ink-2">
                <span className="font-semibold text-ink">{t.name}</span>, {t.role}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
