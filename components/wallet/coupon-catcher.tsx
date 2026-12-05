"use client";

import { useEffect } from "react";
import { rememberCouponFromUrl } from "@/lib/coupon";

/** Keeps a ?code=NASA72 from any landing link until the first recharge dialog applies it (5 Dec 2026). */
export default function CouponCatcher() {
  useEffect(() => { rememberCouponFromUrl(); }, []);
  return null;
}
