/**
 * Phone versions of the home story steps (owner, 20 Dec 2026: "mobile must be mobile size, not a replica of
 * our desktop site"). Each step fits one phone screen between the progress bar and the Next bar: short
 * words, small drawn graphics, no scrolling inside a step. Shown below md only; the desktop bands in
 * story-brand.tsx are hidden there. These carry no data-cf-section: the step wrapper in story-deck.tsx
 * already logs each step once.
 */

import { Cpu, Laptop, MapPin, MessageCircle, MonitorPlay, MousePointerClick, ImageDown, Rocket, Timer, UserPlus, Wallet, MessageSquareText } from "lucide-react";
import { ABROAD_LINE, type Currency } from "@/lib/money";
import { ExplainerVideoButton } from "@/components/video/explainer-video";
import { ArtSlowRender, IconTile } from "@/components/home/story-art";

const WRAP = "cfh-wrap";

export function ProblemMobile() {
  const rows: { text: string; icon: React.ReactNode; tone: "sand" | "blue" | "mint" | "lilac" }[] = [
    { text: "The screen freezes every time you orbit the model.", icon: <MousePointerClick size={20} strokeWidth={1.9} />, tone: "blue" },
    { text: "A client asks for one change. You promise it tomorrow.", icon: <MessageSquareText size={20} strokeWidth={1.9} />, tone: "mint" },
    { text: "You skip the 4K version because your machine can’t take it.", icon: <ImageDown size={20} strokeWidth={1.9} />, tone: "lilac" },
  ];
  return (
    <div className={`${WRAP} py-4`}>
      <h2 className="cf-section-title">You know the wait.</h2>
      <div className="cf-art-rise mt-4">
        <ArtSlowRender />
      </div>
      <p className="mt-5 text-[15px] leading-[1.45] text-ink">The render bar says three hours. The meeting is in two.</p>
      <ul className="mt-3 space-y-2">
        {rows.map((r, j) => (
          <li key={r.text} className="cf-art-rise flex items-center gap-3 rounded-2xl border border-rule bg-white p-2.5" style={{ animationDelay: `${(j + 1) * 80}ms` }}>
            <IconTile tone={r.tone}>{r.icon}</IconTile>
            <span className="text-[14.5px] leading-[1.4] text-ink">{r.text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-[family-name:var(--font-serif)] text-[19px] leading-[1.3] text-ink italic">
        Your laptop is fine for email. Render on an RTX&nbsp;5080 for the minutes you need.
      </p>
    </div>
  );
}

export function GuideMobile({ quote }: { quote?: { text: string; who: string } }) {
  const facts = [
    { k: "Your own RTX GPU", icon: <Cpu size={20} strokeWidth={1.9} />, tone: "blue" as const },
    { k: "Files stay in India", icon: <MapPin size={20} strokeWidth={1.9} />, tone: "mint" as const },
    { k: "Pay by the minute", icon: <Timer size={20} strokeWidth={1.9} />, tone: "sand" as const },
    { k: "A real person helps", icon: <MessageCircle size={20} strokeWidth={1.9} />, tone: "lilac" as const },
  ];
  return (
    <div className={`${WRAP} py-4`}>
      <h2 className="cf-section-title">We give you that time back.</h2>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-2">
        Our own RTX&nbsp;5070 and 5080 workstations, run in India, with Blender, D5 Render, Twinmotion and Unreal
        Engine installed, and a person from our team when you need one.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {facts.map((f, j) => (
          <li key={f.k} className="cf-art-rise flex items-center gap-2.5 rounded-2xl border border-rule bg-white p-2.5" style={{ animationDelay: `${j * 70}ms` }}>
            <IconTile tone={f.tone}>{f.icon}</IconTile>
            <span className="text-[13.5px] leading-[1.3] font-medium text-ink">{f.k}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12.5px] leading-[1.4] text-ink-2">{ABROAD_LINE}</p>
      {quote ? (
        <figure className="cf-art-rise relative mt-5 rounded-3xl bg-ink px-5 pt-6 pb-5 text-white">
          <span aria-hidden className="absolute -top-4 left-5 font-[family-name:var(--font-serif)] text-[56px] leading-none text-[#fcd34d]">&ldquo;</span>
          <blockquote className="font-[family-name:var(--font-serif)] text-[17px] leading-[1.4] italic">{quote.text}</blockquote>
          <figcaption className="mt-3 flex items-center gap-2.5 text-[13px] text-white/80">
            <span aria-hidden className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] text-[13px] font-semibold text-white">
              {quote.who.charAt(0)}
            </span>
            {quote.who} · on WhatsApp
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}

export function PlanMobile({ currency }: { currency: Currency }) {
  const steps = [
    { t: "Sign up", d: "Email or Google, one minute.", icon: <UserPlus size={18} strokeWidth={2} /> },
    { t: "Pick a pack or top up", d: "Start small, no subscription.", icon: <Wallet size={18} strokeWidth={2} /> },
    { t: "Launch in Coreframe Cloud Connect", d: "Your workstation opens on your laptop.", icon: <Rocket size={18} strokeWidth={2} /> },
  ];
  return (
    <div className={`${WRAP} py-4`}>
      <h2 className="cf-section-title">How it works</h2>
      {/* Laptop <- streamed <- cloud workstation, drawn small. */}
      <div className="cf-art-rise mt-4 flex items-center justify-between rounded-3xl bg-gradient-to-br from-[#eef2ff] to-[#f0f9ff] px-4 py-4">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-ink shadow-sm"><Laptop size={28} strokeWidth={1.6} /></span>
          <span className="text-[12.5px] font-medium text-ink">Your laptop</span>
        </div>
        <div className="flex flex-1 flex-col items-center px-2">
          <span className="text-[11.5px] text-ink-2">streamed to you</span>
          <span className="cf-art-flow mt-1 h-[2px] w-full rounded-full bg-[repeating-linear-gradient(90deg,#4f46e5_0_6px,transparent_6px_12px)]" />
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white shadow-sm"><MonitorPlay size={28} strokeWidth={1.6} /></span>
          <span className="text-[12.5px] font-medium text-ink">RTX workstation</span>
        </div>
      </div>
      <ol className="mt-4 space-y-2">
        {steps.map((s, j) => (
          <li key={s.t} className="cf-art-rise flex items-center gap-3 rounded-2xl border border-rule bg-white p-2.5" style={{ animationDelay: `${(j + 1) * 80}ms` }}>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white">{j + 1}</span>
            <span className="min-w-0">
              <span className="block text-[15px] leading-tight font-medium text-ink">{s.t}</span>
              <span className="block text-[13px] leading-snug text-ink-2">{s.d}</span>
            </span>
          </li>
        ))}
      </ol>
      <ExplainerVideoButton video="first" currency={currency} where="home_setup_tile_phone" label="Watch it: your first session, start to finish" className="mt-4" />
    </div>
  );
}
