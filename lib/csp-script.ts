/**
 * The script-src half of the site's CSP (lib/csp.ts), kept free of imports so
 * tests/page-policy.test.ts can load it with plain node.
 */

export const SCRIPT_HOSTS =
  "https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms " +
  "https://va.vercel-scripts.com https://static.cloudflareinsights.com " +
  "https://checkout.razorpay.com https://cdn.razorpay.com https://connect.facebook.net";

/** STRICT pages (lib/page-policy.ts): this request's nonce + 'strict-dynamic'. */
export function strictScriptSrc(nonce: string, isDev: boolean): string {
  return `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${SCRIPT_HOSTS}` + (isDev ? " 'unsafe-eval'" : "");
}

/**
 * STATIC (prerendered) pages: no nonce exists for them, so inline scripts are
 * allowed and external scripts are limited to 'self' and the host list.
 * Never 'strict-dynamic' here: with no nonce or hash it would refuse every
 * script, and it would switch the host list off.
 */
export function staticScriptSrc(isDev: boolean): string {
  return `script-src 'self' 'unsafe-inline' ${SCRIPT_HOSTS}` + (isDev ? " 'unsafe-eval'" : "");
}
