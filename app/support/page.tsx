import type { Metadata } from "next";
import { BackgroundGlow } from "@/components/home/background-glow";
import { MailIcon } from "@/components/brand/contact-icons";
import { TicketForm } from "@/components/support/ticket-form";
import { FORM } from "@/components/ui/form-field";
import { COMPANY, COMPANY_REVIEW_LINKS } from "@/lib/company";

/**
 * Support (owner, 26 Oct 2026, simple as it is; 8 Dec 2026: a ticket form,
 * support@ for support and sales@ for sales, no WhatsApp). This is the
 * support URL the Microsoft Store and Apple listings point at, so keep it plain and stable.
 */

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with Coreframe Cloud Connect, your workstation or wallet: open a support ticket or email support@coreframecloud.com.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <>
      <section className="cf-section cf-pagehero px-5">
        <div className="cf-wide">
          <div className="cf-eyebrow">Support</div>
          <h1 className="cf-display mt-4">How can we help?</h1>
          <p className="mt-4 max-w-[60ch] text-[17px] leading-7 text-ink-2">
            Questions about Coreframe Cloud Connect, a workstation or your wallet: open a ticket and a person replies.
          </p>
        </div>
      </section>

      <main className="relative border-b border-rule text-ink">
        <BackgroundGlow />
        {/* 8 Dec 2026 (owner): the ticket form is the way in; support@ for
            help, sales@ for sales. The WhatsApp card went with the 6366 line. */}
        <div className="relative mx-auto grid max-w-5xl gap-5 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:px-8">
          <section id="ticket" className="scroll-mt-24 rounded-cf border border-rule bg-paper p-6 sm:p-8" aria-labelledby="ticket-title">
            <h2 id="ticket-title" className="text-[22px] font-semibold text-ink">Open a ticket</h2>
            <p className={`${FORM.sub} ${FORM.header} text-[15px] leading-6 text-ink-2`}>Tell us what went wrong. It goes straight to the support team.</p>
            <TicketForm supportEmail={COMPANY.supportEmail} />
          </section>

          <div className="flex flex-col gap-4">
            <a
              href={`mailto:${COMPANY.supportEmail}`}
              className="rounded-cf border border-rule bg-paper-2 px-6 py-6 transition hover:border-blue/40"
            >
              <span className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <MailIcon className="h-[18px] w-[18px]" /> Support email
              </span>
              <span className="mt-2 block text-[17px] text-blue">{COMPANY.supportEmail}</span>
              <span className="mt-2 block text-[14px] leading-6 text-ink-2">
                Include your account email, and a screenshot if something looks wrong.
              </span>
            </a>
            <a
              href={`mailto:${COMPANY.salesEmail}`}
              className="rounded-cf border border-rule bg-paper-2 px-6 py-6 transition hover:border-blue/40"
            >
              <span className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <MailIcon className="h-[18px] w-[18px]" /> Sales
              </span>
              <span className="mt-2 block text-[17px] text-blue">{COMPANY.salesEmail}</span>
              <span className="mt-2 block text-[14px] leading-6 text-ink-2">
                Team plans, colleges, quotes and invoices for your company.
              </span>
            </a>
            {/* Public review links (owner, 10 Dec 2026). Honest reviews, no rewards. */}
            <section className="rounded-cf border border-rule bg-paper-2 px-6 py-6" aria-labelledby="review-title">
              <h2 id="review-title" className="text-[15px] font-semibold text-ink">Leave a review</h2>
              <p className="mt-2 text-[14px] leading-6 text-ink-2">
                Good or bad, an honest review helps others decide if Coreframe is right for them.
              </p>
              <div className="mt-2 flex flex-col">
                {COMPANY_REVIEW_LINKS.map((r) => (
                  <a key={r.href} href={r.href} target="_blank" rel="noopener" className="flex min-h-11 items-center text-[17px] text-blue transition hover:underline">
                    {r.label}
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
