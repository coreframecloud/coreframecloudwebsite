import { GUIDES as HUB_GUIDES } from "@/lib/guides";
import Link from "next/link";
import { SoundToggle } from "@/components/ui-sounds";
import { CoreframeWordmarkAtlas } from "@/components/brand/coreframe-wordmark-atlas";
import {
  MailIcon,
  WhatsAppIcon,
  InstagramIcon,
  LinkedInIcon,
  MapPinIcon,
  } from "@/components/brand/contact-icons";
import {
  COMPANY,
  COMPANY_ADDRESS_LINE,
  COMPANY_VISITING_ADDRESS_LINE,
  COMPANY_MAPS_URL,
  COMPANY_INSTAGRAM_URL,
  COMPANY_INSTAGRAM_HANDLE,
  COMPANY_LINKEDIN_URL,
  COMPANY_REVIEW_LINKS,
} from "@/lib/company";
import { visiblePosts } from "@/lib/blog";
import { OFFERINGS, STUDIO_NOTICE } from "@/lib/offerings";
import { SOFTWARE_DIRECTORY } from "@/lib/software-facts";
import { FooterTaxNote } from "@/components/layout/page-currency";
import { CookieSettingsLink } from "@/components/consent/consent-banner";
import { PreferredSourceFooterLink } from "@/components/seo/preferred-source";

/**
 * The compact footer (owner, 1 Dec 2026: "our footer section is too big and
 * long"). It was seven columns and about 70 links, 1,100 px tall on a desktop
 * and several screens on a phone. Now: a brand line with the contacts as one
 * row of icons, three short link groups, one closed "more" row, and one
 * bottom row with the legal links and the registered identity.
 *
 * Nothing a crawler relied on is gone. Every application page and guide the
 * old columns linked is still a plain <a> in the server HTML, inside a native
 * <details> (the site's rule since 31 Oct 2026: collapse, never display:none).
 *
 * The tax line follows the page's currency, read from the route
 * (components/layout/page-currency.tsx; 8 Dec 2026).
 */

const link = "flex min-h-11 items-center text-[13.5px] text-ink-2 transition hover:text-ink lg:min-h-8";
const icon =
  "grid h-11 w-11 place-items-center rounded-full text-ink-2 transition hover:bg-white/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** How many application pages the Software group lists before "All software". */
const SOFTWARE_SHOWN = 5;

/** The guides: pages that answer one search each. Anchor text says what the page is. */
const GUIDES: { label: string; href: string }[] = [
  // The hub guides (23 Dec 2026): every page links to all of them from here.
  ...HUB_GUIDES.map((g) => ({ label: `Guide: ${g.name}`, href: `/guides/${g.slug}` })),
  // 2 Dec 2026: site-wide link with the words people search ("gpu on rent").
  { label: "GPU on rent in India", href: "/software/gpu-workstation-rental-india" },
  { label: "Architectural visualization", href: "/architectural-visualization" },
  { label: "Cloud rendering for architects", href: "/cloud-rendering-for-architects" },
  { label: "Video and animation rendering", href: "/video-animation-rendering" },
  { label: "Workstations and storage for studios", href: "/solutions" },
  { label: "Is 8 GB of VRAM enough?", href: "/vram-for-architectural-rendering" },
  { label: "D5 Render system requirements", href: "/blog/d5-render-system-requirements-laptop" },
  { label: "Lumion system requirements", href: "/blog/lumion-system-requirements" },
  { label: "Enscape system requirements", href: "/blog/enscape-system-requirements" },
  { label: "iRender alternative: Coreframe compared", href: "/coreframe-vs-irender" },
  { label: "Vast.ai alternative for Windows", href: "/vast-ai-alternative-windows-workstation" },
  { label: "Cloud workstations for architects", href: "/best-cloud-workstations-for-architects" },
  { label: "Workstation specs", href: "/compute-nodes" },
  { label: "Render-time calculator", href: "/tools/render-time" },
  { label: "Free DWG dimension check", href: "/dwg-check" },
];

function Group({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="cf-eyebrow">{title}</h2>
      <div className="mt-2 flex flex-col">{children}</div>
    </div>
  );
}

