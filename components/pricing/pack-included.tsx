"use client";

/**
 * "What's included" for the Small project pack (owner, 6 Dec 2026): the
 * questions customers keep asking, answered in one pop-up from the pack card
 * in Add funds and on /pricing.
 *
 * Every number is the API's: hours, days and disk size from the pack offer;
 * GPU, VRAM, vCPU and RAM from the rate card's GPU (the processor name from
 * CPU_MODELS, as on /pricing); Windows edition from CARD_FACTS.
 *
 * The installed list is lib/installed-software.ts (base image v9, 16 Dec
 * 2026): BASE_APPS everywhere, ADOBE_APPS on 350 GB disks (packAdobe).
 * Customers are local administrators on these machines (cf-pve-seed.ps1).
 */

import { useRef, useState } from "react";
import { cpuSpec, publicGpus, shortGpuName, type RateCardGpu } from "@/lib/rate-card";
import { CARD_FACTS } from "@/lib/node-spec";
import { keepLine, packAdobe, type ProjectPackOffer } from "@/lib/project-pack";
import { installedApps } from "@/lib/installed-software";
import { useRateCard } from "@/lib/use-rate-card";
import type { Currency } from "@/lib/money";
import { InfoSheet } from "@/components/pricing/info-sheet";

type PackFacts = Pick<ProjectPackOffer, "hours" | "days" | "disk_gb" | "gpu_name" | "profile_slug" | "keep_price" | "monthly_price" | "keep_days"> & {
  adobe?: boolean;
};

export function PackIncluded({
  offer,
  currency,
  gpu,
  className = "",
}: {
  offer: PackFacts;
  currency: Currency;
  /** The pack's GPU from the rate card; omitted, it is read in the browser. */
  gpu?: RateCardGpu | null;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const card = useRateCard(open && gpu === undefined);
  const g =
    gpu !== undefined
      ? gpu
      : publicGpus(card).find((x) => x.slug === offer.profile_slug) ?? null;
  const openerRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  const adobe = packAdobe(offer);
  const apps = installedApps(adobe);
  const os = offer.profile_slug ? CARD_FACTS[offer.profile_slug]?.os : undefined;
  const rows: [string, string][] = [
    ["GPU", g ? `${shortGpuName(g.name)}, ${g.vram_gb} GB` : offer.gpu_name],
    ...(g ? ([["Processor", cpuSpec(g)], ["Memory", `${g.ram_gb} GB RAM`]] as [string, string][]) : []),
    ...(os ? ([["Windows", os]] as [string, string][]) : []),
    ["GPU time", `${offer.hours} hours within ${offer.days} days`],
    ["My disk", `${offer.disk_gb} GB, yours for the ${offer.days} days`],
  ];

  const sheet = (
    <InfoSheet title={<>What&apos;s included</>} onClose={close}>
          <div className="divide-y divide-rule rounded-[16px] border border-rule">
            <section className="px-4 py-3.5" aria-labelledby="cf-pack-inc-ws">
              <h3 id="cf-pack-inc-ws" className="text-[15px] font-semibold text-ink">The workstation</h3>
              <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[14px] leading-5">
                {rows.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink-2">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="px-4 py-3.5" aria-labelledby="cf-pack-inc-admin">
              <h3 id="cf-pack-inc-admin" className="text-[15px] font-semibold text-ink">You are the administrator</h3>
              <p className="mt-1.5 text-[14px] leading-5 text-ink-2">
                Install any application you want. Your apps, plugins, settings and files stay on My disk between sessions for the{" "}
                {offer.days} days.
              </p>
            </section>

            <section className="px-4 py-3.5" aria-labelledby="cf-pack-inc-apps">
              <h3 id="cf-pack-inc-apps" className="text-[15px] font-semibold text-ink">Already installed</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {apps.map((a) => (
                  <li key={a} className="rounded-full border border-rule bg-paper-2 px-2.5 py-1 text-[13px] leading-5 text-ink">
                    {a}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[13px] leading-5 text-ink-2">
                Sign in with your own {adobe ? "Adobe, Epic and D5 accounts" : "Epic and D5 accounts"} where an app asks for one.
              </p>
            </section>

            <section className="px-4 py-3.5" aria-labelledby="cf-pack-inc-notes">
              <h3 id="cf-pack-inc-notes" className="text-[15px] font-semibold text-ink">Good to know</h3>
              <ul className="mt-2 space-y-1.5 text-[14px] leading-5 text-ink-2">
                {[
                  "Paid apps and plugins run on your own licences and accounts, the same as on your own PC.",
                  "A few plugin licences tied to one machine may ask you to activate them again. iLok Cloud licences avoid this.",
                  "USB devices plugged into your laptop, such as licence dongles, do not reach the workstation.",
                  `When the ${offer.days} days end, your disk is kept for ${offer.keep_days} more days. Keep your project for ${keepLine(offer, currency)}, or it is removed after that.`,
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
    </InfoSheet>
  );

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={`inline-flex min-h-11 items-center gap-1 text-[13px] leading-5 font-semibold text-blue-ink underline decoration-blue/40 underline-offset-4 hover:decoration-blue ${className}`}
      >
        What&apos;s included
        <span aria-hidden="true">›</span>
      </button>
      {open ? sheet : null}
    </>
  );
}
