import { TrackedLink } from "@/components/analytics/tracked-link";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import type { RateCard } from "@/lib/rate-card";
import { packOfferFor } from "@/lib/project-pack";
import { Cpu, Hourglass, MapPin, MessageCircle, Timer, Zap, Check, X } from "lucide-react";
import { ArtChat, ArtDownscale, ArtFrozen, ArtSlowRender, IconTile } from "@/components/home/story-art";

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
  const moments: { text: string; art: React.ReactNode }[] = [
    { text: "The render bar says three hours. The client meeting is in two.", art: <ArtSlowRender /> },
    { text: "You orbit the model and the screen freezes. You save, wait, and try again.", art: <ArtFrozen /> },
    { text: "A client asks for one small change, and you promise to send it tomorrow.", art: <ArtChat /> },
    { text: "You skip the 4K version, or quietly render it smaller, because your machine can\u2019t take it.", art: <ArtDownscale /> },
  ];
  return (
    <section className="relative overflow-hidden py-10 sm:py-12" aria-labelledby="home-problem" data-cf-section="problem">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#fde68a]/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#c7d2fe]/50 blur-3xl" />
      <div className={`${WRAP} relative`}>
        <h2 id="home-problem" className="cf-section-title">You know the feeling.</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {moments.map((m, j) => (
            <li
              key={m.text}
              className="cf-art-rise flex flex-col gap-5 rounded-3xl border border-rule bg-white/80 p-5 backdrop-blur lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-6"
              style={{ animationDelay: `${j * 90}ms` }}
            >
              <div className="lg:pb-3">{m.art}</div>
              <p className="text-[16px] leading-[1.5] text-ink">{m.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[44rem] font-[family-name:var(--font-serif)] text-[clamp(21px,2.6vw,28px)] leading-[1.3] italic text-ink">
          None of this is about your skill. Your ideas just shouldn&rsquo;t have to wait for your hardware.
        </p>
      </div>
    </section>
  );
}

export function GuideBand() {
  const facts: { k: string; v: string; icon: React.ReactNode; tone: "blue" | "mint" | "sand" | "lilac" }[] = [
    { k: "Your own RTX GPU", v: "Every session gets a dedicated NVIDIA RTX GPU in a Tier III data centre.", icon: <Cpu size={22} strokeWidth={1.8} />, tone: "blue" },
    { k: "Your files stay in India", v: "All infrastructure and customer data stay in India.", icon: <MapPin size={22} strokeWidth={1.8} />, tone: "mint" },
    { k: "Pay by the minute", v: "No hardware to buy. Stop when the project ships.", icon: <Timer size={22} strokeWidth={1.8} />, tone: "sand" },
    { k: "Help when you need it", v: "Ask on WhatsApp or email. A person from our team steps in whenever it needs one.", icon: <MessageCircle size={22} strokeWidth={1.8} />, tone: "lilac" },
  ];
  return (
    <section className="py-10 sm:py-12" aria-labelledby="home-guide" data-cf-section="guide">
      <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-14`}>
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
          <dl className="mt-7 grid gap-4 sm:grid-cols-2">
            {facts.map((f, j) => (
              <div key={f.k} className="cf-art-rise flex gap-4 rounded-2xl border border-rule bg-white p-4" style={{ animationDelay: `${j * 80}ms` }}>
                <IconTile tone={f.tone}>{f.icon}</IconTile>
                <div>
                  <dt className="text-[15.5px] font-medium text-ink">{f.k}</dt>
                  <dd className="mt-1 text-[14px] leading-[1.5] text-ink-2">{f.v}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
        {QUOTES.length ? (
          <div className="flex flex-col gap-4">
            {QUOTES.map((q) => (
              <figure key={q.text} className="relative rounded-3xl bg-ink p-7 text-white shadow-[0_24px_48px_-24px_rgba(15,23,42,0.6)]">
                <span aria-hidden className="absolute -top-5 left-6 font-[family-name:var(--font-serif)] text-[80px] leading-none text-[#fcd34d]">&ldquo;</span>
                <blockquote className="mt-4 font-[family-name:var(--font-serif)] text-[21px] leading-[1.45] italic">
                  {q.text}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 text-[14px] text-white/80">
                  <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] text-[15px] font-semibold text-white">
                    {q.who.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-medium text-white">{q.who.split(",")[0]}</span>
                    <span className="block text-[13px]">{q.who.split(",").slice(1).join(",").trim()} · on WhatsApp</span>
                  </span>
                </figcaption>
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
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="cf-art-rise rounded-3xl border border-rule bg-[#f8fafc] p-7">
          <div className="flex items-center gap-3">
            <IconTile tone="grey"><Hourglass size={22} strokeWidth={1.8} /></IconTile>
            <h3 className="text-[17px] font-medium text-ink-2">Without a cloud workstation</h3>
          </div>
          <ul className="mt-5 space-y-3.5">
            {without.map((t) => (
              <li key={t} className="flex gap-3 text-[16px] leading-[1.5] text-ink-2">
                <span aria-hidden className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] text-[#b91c1c]"><X size={14} strokeWidth={2.5} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="cf-art-rise relative overflow-hidden rounded-3xl border border-[#bbf7d0] bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7] p-7" style={{ animationDelay: "120ms" }}>
          <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#86efac]/40 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <IconTile tone="mint"><Zap size={22} strokeWidth={1.8} /></IconTile>
            <h3 className="text-[17px] font-medium text-ink">With Coreframe</h3>
          </div>
          <ul className="relative mt-5 space-y-3.5">
            {withUs.map((t) => (
              <li key={t} className="flex gap-3 text-[16px] leading-[1.5] text-ink">
                <span aria-hidden className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white"><Check size={14} strokeWidth={3} /></span>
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
