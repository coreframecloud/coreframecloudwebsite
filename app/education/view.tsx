import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, HardDrive, LayoutDashboard, MonitorSmartphone } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { PageByline } from "@/components/seo/page-byline";
import { breadcrumbList, faqPage } from "@/lib/seo";
import { FaqList } from "@/components/ui/faq-list";
import { ExplainerVideo } from "@/components/video/explainer-video";
import { ScreenGallery, type ShotGroup } from "@/components/education/screen-gallery";
import type { Currency } from "@/lib/money";

/**
 * /education: GPU workstations for colleges, universities, design schools and
 * training institutes (owner, 17 Nov 2026). Never name a client institute on
 * this page. No hourly prices (owner decision): institutional deals are quoted
 * on students, hours per day and storage, so the one CTA is a demo request.
 *
 * 1 Dec 2026 (owner): linked from intro emails to professors and deans. The
 * two reels at the top, then "A peek inside": real Connect screens with demo
 * data, Coreframe branding only (no white-label framing). The admin and spend
 * screens show money, so this view renders /education in rupees and
 * /usd/education in dollars (proxy.ts rewrites a visitor outside India).
 */

const DEMO_HREF = "/request-demo?type=Education%20%2F%20student%20labs";
const DEMO_LABEL = "Book a 15-minute demo";

export const educationMetadata: Metadata = {
  title: { absolute: "GPU Workstations for Colleges and Universities | Coreframe" },
  description:
    "A cloud computer lab for your students: a Windows RTX workstation each, on the laptops they already have. Per-student storage, spend limits and one admin view.",
  keywords: [
    "gpu workstations for colleges",
    "cloud computer lab for universities",
    "virtual computer lab for students",
    "cloud lab for architecture students",
    "gpu lab for design schools",
    "remote workstations for students",
  ],
  alternates: { canonical: "/education" },
};

const IDEAS = [
  {
    icon: MonitorSmartphone,
    title: "A workstation for each student",
    line: "Full Windows with an RTX GPU, streamed to a student laptop or an old lab PC.",
  },
  {
    icon: CalendarClock,
    title: "Batches share machines",
    line: "Morning and evening batches use the same workstations. Pay for hours in use, not empty seats.",
  },
  {
    icon: HardDrive,
    title: "Files for every student",
    line: "Each student keeps their own files. A shared drive holds class projects and libraries.",
  },
  {
    icon: LayoutDashboard,
    title: "One admin view",
    line: "Add students, see who is working, set a monthly spending limit for each.",
  },
];

