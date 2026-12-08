// /help/software-licences for a visitor outside India (8 Dec 2026): the same page, re-exported so
// the site chrome in the root layout (footer tax line, structured-data text)
// is in dollars (lib/page-policy.ts). proxy.ts rewrites to this path; the
// browser and the canonical stay on /help/software-licences. A direct hit on /usd/... is redirected.
export { default, generateMetadata } from "@/app/help/software-licences/page";
