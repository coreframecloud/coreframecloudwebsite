"use client";

/**
 * The small "i" beside a pass tile's disk line (owner, 21 Dec 2026): opens a
 * pop-up listing everything installed on that pass's machine. Adobe yes / no
 * comes from the pass's own numbers (lib/installed-software.ts passSoftware),
 * so a change to a pass's disk size moves the list with it.
 */

import { useRef, useState } from "react";
import { Mark } from "@/components/ui/mark";
import { InfoSheet } from "@/components/pricing/info-sheet";
import { ADOBE_SIGN_IN, BASE_APPS, ADOBE_APPS, WINDOWS_EDITION, type PassSoftware } from "@/lib/installed-software";

const gb = (n: number) => `${n} GB`;

function Row({ yes, children }: { yes: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <Mark yes={yes} />
      <span className={yes ? "text-ink" : "font-medium text-destructive"}>{children}</span>
    </li>
  );
}

export function SoftwareInfo({ info, onBlue = false }: { info: PassSoftware; onBlue?: boolean }) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    openerRef.current?.focus();
  };
  const where = info.diskGb ? `Your own disk, ${gb(info.diskGb)}` : "Fresh machine every session";

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        aria-haspopup="dialog"
        aria-label={`Installed software on ${info.pass}`}
        title="Installed software"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        // 20 px circle, with an invisible 44 px hit area around it.
        className={`relative ml-1 inline-grid h-5 w-5 flex-none translate-y-[-1px] place-items-center rounded-full border align-middle font-serif text-[12px] leading-none font-bold italic transition-colors before:absolute before:-inset-3 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 ${
          onBlue
            ? "border-white/70 text-white hover:bg-white hover:text-blue focus-visible:outline-white"
            : "border-ink-3 text-ink-2 hover:border-ink hover:text-ink focus-visible:outline-blue"
        }`}
      >
        i
      </button>
      {open ? (
        <InfoSheet title={`Installed on ${info.pass}`} onClose={close}>
          <p className="text-[14px] leading-5 text-ink-2">
            {where} · {WINDOWS_EDITION}
          </p>
          <div className="mt-3 divide-y divide-rule rounded-[16px] border border-rule">
            <section className="px-4 py-3.5">
              <h3 className="text-[15px] font-semibold text-ink">Adobe</h3>
              {info.adobe ? (
                <>
                  <ul className="mt-2 space-y-1.5 text-[14px] leading-5">
                    {ADOBE_APPS.map((a) => (
                      <Row key={a} yes>
                        {a}
                      </Row>
                    ))}
                  </ul>
                  <p className="mt-2 text-[13px] leading-5 text-balance text-ink-2">{ADOBE_SIGN_IN}</p>
                  {info.noAdobeSizes.length ? (
                    <p className="mt-1 text-[13px] leading-5 text-balance text-ink-2">
                      Not on an added {info.noAdobeSizes.map(gb).join(" or ")} disk
                    </p>
                  ) : null}
                </>
              ) : (
                <ul className="mt-2 space-y-1.5 text-[14px] leading-5">
                  <Row yes={false}>Not on the {info.diskGb ? gb(info.diskGb) : ""} disk</Row>
                  <li className="pl-7 text-[13px] leading-5 text-balance text-ink-2">Install Adobe yourself, any time</li>
                </ul>
              )}
            </section>
            <section className="px-4 py-3.5">
              <h3 className="text-[15px] font-semibold text-ink">On every machine</h3>
              <ul className="mt-2 space-y-1.5 text-[14px] leading-5">
                {BASE_APPS.map((a) => (
                  <Row key={a} yes>
                    {a}
                  </Row>
                ))}
              </ul>
              <p className="mt-2 text-[13px] leading-5 text-balance text-ink-2">Epic and D5: your own free or paid account</p>
            </section>
            <section className="px-4 py-3.5">
              <h3 className="text-[15px] font-semibold text-ink">You are the administrator</h3>
              <ul className="mt-2 space-y-1.5 text-[14px] leading-5">
                <Row yes>Install any app you need</Row>
                <Row yes>{info.diskGb ? "Apps and files stay on your disk" : "A clean machine every session"}</Row>
              </ul>
            </section>
          </div>
        </InfoSheet>
      ) : null}
    </>
  );
}
