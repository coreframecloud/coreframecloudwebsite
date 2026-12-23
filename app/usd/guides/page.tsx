import GuidesIndexView, { guidesIndexMetadata } from "@/app/guides/view";

// /guides for a visitor outside India (proxy.ts rewrites to this path). The
// index shows no prices, so it is the same page.
export const metadata = guidesIndexMetadata;

export default function GuidesIndexPageUsd() {
  return <GuidesIndexView />;
}
