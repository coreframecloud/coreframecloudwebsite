import { TrackedLink } from "@/components/analytics/tracked-link";
import type { Currency } from "@/lib/money";
import { ABROAD_LINE, formatMoney, USD_PAY_LINE } from "@/lib/money";
import type { RateCard } from "@/lib/rate-card";
import { PACK_NAME, packAdobe, packCards, packOfferFor, packOnCard, packSummary, keepLine } from "@/lib/project-pack";
import { starterHeadline, starterOfferFor, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";
import { WarmUpOrPack } from "@/components/home/warm-up-cta";
import { shortGpuName, taxWords } from "@/lib/rate-card";
import { PASS_ORDER, rateCardOffers, windowLabel, type BlockOfferPack } from "@/lib/block-bookings";
import { diskHasAdobe } from "@/lib/disk-adobe";
import { GpuChip, SHOW_GPU_TAGS } from "@/components/pricing/plan-bullet-list";
import { ArrowRight, Building2, Check, Clock, Cpu, Hourglass, MapPin, MessageCircle, Timer, Users, X, Zap } from "lucide-react";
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
          {PACK_NAME}, {formatMoney(pack.price, currency)}&nbsp;&rarr;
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

export const QUOTES: { text: string; who: string }[] = [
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
        <h2 id="home-problem" className="cf-section-title">You know the wait.</h2>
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
        <p className="mt-8 max-w-[44rem] text-[clamp(21px,2.6vw,28px)] leading-[1.3] tracking-[-0.01em] text-ink">
          Your laptop is fine for email. For the render, open the same file on an RTX&nbsp;5080 for the minutes you need it.
        </p>
      </div>
    </section>
  );
}

