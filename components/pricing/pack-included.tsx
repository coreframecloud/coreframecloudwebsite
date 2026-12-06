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
 * The installed list is the RTX 5080 base image (Proxmox base v7, 6 Dec 2026):
 * the v5 software set (Blender, Epic Games Launcher, Unreal Engine,
 * Twinmotion, D5 Render, Visual Studio 2022 C++ tools) plus, on 350 GB disks,
 * Adobe Creative Cloud with Premiere Pro, After Effects and Media Encoder
 * (base v6). Customers are local administrators on these machines
 * (cf-pve-seed.ps1). Change this list only when the base image changes.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cpuSpec, publicGpus, shortGpuName, type RateCardGpu } from "@/lib/rate-card";
import { CARD_FACTS } from "@/lib/node-spec";
import { keepLine, packAdobe, type ProjectPackOffer } from "@/lib/project-pack";
import { useRateCard } from "@/lib/use-rate-card";
import type { Currency } from "@/lib/money";

const BASE_APPS = ["Blender", "Unreal Engine 5.8", "Epic Games Launcher", "Twinmotion", "D5 Render", "Visual Studio 2022 C++ tools"];
const ADOBE_APPS = ["Adobe Premiere Pro", "Adobe After Effects", "Adobe Media Encoder", "Adobe Creative Cloud app"];

const noSubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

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
  const isClient = useIsClient();
  const card = useRateCard(open && gpu === undefined);
  const g =
    gpu !== undefined
      ? gpu
      : publicGpus(card).find((x) => x.slug === offer.profile_slug) ?? null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open]);

  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  const adobe = packAdobe(offer);
  const apps = adobe ? [...ADOBE_APPS, ...BASE_APPS] : BASE_APPS;
  const os = offer.profile_slug ? CARD_FACTS[offer.profile_slug]?.os : undefined;
  const rows: [string, string][] = [
    ["GPU", g ? `${shortGpuName(g.name)}, ${g.vram_gb} GB` : offer.gpu_name],
    ...(g ? ([["Processor", cpuSpec(g)], ["Memory", `${g.ram_gb} GB RAM`]] as [string, string][]) : []),
    ...(os ? ([["Windows", os]] as [string, string][]) : []),
    ["GPU time", `${offer.hours} hours within ${offer.days} days`],
    ["My disk", `${offer.disk_gb} GB, yours for the ${offer.days} days`],
  ];

  const sheet = (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cf-pack-included-title"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[22px] bg-paper shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-[22px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3 sm:px-6">
          <h2 id="cf-pack-included-title" className="font-heading text-[20px] leading-7 font-medium text-ink">
            What&apos;s included
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close"
            className="-mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center text-ink-3 transition hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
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
          <button type="button" onClick={close} className="cf-btn-secondary mt-4 min-h-[44px] w-full">
            Close
          </button>
        </div>
      </div>
    </div>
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
      {open && isClient ? createPortal(sheet, document.body) : null}
    </>
  );
}
