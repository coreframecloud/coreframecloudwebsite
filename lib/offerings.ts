/**
 * THE SERVICES, in one place. Since 1 Dec 2026 that is GPU workstations only:
 * CFD and Studio are retired from the website (owner). Originally the three
 * services (owner, 13 Oct 2026: "CFD is one of our
 * revenue streams - it needs its own importance alongside GPU and Studio. Our
 * 3 service offering must be on hero and highlighted").
 *
 * The homepage hero cards, the per-service bands under the hero, the header
 * nav, the mobile menu, the footer and the /about and /solutions strips all
 * read from this list, so the three stay in the same order, with the same
 * names and the same status, everywhere. Change a status here and every
 * surface follows.
 *
 * Copy rules (CLAUDE.md + memory):
 *   - no render-time, run-time or turnaround promise anywhere ("Slow CFD? Try
 *     us." is a hook; the body sells no licence / no workstation, not speed);
 *   - Studio images are "generated". Studio is open (16 Oct 2026): its CTA
 *     opens the app at /studio, which signs in with the site's own account;
 *   - the only typed price is the CFD pre-processing charge, which is published on
 *     /cfd. Workstation prices come from the live rate card.
 */

export type OfferingId = "gpu";
export type OfferingStatus = "Live" | "New" | "Opening soon";

export interface Offering {
  id: OfferingId;
  /** Short name: nav, footer, card kicker. */
  name: string;
  /** Longer name where there is room (bands, about). */
  longName: string;
  /** Footer link text. */
  footerName: string;
  /** Mobile menu sub-line. */
  blurb: string;
  status: OfferingStatus;
  /** The hook. Shown big on the hero card and repeated on the band. */
  headline: string;
  /** One line of value under the hook. */
  line: string;
  /** Where the service lives on the site (nav + "learn more"). */
  href: string;
  /** Primary action. */
  cta: { label: string; href: string };
  /** Secondary action, used on the bands. */
  secondary: { label: string; href: string };
  image: { src: string; alt: string; width: number; height: number; caption: string; fit: "cover" | "contain" };
}

export const OFFERINGS: Offering[] = [
  {
    id: "gpu",
    name: "GPU workstations",
    longName: "GPU workstations",
    footerName: "GPU workstations",
    blurb: "A GPU workstation by the minute",
    status: "Live",
    // Owner, 21 Oct 2026: the GPU ladder. No GPU is named here; the GPUs on
    // offer are whatever the rate card publishes (see <GpuLadder/>).
    headline: "Your laptop, with a workstation-class GPU behind it.",
    line: "A Windows GPU workstation by the minute, streamed to the laptop you own. Unreal Engine, D5, Blender, Twinmotion, Premiere Pro and After Effects preinstalled.",
    href: "/software/gpu-workstation-rental-india",
    // 10 Nov 2026 (owner: price first, account at Start): the card and its price
    // come before sign-up; Launch on a card asks for it (lib/gpu-start.ts).
    cta: { label: "Pick a GPU", href: "/software/gpu-workstation-rental-india#pick-a-gpu" },
    secondary: { label: "See pricing", href: "/pricing" },
    // The GPU family's cinematic look (owner, 16 Oct 2026). A generated
    // still: no caption, never called a render of ours.
    image: {
      src: "/heroes/hero-gpu-v3-2560.webp",
      alt: "A pearl-white, manta-shaped craft banking between night-lit skyscrapers at dusk, trailing sparks and light streaks",
      width: 2560,
      height: 1440,
      caption: "",
      fit: "cover",
    },
  },
];

export function offering(id: OfferingId): Offering {
  return OFFERINGS.find((o) => o.id === id)!;
}

/**
 * Studio (owner, 1 Dec 2026): retired as a live app, still shown by name with
 * an "Under development" tag in the header nav and the footer. Not for sale:
 * no price, no CTA, no place in the sitemap, llms.txt or the offers. It is
 * deliberately NOT in OFFERINGS, which drives the service bands and schema.
 */
export const STUDIO_NOTICE = {
  label: "Studio",
  tag: "Under development",
  href: "https://studio.coreframecloud.com/",
} as const;