export function GuideBand({ warmUp = null, currency = "INR" }: { warmUp?: StarterOffer | null; currency?: Currency } = {}) {
  // Copy review (owner, 28 Dec 2026): lead the money fact with the live Warm-up, and on the
  // dollar page say how a buyer abroad pays. Every figure from the rate card.
  const usd = currency === "USD" ? ` ${USD_PAY_LINE}` : "";
  const payFact = warmUp
    ? `New accounts start with ${WARM_UP_NAME}: ${starterHeadline(warmUp, currency)}.${usd}`
    : `No hardware to buy. Stop when the project ships.${usd}`;
  const facts: { k: string; v: string; icon: React.ReactNode; tone: "blue" | "mint" | "sand" | "lilac" }[] = [
    { k: "Your own RTX GPU", v: "Every session gets a dedicated NVIDIA RTX GPU in a Tier II data centre.", icon: <Cpu size={22} strokeWidth={1.8} />, tone: "blue" },
    { k: "Your files stay in India", v: `All infrastructure and customer data stay in India. ${ABROAD_LINE}`, icon: <MapPin size={22} strokeWidth={1.8} />, tone: "mint" },
    { k: "Pay by the minute", v: payFact, icon: <Timer size={22} strokeWidth={1.8} />, tone: "sand" },
    { k: "Help when you need it", v: "Ask on WhatsApp or email. A person from our team steps in whenever it needs one.", icon: <MessageCircle size={22} strokeWidth={1.8} />, tone: "lilac" },
  ];
  return (
    <section className="py-10 sm:py-12" aria-labelledby="home-guide" data-cf-section="guide">
      <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-14`}>
        <div>
          <h2 id="home-guide" className="cf-section-title max-w-[34rem]">
            We built Coreframe to give you that time back.
          </h2>
          <p className="mt-3 max-w-[38rem] text-[16px] leading-[1.6] text-ink-2 sm:text-[17px]">
            Architects, video editors, animators and students write to us with the same problem: a laptop that cannot
            keep up the night before a deadline. So we built our own RTX&nbsp;5070 and 5080 workstations, run in India,
            with Blender, D5 Render, Twinmotion and Unreal Engine installed, and a person from our team when you need one.
            You open them from the computer you already have.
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
                <span aria-hidden className="absolute -top-5 left-6 font-serif text-[80px] leading-none text-[#fcd34d]">&ldquo;</span>
                <blockquote className="mt-4 text-[21px] leading-[1.45]">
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

export function StakesBand({ currency }: { card?: RateCard | null; currency: Currency }) {
  const hardware = currency === "INR" ? "₹6 lakh goes into a workstation" : "Thousands go into a workstation";
  const without = [
    "You, or your whole team, wait while one machine renders.",
    "A client asks for a change, and it waits for the next meeting.",
    `${hardware} that sits idle every night.`,
  ];
  const withUs = [
    "The render runs on our GPU while you, or your team, keep working.",
    "You make the change in the meeting and show it there.",
    "Your setup stays on your own disk, so the next session starts where you stopped.",
    "You pay for the minutes you use, and stop when the project ships.",
  ];
  return (
    <section className={`${WRAP} py-4 md:py-12`} aria-labelledby="home-stakes" data-cf-section="stakes">
      <h2 id="home-stakes" className="cf-section-title">The same week: waiting, or done</h2>
      {/* Natural heights (30 Dec 2026, gaps review): three rows against four, so the shorter
          card ends with its last row instead of a dead block. */}
      <div className="mt-4 grid gap-3 md:mt-8 md:grid-cols-2 md:items-start md:gap-5">
        <div className="cf-art-rise rounded-3xl border border-rule bg-[#f8fafc] p-4 md:p-7">
          <div className="flex items-center gap-3">
            <IconTile tone="grey"><Hourglass size={22} strokeWidth={1.8} /></IconTile>
            <h3 className="text-[15.5px] font-medium text-ink-2 md:text-[17px]">Waiting on your own machine</h3>
          </div>
          <ul className="mt-3 space-y-2 md:mt-5 md:space-y-3.5">
            {without.map((t) => (
              <li key={t} className="flex gap-3 text-[14.5px] leading-[1.4] text-ink-2 md:text-[16px] md:leading-[1.5]">
                <span aria-hidden className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] text-[#b91c1c]"><X size={14} strokeWidth={2.5} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="cf-art-rise relative overflow-hidden rounded-3xl border border-[#bbf7d0] bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7] p-4 md:p-7" style={{ animationDelay: "120ms" }}>
          <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#86efac]/40 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <IconTile tone="mint"><Zap size={22} strokeWidth={1.8} /></IconTile>
            <h3 className="text-[15.5px] font-medium text-ink md:text-[17px]">With Coreframe: your time back</h3>
          </div>
          <ul className="relative mt-3 space-y-2 md:mt-5 md:space-y-3.5">
            {withUs.map((t) => (
              <li key={t} className="flex gap-3 text-[14.5px] leading-[1.4] text-ink md:text-[16px] md:leading-[1.5]">
                <span aria-hidden className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white"><Check size={14} strokeWidth={3} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Pack link from the home page: the public plans band on /pricing, never a page that needs a
 *  sign-in (owner, 29 Dec 2026: "We should show all the packs available without any login").
 *  Buying still happens from there, and that step asks for an account. */
export const PACK_BUY_HREF = "/pricing#project-pack";

/** Every pack on sale, from the public rate card, so a visitor sees them all without
 *  signing in (owner, 29 Dec 2026). Points, never sentences; each pack its own subtle
 *  tint so they read as different offers (owner, same day). Passes show their lowest price. */
const PACK_TINTS = [
  "border-amber-200 bg-amber-50/70 hover:border-amber-400",
  "border-violet-200 bg-violet-50/70 hover:border-violet-400",
  "border-sky-200 bg-sky-50/70 hover:border-sky-400",
  "border-blue-200 bg-blue-50/70 hover:border-blue-400",
  "border-emerald-200 bg-emerald-50/70 hover:border-emerald-400",
  "border-rose-200 bg-rose-50/70 hover:border-rose-400",
];
const READY = "Software ready, you're the admin";
const gpuShort = (n: string) => shortGpuName(n.replace(/^NVIDIA\s+(GeForce\s+)?/i, ""));
function AllPacks({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const warm = starterOfferFor(card?.starter_offer, currency);
  const side = packOfferFor(card?.project_pack, currency);
  const items: { key: string; title: string; points: string[]; price: string; href: string; gpus?: string[] }[] = [];
  if (warm) {
    items.push({
      key: "warm", title: WARM_UP_NAME, price: formatMoney(warm.price, currency), href: "/warm-up", gpus: [gpuShort(warm.gpu_name)],
      points: [`${warm.minutes} min on ${gpuShort(warm.gpu_name)}`, warm.disk_included && warm.disk_gb ? `Your own ${warm.disk_gb} GB disk` : "Fresh machine each session", READY, `Use within ${warm.days} days`],
    });
  }
  if (side) {
    const cards = packCards(side);
    items.push({
      key: "side", title: PACK_NAME, price: formatMoney(side.price, currency), href: "/pricing#project-pack", gpus: cards.map((c) => gpuShort(c.gpu_name)),
      points: [cards.map((c) => `${c.hours} h on ${gpuShort(c.gpu_name)}`).join(" or "), `Your own ${side.disk_gb} GB disk${packAdobe(side) ? " + Adobe" : ""}`, READY, `Use within ${side.days} days`],
    });
  }
  const best = new Map<string, { pack: BlockOfferPack; gpus: string[] }>();
  for (const o of rateCardOffers(card?.block_bookings, currency)) {
    for (const p of o.packs) {
      if (!p.price || !p.hours) continue;
      const cur = best.get(p.key);
      const gpus = [...(cur?.gpus ?? []), gpuShort(o.profile_name)];
      best.set(p.key, { pack: !cur || p.price < cur.pack.price ? p : cur.pack, gpus });
    }
  }
  for (const k of [...PASS_ORDER, ...[...best.keys()].filter((x) => !PASS_ORDER.includes(x))]) {
    const b = best.get(k);
    if (!b) continue;
    const d = b.pack.disk;
    const size = d?.included ? (d.size_gb ?? null) : null;
    items.push({
      key: k, title: b.pack.label, price: `from ${formatMoney(b.pack.price, currency)}`, href: "/pricing#passes", gpus: b.gpus,
      points: [
        `${b.pack.hours} GPU hours on ${b.gpus.join(" or ")}`,
        size ? `Your own ${size} GB disk${diskHasAdobe(size, d?.adobe) ? " + Adobe" : ""}` : "Fresh machine each session, no disk",
        READY,
        `Use within ${windowLabel(b.pack.window_hours)}`,
      ],
    });
  }
  if (items.length < 2) return null;
  return (
    <>
      <h3 className="mt-5 text-[14px] font-semibold text-ink-2 md:mt-10 md:text-[15px]">All packs</h3>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2 md:mt-3 md:gap-3 lg:grid-cols-3">
        {items.map((x, i) => (
          <li key={x.key}>
            <TrackedLink
              href={x.href}
              event="offering_cta_click"
              params={{ offering: x.key, label: x.title, location: "home_all_packs" }}
              className={`group flex h-full min-h-11 flex-col gap-2 rounded-2xl border p-3 transition md:p-4 ${PACK_TINTS[i % PACK_TINTS.length]}`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[15.5px] leading-tight font-semibold text-ink">{x.title}</span>
                <span className="shrink-0 text-[15px] font-semibold tabular-nums text-ink">{x.price}</span>
              </span>
              {SHOW_GPU_TAGS && x.gpus?.length ? (
                <span className="flex flex-wrap gap-1.5">{[...new Set(x.gpus)].map((g) => <GpuChip key={g} name={g} />)}</span>
              ) : null}
              <ul className="space-y-1 text-[13.5px] leading-5 text-ink-2">
                {x.points.map((pt) => (
                  <li key={pt} className="flex gap-2"><Check size={15} strokeWidth={2.4} className="mt-0.5 shrink-0 text-ink/60" />{pt}</li>
                ))}
              </ul>
            </TrackedLink>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Last step (owner, 20 Dec 2026): "push them towards the Small project pack, try it to see if it works".
 * Owner 21 Dec 2026: while The Warm-up is on sale, its audience (not signed in, or never paid) sees The Warm-up
 * here first, with The Side Project (the pack's customer name) as a link under it (WarmUpOrPack).
 * Everything bigger (hourly, team plans, enterprise) is "Other options" and opens its own page;
 * the home page itself never asks a new visitor for a large payment.
 */
export function PackBand({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const o = packOfferFor(card?.project_pack, currency);
  const first = o ? packOnCard(o) : null;
  const warm = starterOfferFor(card?.starter_offer, currency);
  const others: { href: string; title: string; body: string; icon: React.ReactNode; cta: string }[] = [
    { href: "/pricing", title: "Pay by the hour", body: "Top up your wallet and pay per minute on any GPU.", icon: <Clock size={20} strokeWidth={1.8} />, cta: "home_other_hourly" },
    { href: "/pricing#pricing", title: "Team plans", body: "Monthly GPU hours for a studio or a class.", icon: <Users size={20} strokeWidth={1.8} />, cta: "home_other_teams" },
    { href: "/enterprise", title: "Enterprise", body: "Dedicated machines, invoices and a named contact.", icon: <Building2 size={20} strokeWidth={1.8} />, cta: "home_other_enterprise" },
  ];
  return (
    <section className={`${WRAP} py-4 md:py-12`} aria-labelledby="home-pack" data-cf-section="pack">
      <WarmUpOrPack
        offer={warm}
        currency={currency}
        taxLine={currency === "USD" ? `One payment. ${USD_PAY_LINE}` : `One payment, ${taxWords(currency)}.`}
        packHref={PACK_BUY_HREF}
        packLine={o ? `Or ${PACK_NAME}: ${formatMoney(o.price, currency)} for a longer project with My disk` : null}
        fallback={o && first ? (
        <div className="cf-art-rise relative overflow-hidden rounded-[28px] bg-ink p-5 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.7)] md:p-9">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] opacity-40 blur-3xl" />
          <div className="relative grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-7">
            <div className="min-w-0">
              <p className="inline-flex rounded-full bg-[#fcd34d] px-3 py-1 text-[12.5px] font-semibold text-ink">Start small · for new accounts</p>
              <h2 id="home-pack" className="mt-3 cf-head text-[clamp(25px,4vw,44px)] leading-[1.12] md:mt-4">
                Stop waiting on renders. Try it on one real project.
              </h2>
              <p className="mt-2 max-w-[36rem] text-[14.5px] leading-[1.5] text-white/85 md:mt-3 md:text-[17px] md:leading-[1.6]">
                {PACK_NAME}: {packSummary(o)}<span className="hidden md:inline"> Open your own file, render it, and see if it works for you.</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-[14px] leading-[1.45] text-white/90 md:mt-5 md:space-y-2.5 md:text-[15px] md:leading-[1.5]">
                <li className="flex gap-3"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />Your own Windows for {o.days} days. What you install and save stays.</li>
                <li className="flex gap-3"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />One payment. No subscription, nothing renews.</li>
                <li className="hidden gap-3 md:flex"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />Want to keep your project after? {keepLine(o, currency)}.</li>
              </ul>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold tracking-[-0.02em] tabular-nums md:text-5xl">{formatMoney(o.price, currency)}</span>
                {first.list_value && first.list_value > o.price ? (
                  <s className="text-[16px] tabular-nums text-white/55">{formatMoney(first.list_value, currency)}</s>
                ) : null}
              </p>
              <p className="text-[13px] text-white/70">{currency === "USD" ? `One payment. ${USD_PAY_LINE}` : `One payment, ${taxWords(currency)}.`}</p>
              <TrackedLink
                href={PACK_BUY_HREF}
                event="offering_cta_click"
                params={{ offering: "project_pack", label: "try_pack", location: "home_pack" }}
                className="cf-press mt-1 hidden min-h-14 items-center gap-3 rounded-full bg-[#fcd34d] pr-2 pl-6 text-[16px] font-semibold text-ink transition hover:brightness-95 md:inline-flex"
              >
                Try {PACK_NAME}
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[#fcd34d]"><ArrowRight size={20} strokeWidth={2.4} /></span>
              </TrackedLink>
            </div>
          </div>
        </div>
      ) : (
        <h2 id="home-pack" className="cf-section-title">Start saving time</h2>
      )}
      />

      <AllPacks card={card} currency={currency} />

      <h3 className="mt-5 text-[14px] font-semibold text-ink-2 md:mt-10 md:text-[15px]">Other options</h3>
      <ul className="mt-2 grid grid-cols-3 gap-2 md:mt-3 md:gap-3">
        {others.map((x) => (
          <li key={x.href}>
            <TrackedLink
              href={x.href}
              event="offering_cta_click"
              params={{ offering: x.cta, label: x.title, location: "home_pack" }}
              className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-rule bg-white p-2.5 text-center transition hover:border-ink md:flex-row md:items-start md:gap-3.5 md:p-4 md:text-left"
            >
              <IconTile tone="grey">{x.icon}</IconTile>
              <span className="min-w-0">
                <span className="flex items-center justify-center gap-1.5 text-[13px] leading-tight font-medium text-ink md:justify-start md:text-[15.5px]">
                  {x.title}
                  <ArrowRight size={16} className="hidden transition group-hover:translate-x-0.5 md:inline" />
                </span>
                <span className="mt-1 hidden text-[14px] leading-[1.45] text-ink-2 md:block">{x.body}</span>
              </span>
            </TrackedLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