/** The pages a phone footer shows without opening anything. */
const KEY_LINKS: { label: string; href: string }[] = [
  { label: "Pricing", href: "/pricing" },
  { label: "Download", href: "/download" },
  { label: "Software", href: "/apps" },
  { label: "Support", href: "/support" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
];

export function SiteFooter() {
  const software = SOFTWARE_DIRECTORY.slice(0, SOFTWARE_SHOWN);
  const moreSoftware = SOFTWARE_DIRECTORY.slice(SOFTWARE_SHOWN);
  return (
    <footer className="cf-footer mt-10 rounded-t-[24px] bg-night text-white sm:rounded-t-[48px]">
      {/* The bottom padding on phones is not decoration: the WhatsApp button is
          fixed bottom-right and 56 px tall, so at full scroll it would sit on
          the registered address and GSTIN, the lines that are here for
          compliance. From lg the bottom row keeps clear of it on the right
          instead (lg:pr-44), which costs no height. */}
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-12 lg:pb-8">
        <div className="grid gap-x-10 gap-y-4 lg:gap-y-7 lg:grid-cols-[minmax(260px,1.5fr)_repeat(3,minmax(0,1fr))]">
          {/* Brand line and the contacts */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 lg:block">
            <Link href="/" aria-label="COREFRAME Home" className="inline-flex min-h-11 items-center">
              <span className="lg:hidden"><CoreframeWordmarkAtlas variant="light" iconSize={26} animated={false} /></span>
              <span className="hidden lg:inline-flex"><CoreframeWordmarkAtlas variant="light" iconSize={40} animated={false} /></span>
            </Link>
            <p className="mt-1 hidden max-w-xs text-[13.5px] leading-5 text-ink-2 lg:block">
              Cloud GPU workstations, ready to work, billed by the minute. Hosted in India.
            </p>
            {/* Every contact does its job in one tap (owner, 1 Nov 2026): mail
                writes, call dials, WhatsApp opens a chat. One row of marks,
                each with its name for a screen reader. */}
            <div className="-mr-3 flex flex-wrap items-center lg:mt-3 lg:-ml-3 lg:mr-0">
              <a href={`mailto:${COMPANY.email}`} className={icon} aria-label={`Email ${COMPANY.email}`} title={COMPANY.email}>
                <MailIcon className="h-[18px] w-[18px]" />
              </a>
              <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className={icon} aria-label={`WhatsApp ${COMPANY.phone}`} title={`WhatsApp ${COMPANY.phone}`}>
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </a>
              {/* The Instagram profile is the one in the Organization schema
                  (layout.tsx sameAs); this link is what lets a crawler verify it. */}
              <a href={COMPANY_INSTAGRAM_URL} target="_blank" rel="noreferrer" className={icon} aria-label={`Instagram ${COMPANY_INSTAGRAM_HANDLE}`} title={COMPANY_INSTAGRAM_HANDLE}>
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
              <a href={COMPANY_LINKEDIN_URL} target="_blank" rel="noreferrer" className={icon} aria-label="Coreframe on LinkedIn" title="LinkedIn">
                <LinkedInIcon className="h-[18px] w-[18px]" />
              </a>
              {/* The building, linked to the Business Profile. */}
              <a href={COMPANY_MAPS_URL} target="_blank" rel="noreferrer" className={icon} aria-label={`Find us on Google Maps: ${COMPANY_VISITING_ADDRESS_LINE}`} title={COMPANY_VISITING_ADDRESS_LINE}>
                <MapPinIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
            <p className="mt-1 hidden text-[13.5px] leading-6 text-ink-2 lg:block">
              <a href={`mailto:${COMPANY.email}`} className="text-ink-2 transition hover:text-ink">{COMPANY.email}</a>
              <span aria-hidden> · </span>
              <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="text-ink-2 whitespace-nowrap transition hover:text-ink">WhatsApp {COMPANY.phone}</a>
            </p>
          </div>

          {/* PHONES (owner, 30 Dec 2026: "the big footer must be shrunk for
              mobile"): the key pages in two rows, everything else in one closed
              row below. Same links, still plain <a> in the HTML. */}
          <nav aria-label="Key pages" className="-mt-3 grid grid-cols-3 gap-x-4 lg:hidden">
            {KEY_LINKS.filter((l) => l.href !== "/blog" || visiblePosts().length > 0).map((l) => (
              <Link key={l.href} href={l.href} className={link}>{l.label}</Link>
            ))}
          </nav>

          <div className="hidden lg:contents">
            <Group title="Product">
              {OFFERINGS.map((o) => (
                <Link key={o.id} href={o.href} className={link}>{o.footerName}</Link>
              ))}
              <Link href="/pricing" className={link}>Pricing</Link>
              <Link href="/enterprise" className={link}>Team plans</Link>
              <Link href="/education" className={link}>Colleges and universities</Link>
              <Link href="/download" className={link}>Download the app</Link>
              {/* Studio (owner, 1 Dec 2026): named, tagged, not for sale. */}
              <a href={STUDIO_NOTICE.href} className={`${link} gap-x-1.5`}>
                {STUDIO_NOTICE.label}
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] leading-none font-semibold tracking-[0.05em] whitespace-nowrap text-white/80 uppercase">
                  {STUDIO_NOTICE.tag}
                </span>
              </a>
            </Group>

            <Group title="Company">
              <Link href="/about" className={link}>About Coreframe</Link>
              <Link href="/trust" className={link}>Security and data</Link>
              {/* Only when /blog exists on this build: a link to a page that
                  404s in production is worse than no link. */}
              {visiblePosts().length ? <Link href="/blog" className={link}>Blog</Link> : null}
              <Link href="/support" className={link}>Support</Link>
              <Link href="/request-demo" className={link}>Book a demo</Link>
              {/* Public review links (owner, 10 Dec 2026). */}
              {COMPANY_REVIEW_LINKS.map((r) => (
                <a key={r.href} href={r.href} target="_blank" rel="noopener" className={link}>{r.label}</a>
              ))}
            </Group>

            {/* The application pages people ask for most; the rest are one
                tap away in the row below and in /apps. Generated from
                lib/software-facts.ts, so a new page cannot be left out. */}
            <div className="col-span-2 lg:col-span-1 lg:order-none">
              <h2 className="cf-eyebrow">Software</h2>
              <div className="mt-2 flex flex-wrap gap-x-6 lg:flex-col">
                {software.map((s) => (
                  <Link key={s.href} href={s.href} className={link}>{s.short}</Link>
                ))}
                <Link href="/apps" className={link}>Everything preinstalled</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Phones: every other page in one closed row (collapse, never hide). */}
        <details className="group mt-3 border-t border-rule lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13.5px] font-medium text-ink-2 transition hover:text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-[16px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
            All pages, software and guides
          </summary>
          <ul className="flex flex-wrap gap-x-5 pb-3">
            {[
              ...OFFERINGS.map((o) => ({ label: o.footerName, href: o.href })),
              { label: "Team plans", href: "/enterprise" },
              { label: "Colleges and universities", href: "/education" },
              { label: STUDIO_NOTICE.label, href: STUDIO_NOTICE.href },
              { label: "Security and data", href: "/trust" },
              { label: "Book a demo", href: "/request-demo" },
              ...COMPANY_REVIEW_LINKS.map((r) => ({ label: r.label, href: r.href })),
              ...SOFTWARE_DIRECTORY.map((x) => ({ label: x.short, href: x.href })),
              { label: "Everything preinstalled", href: "/apps" },
              ...GUIDES,
            ].map((l) => (
              <li key={`m-${l.href}`}>
                <a href={l.href} className="flex min-h-11 items-center text-[13.5px] text-ink-2 transition hover:text-ink">{l.label}</a>
              </li>
            ))}
          </ul>
        </details>

        {/* Every other application page and guide: closed by default, in the
            HTML always (SEO plan 22 Oct and GEO audit 13 Oct 2026: these pages
            rely on a sitewide link). */}
        <details className="group mt-6 hidden border-t border-rule lg:block">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13.5px] font-medium text-ink-2 transition hover:text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="text-[16px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
            More software and guides
          </summary>
          <ul className="flex flex-wrap gap-x-5 pb-3">
            {[...moreSoftware.map((s) => ({ label: s.short, href: s.href })), ...GUIDES].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center text-[13.5px] text-ink-2 transition hover:text-ink lg:min-h-8">{l.label}</Link>
              </li>
            ))}
          </ul>
        </details>

        {/* Bottom row: the legal links and the registered identity, which must
            match the GST certificate exactly (lib/company.ts). */}
        <div className="flex flex-col gap-x-8 gap-y-1 border-t border-rule pt-3 lg:flex-row lg:gap-y-3 lg:pt-4 lg:items-start lg:justify-between lg:pr-44">
          <div className="order-2 min-w-0 text-[11.5px] leading-[17px] text-ink-2 lg:order-none lg:text-[13px] lg:leading-5">
            <p>
              © {new Date().getFullYear()} {COMPANY.displayName} · CIN {COMPANY.cin} · GSTIN {COMPANY.gstin} · D-U-N-S {COMPANY.duns}
            </p>
            <p>
              Registered office: {COMPANY_ADDRESS_LINE} · <FooterTaxNote />
            </p>
          </div>
          <nav aria-label="Legal" className="order-1 flex flex-wrap lg:order-none items-center gap-x-4 lg:gap-x-5 text-[13px] lg:max-w-[27rem] lg:shrink-0 lg:justify-end">
            {[
              { label: "Privacy", href: "/privacy-policy" },
              { label: "Terms", href: "/terms-of-service" },
              { label: "Fair use", href: "/fair-use-policy" },
              { label: "Refunds", href: "/refund-policy" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="flex min-h-11 items-center text-ink-2 transition hover:text-ink lg:min-h-8">{l.label}</Link>
            ))}
            {/* Reopens the consent bar (10 Nov 2026). */}
            <CookieSettingsLink className="flex min-h-11 items-center text-left text-ink-2 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue lg:min-h-8" />
            {/* Owner, 16 Nov 2026: Google's "preferred source" for Top Stories. */}
            <PreferredSourceFooterLink className="flex min-h-11 items-center gap-1.5 text-ink-2 transition hover:text-ink lg:min-h-8" />
            <SoundToggle className="min-h-11 lg:min-h-8" />
          </nav>
        </div>
      </div>
    </footer>
  );
}
