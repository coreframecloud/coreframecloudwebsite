/** A coupon code carried from a link (?code=NASA72), kept until the first recharge dialog applies it
 *  (5 Dec 2026). Browser storage is a convenience only: the code field works by hand without it. */
export const COUPON_KEY = "cf_coupon_code";

export function rememberCouponFromUrl(): void {
  try {
    const c = new URLSearchParams(window.location.search).get("code");
    if (c && /^[A-Za-z0-9]{3,40}$/.test(c.trim())) window.localStorage.setItem(COUPON_KEY, c.trim().toUpperCase());
  } catch { /* storage blocked */ }
}

export function rememberedCoupon(): string {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("code");
    return (fromUrl || window.localStorage.getItem(COUPON_KEY) || "").trim().toUpperCase();
  } catch { return ""; }
}

export function forgetCoupon(): void {
  try { window.localStorage.removeItem(COUPON_KEY); } catch { /* ignore */ }
}
