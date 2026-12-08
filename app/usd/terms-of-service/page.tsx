// /terms-of-service for a visitor outside India (8 Dec 2026): the same page, re-exported so
// the site chrome in the root layout (footer tax line, structured-data text)
// is in dollars (lib/page-policy.ts). proxy.ts rewrites to this path; the
// browser and the canonical stay on /terms-of-service. A direct hit on /usd/... is redirected.
export { default, metadata } from "@/app/terms-of-service/page";
