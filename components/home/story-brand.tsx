import { TrackedLink } from "@/components/analytics/tracked-link";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import type { RateCard } from "@/lib/rate-card";
import { packOfferFor } from "@/lib/project-pack";

/**
 * The home page as a StoryBrand story (owner, 20 Dec 2026, from a reel on
 * Donald Miller's framework): the customer is the hero, Coreframe is the guide.
 *
 *   1  what they want, what it costs  -> PayrollBand (rotating line, counter)
 *   2  how the problem feels          -> ProblemBand
 *   3  the guide: empathy, then trust -> GuideBand
 *   4  the plan                       -> WhatIsCoreframe (sign up, top up, launch)
 *   5  failure / success + the action -> StakesBand (the only StoryActions)
 *
 * Owner, 20 Dec 2026 (second pass): no button straight after the numbers; the
 * visitor should first feel understood, then see the plan, then the action.
 *
 * Two actions only (owner, 20 Dec 2026): the starter project pack, and "I'd
 * like to explore options", which scrolls to the workstation builder.
 *
 * Customer words are real messages, shown with first name and country only
 * (owner, 20 Dec 2026). Never write a quote that was not sent to us.
 */

const WRAP = "cfh-wrap";

export function StoryActions({ card, currency, where }: { card: RateCard | null; currency: Currency; where: string }) {
  const pack = packOfferFor(card?.project_pack, currency);
  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
      {pack ? (
        <TrackedLink
          href="/pricing#project-pack"
          event="offering_cta_click"
          params={{ offering: "project_pack", label: "starter_pack", location: where }}
          className="cfh-pill-dark inline-flex min-h-12 items-center px-7 text-[15px]"
        >
          Starter project pack, {formatMoney(pack.price, currency)}&nbsp;&rarr;
        </TrackedLink>
      ) : null}
      <TrackedLink
        href="#build"
        event="offering_cta_click"
        params={{ offering: "gpu", label: "explore_options", location: where }}
        className="inline-flex min-h-12 items-center px-4 text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 transition hover:decoration-ink"
      >
        I&rsquo;d like to explore options
      </TrackedLink>
    </div>
  );
}

const QUOTES: { text: string; who: string }[] = [
  // WhatsApp, 16 Dec 2026, after support fixed a setup issue on his workstation.
  { text: "Yes it has worked as needed this way… I appreciate it. Thank you for the help!", who: "Robert, United States" },
];

export function ProblemBand() {
  const moments = [
    "The render bar says three hours. The client meeting is in two.",
    "You orbit the model and the screen freezes. You save, wait, and try again.",
    "A client asks for one small change, and you promise to send it tomorrow.",
    "You skip the 4K version, or quietly render it smaller, because your machine can\u2019t take it.",
  ];
  return (
    <section className={`${WRAP} pt-10 sm:pt-12`} aria-labelledby="home-problem" data-cf-section="problem">
      <h2 id="home-problem" className="cf-section-title">You know the feeling.</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {moments.map((m) => (
          <li key={m} className="rounded-2xl border border-rule bg-white p-5 text-[16px] leading-[1.55] text-ink">
            {m}
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-[40rem] font-[family-name:var(--font-serif)] text-[clamp(20px,2.4vw,26px)] leading-[1.3] italic text-ink">
        None of this is about your skill. Your ideas just shouldn&rsquo;t have to wait for your hardware.
      </p>
    </section>
  );
}

export function GuideBand() {
  const facts = [
    { k: "Your own RTX GPU", v: "Every session gets a dedicated NVIDIA RTX GPU in a Tier III data centre." },
    { k: "Your files stay in India", v: "All infrastructure and customer data stay in India." },
    { k: "Pay by the minute", v: "No hardware to buy. Stop when the project ships." },
    { k: "Help when you need it", v: "Ask on WhatsApp or email. A person from our team steps in whenever it needs one." },
  ];
  return (
    <section className="mt-10 sm:mt-12" aria-labelledby="home-guide" data-cf-section="guide">
      <div className={`${WRAP} grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-12`}>
        <div>
          <h2 id="home-guide" className="cf-section-title max-w-[34rem]">
            We hear this story every week. That&rsquo;s why Coreframe exists.
          </h2>
          <p className="mt-3 max-w-[38rem] text-[16px] leading-[1.6] text-ink-2 sm:text-[17px]">
            Architects, video editors, animators and students write to us with the same problem: a laptop that is fine
            for email and hopeless the night before a deadline. So we put a powerful GPU workstation in the cloud, with
            your software ready, and made it open from the computer you already have. You keep designing. We look after
            the machine.
          </p>
          <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.k}>
                <dt className="text-[15px] font-medium text-ink">{f.k}</dt>
                <dd className="mt-1 text-[14.5px] leading-[1.55] text-ink-2">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        {QUOTES.length ? (
          <div className="flex flex-col justify-center gap-4">
            {QUOTES.map((q) => (
              <figure key={q.text} className="rounded-2xl border border-rule bg-white p-6">
                <blockquote className="font-[family-name:var(--font-serif)] text-[19px] leading-[1.45] text-ink italic">
                  &ldquo;{q.text}&rdquo;
                </blockquote>
                <figcaption className="mt-3 text-[14px] text-ink-2">{q.who}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function StakesBand({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const hardware = currency === "INR" ? "₹5 lakh goes into a workstation" : "Thousands go into a workstation";
  const without = [
    "The team waits while one machine renders.",
    "A client asks for a change, and it waits for the next meeting.",
    `${hardware} that sits idle every night.`,
  ];
  const withUs = [
    "The render runs on our GPU while your team keeps working.",
    "You make the change in the meeting and show it there.",
    "You pay for the minutes you use, and stop when the project ships.",
  ];
  return (
    <section className={`${WRAP} py-10 sm:py-12`} aria-labelledby="home-stakes" data-cf-section="stakes">
      <h2 id="home-stakes" className="cf-section-title text-center">The same week, two ways</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-rule p-6">
          <h3 className="text-[15px] font-medium text-ink-2">Without a cloud workstation</h3>
          <ul className="mt-3 space-y-2.5">
            {without.map((t) => (
              <li key={t} className="flex gap-3 text-[15.5px] leading-[1.55] text-ink-2">
                <span aria-hidden className="text-ink-3">&times;</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-rule bg-tint-mint p-6">
          <h3 className="text-[15px] font-medium text-ink">With Coreframe</h3>
          <ul className="mt-3 space-y-2.5">
            {withUs.map((t) => (
              <li key={t} className="flex gap-3 text-[15.5px] leading-[1.55] text-ink">
                <span aria-hidden>&#10003;</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <StoryActions card={card} currency={currency} where="home_stakes" />
    </section>
  );
}