function groups(currency: Currency): ShotGroup[] {
  const c = currency === "USD" ? "usd" : "inr";
  return [
    {
      id: "inside-admin",
      title: "Your admin view",
      line: "Invite students by email, approve who joins, set each one's monthly limit.",
      shots: [
        { name: `admin-invite-${c}`, label: "Invite students, with a spending limit", alt: "Coreframe Cloud Connect Team screen: member count, hours this month, who is live, shared storage, and an invite form with email, monthly spending limit and role" },
        { name: `admin-manage-${c}`, label: "Approve, change limits, remove", alt: "Coreframe Cloud Connect Team screen: a join request waiting for approval and the member list with a menu to make admin, edit the spending limit or remove" },
      ],
    },
    {
      id: "inside-student",
      title: "A student's session",
      line: "Sign in, pick a workstation, launch, work, end. Billing stops at the end.",
      shots: [
        { name: "student-signin", label: "Sign in with a one-time code", alt: "Coreframe Cloud Connect sign-in screen: email, then a one-time code" },
        { name: "student-pick", label: "Pick a workstation", alt: "Choosing between an RTX A4000 and an RTX 5080 workstation, both 16 GB of graphics memory, then Launch workstation" },
        { name: "student-starting", label: "Starting up", alt: "The workstation starting: reserving, starting the machine, setting up Windows, streaming, ready" },
        { name: "student-session", label: "Connected and working", alt: "In session: the Windows desktop streams to the student's computer, with the session timer and End session" },
        { name: "student-end", label: "End the session", alt: "End your workstation session dialog: the workstation disconnects and billing stops; everything in Files is kept" },
      ],
    },
    {
      id: "inside-options",
      title: "What students can do",
      line: "Their own files drive, a help page that checks the connection, a choice of GPU.",
      shots: [
        { name: "option-files", label: "Their own files", alt: "Files screen: the student's personal files with upload, download and folders, shown on the workstation as the project drive" },
        { name: "option-help", label: "Help and connection check", alt: "Help and status screen: internet, Coreframe service, file storage and workstation all healthy, a stream quality check and a way to ask for help" },
        { name: "option-gpu", label: "Choose the GPU", alt: "The workstation picker with the RTX A4000 chosen: 16 GB graphics memory, 64 GB RAM" },
      ],
    },
    {
      id: "inside-spend",
      title: "How the college tracks spend",
      line:
        currency === "USD"
          ? "One college wallet. Each student's spend against their limit. An invoice for every top-up."
          : "One college wallet. Each student's spend against their limit. A GST invoice for every top-up.",
      shots: [
        { name: `spend-members-${c}`, label: "Spend per student, this month", alt: "Team screen: hours this month and the amount from the wallet, then every member's spend this month against their monthly limit, with a bar for each" },
        { name: `spend-student-${c}`, label: "What a student sees", alt: "A student's wallet screen: paid from the company wallet, their spend this month against their limit, and a warning at 82% used" },
        { name: `spend-invoices-${c}`, label: currency === "USD" ? "Invoices" : "GST invoices", alt: "Invoices screen: one tax invoice per top-up, each with a PDF" },
      ],
    },
  ];
}

const STEPS = [
  { n: "1", title: "Tell us about your batches", line: "Students, hours a day, and the software they need." },
  { n: "2", title: "We set up the lab", line: "Workstations, storage and a login for every student." },
  { n: "3", title: "Students sign in", line: "From their own laptop or a lab PC. Work saves to their drive." },
];

function faqs(currency: Currency) {
  return [
    {
      q: "What do students need on their side?",
      a: "A laptop or lab PC and a steady internet connection.\n- The Coreframe Cloud Connect app for Windows or Mac\n- The heavy work runs on our workstations",
    },
    {
      q: "Which GPUs do students get?",
      a: "RTX workstations with 12 or 16 GB of graphics memory.\n- RTX 5070 12 GB or RTX 5080 16 GB\n- Full Windows, a desktop of their own",
    },
    {
      q: "Can two batches share the same workstations?",
      a: "Yes.\n- A morning and an evening batch use the same machines in turn\n- Each student keeps their own login and files",
    },
    {
      q: "Which software is ready to use?",
      a: "D5 Render, Twinmotion, Blender and Unreal Engine come installed.\n- Lumion and other paid software run on the institute's own licence",
    },
    {
      q: "How does the college control spend?",
      a: "One college wallet pays for every student.\n- A monthly spending limit per student, set when you add them\n- At the limit, new sessions wait until an admin raises it\n- " +
        (currency === "USD" ? "An invoice for every top-up" : "A GST invoice for every top-up"),
    },
    {
      q: "Can the app carry our institute's name?",
      a: "Yes, on request.\n- Students sign in to an app with your logo",
    },
    {
      q: "Where are the workstations and student data?",
      a: "In a Tier II data centre in India.\n- Student work and data stay in India",
    },
    {
      q: "How is it priced?",
      a: "We quote per institute.\n- Based on students, hours per day and storage\n- One bill for the institute",
    },
  ];
}

