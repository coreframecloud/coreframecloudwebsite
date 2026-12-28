"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Copy to clipboard, with the reel's "expanding button" and "icon morph"
 * (owner, 28 Dec 2026): the copy icon blurs into a check and the label's box
 * eases from "Copy" to "Copied" (app/motion.css .cf-xbtn-label, globals.css
 * .cf-icon-swap), then back after two seconds. Reduced motion: instant swap.
 * The label width is measured, never guessed; the server HTML has no width
 * set at all, so nothing shifts when it hydrates.
 */
export function CopyButton({ text, label = "Copy", done = "Copied", className = "", onCopied }: {
  text: string;
  label?: string;
  done?: string;
  className?: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [w, setW] = useState<number | null>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (inner.current) setW(inner.current.offsetWidth);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // no clipboard here: leave the button as it is
    }
    setCopied(true);
    onCopied?.();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
    <button
      type="button"
      onClick={copy}
      className={`cf-press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-paper-2 px-3 text-[12.5px] font-semibold text-ink hover:bg-paper ${className}`}
    >
      <span className="cf-icon-swap" aria-hidden="true">
        <Copy size={14} strokeWidth={2.25} data-on={!copied} />
        <Check size={14} strokeWidth={2.25} data-on={copied} />
      </span>
      <span className="cf-xbtn-label" style={w == null ? undefined : { width: w }}>
        <span ref={inner} className="inline-block">
          {copied ? done : label}
        </span>
      </span>
    </button>
    <span className="sr-only" aria-live="polite">
      {copied ? done : ""}
    </span>
    </>
  );
}
