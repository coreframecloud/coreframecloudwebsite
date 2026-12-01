import Link from "next/link";
import { PointerText } from "@/components/ui/pointer-text";
import type { MeasuredFact } from "@/lib/software-facts";

/**
 * "Measured here" on a software page: an HTML table of the figures a buyer
 * asks for, each either a value we measured on our own workstation (with the
 * GPU and date beside it) or "measured on request".
 *
 * The wording is the rule: we publish only numbers measured on our own
 * hardware. Nothing here is schema'd until it is measured, so an answer
 * engine cannot lift a placeholder as a fact.
 *
 * With NO measured row the whole section is not drawn (owner, 1 Dec 2026: a
 * table of "Measured on request" looks worse than none); the page then shows
 * <MeasuredRunLine/> with its questions instead. With at least one measured
 * row the table is drawn in full, unmeasured rows marked as such.
 */
export function MeasuredFacts({ app, rows, className = "" }: { app: string; rows: MeasuredFact[]; className?: string }) {
  const measured = rows.filter((r) => r.value && r.measuredOn && r.measuredAt);
  if (!measured.length) return null;
  return (
    <section className={className}>
      <h2 className="cf-section-title">How {app} runs here: measured, not quoted.</h2>
      <PointerText
        className="cf-section-copy mt-4"
        text="The figures below were measured on our own workstation, with the GPU and date beside each one. Your scene and settings will differ; these are the reference runs."
      />
      <div className="mt-6 overflow-hidden rounded-cf border border-rule bg-paper-2">
        <table className="block w-full border-collapse text-sm sm:table">
          <caption className="sr-only">{app} on a Coreframe workstation: measured figures and what has not been measured yet</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">What was measured</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            {rows.map((r, i) => {
              const done = !!(r.value && r.measuredOn && r.measuredAt);
              return (
                <tr key={r.label} className={`block sm:table-row ${i > 0 ? "border-t border-rule" : ""}`}>
                  <th scope="row" className="block px-5 pt-4 pb-1 text-left align-baseline font-normal text-ink-2 sm:table-cell sm:py-4">
                    {r.label}
                  </th>
                  <td className="block px-5 pb-4 sm:table-cell sm:py-4 sm:text-right">
                    {done ? (
                      <>
                        <span className="font-medium text-ink">{r.value}</span>
                        <span className="block text-[12px] leading-5 text-ink-3">
                          {r.measuredOn} · <time dateTime={r.measuredAt}>{r.measuredAt}</time>
                          {r.method ? ` · ${r.method}` : ""}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-3">Measured on request</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[13px] leading-5 text-ink-3">
        Want a number before you top up?{" "}
        <Link href="/request-demo" className="underline underline-offset-4">
          Ask for a measured run
        </Link>
        . We will tell you the GPU, the scene and the settings with every figure.
      </p>
    </section>
  );
}

/**
 * The one line that stands in for the table on a page with nothing measured
 * yet: how to ask for a figure. Sits with the page's questions.
 */
export function MeasuredRunLine({ app, className = "" }: { app: string; className?: string }) {
  return (
    <p className={`text-[15px] leading-6 text-ink-2 ${className}`}>
      Want a measured {app} figure before you top up?{" "}
      <Link href="/request-demo" className="text-ink underline underline-offset-4">
        Ask for a measured run
      </Link>
      . We will tell you the GPU, the scene and the settings with every figure.
    </p>
  );
}