export default function EducationView({ currency }: { currency: Currency }) {
  const FAQS = faqs(currency);
  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <JsonLd data={breadcrumbList([{ name: "For colleges and universities", path: "/education" }])} />
      <JsonLd data={faqPage(FAQS)} />

      <main className="relative">
        {/* Hero: the pitch on the left, both reels on the right (side by side
            from md, stacked on a phone). */}
        <section className="cf-pagehero px-5">
          <div className="cf-page grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-14">
            <div className="min-w-0 max-w-[36rem]">
              <div className="cf-eyebrow">For colleges and universities</div>
              <h1 className="cf-display mt-3 xl:text-[48px]">A GPU workstation for every student, without building a lab.</h1>
              <ul className="cf-lead mt-5 space-y-1.5">
                <li>A full Windows RTX workstation per student</li>
                <li>On the laptop or lab PC they already have</li>
                <li>One admin view, one bill, a limit per student</li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={DEMO_HREF} className="cf-btn-primary" data-cf-cta="edu_demo_hero">{DEMO_LABEL}</Link>
                <a href="#inside" className="cf-btn-secondary">See the app</a>
              </div>
              <PageByline path="/education" className="mt-4 text-ink-3" />
            </div>
            <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 sm:gap-5">
              <ExplainerVideo
                video="how"
                currency={currency}
                where="education_hero"
                caption="Who Coreframe is for · 30 sec"
                widthClass="max-w-[300px] sm:w-[300px]"
              />
              <ExplainerVideo
                video="faq"
                where="education_hero"
                autoPlay={false}
                caption="Set up in 6 steps · 1 min"
                widthClass="max-w-[300px] sm:w-[300px]"
              />
            </div>
          </div>
        </section>

        <section className="cf-section px-5">
          <div className="cf-wide">
            <h2 className="cf-section-title">A computer lab that runs in the cloud.</h2>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {IDEAS.map((f) => (
                <div key={f.title} className="cf-card cfh-lift">
                  <f.icon aria-hidden className="h-7 w-7 text-blue" strokeWidth={1.6} />
                  <h3 className="mt-4 font-heading text-[18px] leading-6 font-medium text-ink">{f.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-6 text-ink-2">{f.line}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="inside" className="cf-section scroll-mt-16 px-5 pt-0">
          <div className="cf-wide">
            <h2 className="cf-section-title">A peek inside the app.</h2>
            <p className="cf-section-copy mt-3">Real Coreframe Cloud Connect screens, demo data. Click any screen to enlarge.</p>
            <div className="mt-10">
              <ScreenGallery groups={groups(currency)} />
            </div>
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-wide grid items-start gap-10 lg:grid-cols-2">
            <div className="min-w-0">
              <h2 className="cf-section-title">Software ready on day one.</h2>
              <ul className="cf-section-copy mt-3 list-disc space-y-1.5 pl-5">
                <li>D5 Render, Twinmotion, Blender and Unreal Engine installed</li>
                <li>Lumion on your own licence</li>
              </ul>
            </div>
            <div className="min-w-0">
              <h2 className="cf-section-title">Student data stays in India.</h2>
              <ul className="cf-section-copy mt-3 list-disc space-y-1.5 pl-5">
                <li>Hosted in a Tier II data centre in India</li>
                <li>Student work and files stay in India</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-wide">
            <h2 className="cf-section-title">How it starts.</h2>
            <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded-[24px] bg-paper-2 p-6 sm:p-7">
                  <span className="font-heading text-[28px] leading-none font-medium text-blue">{s.n}</span>
                  <h3 className="mt-3 font-heading text-[18px] leading-6 font-medium text-ink">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-6 text-ink-2">{s.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-col">
            <h2 className="cf-section-title">Questions</h2>
            <FaqList items={FAQS} className="mt-6" />
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-wide">
            <div className="relative isolate overflow-hidden rounded-[32px] bg-night px-7 py-14 text-white sm:px-14">
              <h2 className="font-heading text-[30px] leading-tight font-medium sm:text-[38px]">See it with your own batch in mind.</h2>
              <p className="mt-3 max-w-md text-white/70">15 minutes on a call. We show the student and admin views and answer your questions.</p>
              <div className="mt-8">
                <Link href={DEMO_HREF} className="cfh-pill-light" data-cf-cta="edu_demo_footer">{DEMO_LABEL}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
