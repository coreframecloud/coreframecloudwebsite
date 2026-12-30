"use client";

import { useEffect, useState } from "react";
import { isPhoneOrTablet } from "@/lib/device";

/** Top of /download on a phone or tablet: Connect runs on a computer (owner, 30 Dec 2026). */
export function PhoneDownloadNote() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(isPhoneOrTablet()), []);
  if (!show) return null;
  return (
    <div className="cf-flow mb-8 rounded-cf border border-rule bg-paper-2 p-5">
      <p className="text-[17px] leading-6 font-medium text-ink">Hop onto your PC or Mac</p>
      <p className="mt-1 text-[15px] leading-[22px] text-ink-2">Connect runs on a computer, not a phone. Open this page there and you&apos;ll be working in under 2 minutes.</p>
    </div>
  );
}
