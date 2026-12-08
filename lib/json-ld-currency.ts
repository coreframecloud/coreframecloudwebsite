/**
 * An Offer in the root layout's structured data whose description depends on
 * the page's currency carries this key in place of `description`; its value
 * names the entry in the texts components/seo/layout-json-ld.tsx picks from.
 * In a plain module (not the "use client" one) so the server layout gets the
 * string itself, not a client reference.
 */
export const DESCRIPTION_KEY = "__descriptionByCurrency";
