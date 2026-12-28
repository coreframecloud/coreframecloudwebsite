/**
 * Per-software landing pages.
 *
 * One page per application an architect or engineer actually searches for.
 * "Cloud GPU" is not a search anyone makes; "run Lumion without a gaming
 * laptop" is. Each entry answers that specific question rather than describing
 * our infrastructure.
 *
 * Written for two readers at once:
 *   - a person skimming for whether this solves their problem
 *   - an AI assistant retrieving a page to answer someone's question, which
 *     needs plain facts in the order an answer uses them
 *
 * Every page renders FAQPage schema from `faqs`, so an assistant finds
 * questions already paired with answers instead of inferring them from prose.
 *
 * FACTS MUST STAY TRUE. Prices live in the rate card and are never repeated
 * here; hardware and behaviour claims must match what the machines do.
 */

import { GPU_CLASS, NODE, replacementCost } from "./node-spec";
import type { Currency } from "./money";

export type SoftwarePage = {
  /** URL slug under / */
  slug: string;
  title: string;
  /**
   * The <title>, when `title` (which is also the H1) would run past 60
   * characters once the " | Coreframe Cloud" suffix is added. Google cuts a
   * long title at about 60, and what it cut was the application name's
   * qualifier, not the brand.
   */
  metaTitle?: string;
  description: string;
  /** One-paragraph answer to "what is this page about", used as the lead. */
  intro: string;
  /** The problem the reader arrived with, in their words. */
  problem: string;
  /** Why this specific application benefits — not generic cloud copy. */
  why: string[];
  /** Whether we preinstall it, or they bring a licence. Honesty up front. */
  licence: string;
  faqs: { q: string; a: string }[];
  /**
   * Optional long-form body, rendered between "why" and licensing.
   *
   * Added because the short form was not competitive. /software/3ds-max-cloud-workstation
   * drew 183 impressions in 90 days and zero clicks at position 24, against
   * pages running several times its length. Four bullets and three FAQs cannot
   * answer "3ds max cloud workstation rental" better than a page that actually
   * works the question through, and an answer engine has nothing to quote.
   */
  sections?: { h2: string; body: string[] }[];
  /** Related slugs for internal linking. */
  related: string[];
  /**
   * The whole <title>, brand included, when the "| Coreframe Cloud" suffix
   * would push it past ~60 characters (SEO review 18 Oct 2026).
   */
  absoluteTitle?: string;
  /** The H1, when it should differ from `title`. */
  h1?: string;
  /**
   * Live prices under the lead, from the rate card (never typed here):
   * "answer" = the answer-first passage plus the spec table (GPU rental page);
   * "line" = one line with the hourly rate in the visitor's currency.
   * Since 11 Nov 2026 every page's hero shows the price block (components/
   * software/software-start.tsx), so "line" no longer adds a second line.
   */
  livePrice?: "answer" | "line";
  /** Short sections shown open (not folded), each with an optional link. */
  callouts?: { h2: string; body: string; link?: { href: string; label: string } }[];
  /** Adds the quiet "Studio of 3 or more? Team plans" link. */
  teamPlansLink?: boolean;
  /** Visible content date, e.g. "18 October 2026". */
  lastUpdated?: string;
};

const RESET_ANSWER =
  "Every session starts from an identical clean machine, so anything you install during a session is removed when it ends. Your project files live on NAS storage, which persists between sessions. That reset is how we make sure nothing from another customer's work, or yours, is left on the machine. It matters when a project is under NDA.";

const LICENCE_BYOL =
  "You install it and sign in with your own licence, exactly as you would on a new PC. We don't supply licences for commercial software, because the licence belongs to you and not to the machine.";

/**
 * The pages, built for one display currency (owner, 18 Oct 2026: one currency
 * per visitor). The rupee build is the source copy (sitemap, llms.txt). The
 * dollar build quotes the dollar hardware estimate (replacementCost("USD"),
 * $6,000, owner 18 Oct 2026) and drops the GST and rupee claims.
 */
function buildSoftwarePages(cur: Currency): SoftwarePage[] {
  const usd = cur === "USD";
  const machineCost = replacementCost(cur);
  return [
  {
    slug: "revit-cloud-workstation",
    title: "Revit Cloud Workstation: run Revit on a rented RTX GPU",
    metaTitle: "Revit Cloud Workstation, rented RTX GPU",
    teamPlansLink: true,
    lastUpdated: "14 December 2026",
    description:
      "Run Autodesk Revit on a Windows GPU workstation in India, billed per minute. Bring your Autodesk licence, open large models, and render without buying hardware.",
    intro:
      `A Revit cloud workstation for the models your laptop can't hold. Revit is hard on underpowered machines. Big federated models crawl, views take seconds to regenerate, and a render ties up the only computer you have. A Coreframe workstation gives you a ${GPU_CLASS} and workstation RAM for as long as you need it, billed by the minute.`,
    problem:
      "Your laptop copes with small models but stalls on the coordinated one the whole team works in. And buying a workstation for the two weeks a year you need one doesn't add up.",
    why: [
      "Large models open and move around on hardware sized for them.",
      "Rendering runs on the rented machine, so your own computer stays free to keep working.",
      "Link Revit with Enscape, Twinmotion or D5 Render in the same session. They're all ordinary Windows applications on your desktop.",
      "Pay for the deadline week and nothing else.",
    ],
    licence: LICENCE_BYOL + " Install Revit from your own Autodesk account at manage.autodesk.com, which is what ties the install to your seat.",
    faqs: [
      {
        q: "Can I run Autodesk Revit on a cloud GPU workstation?",
        a: "Yes. A Coreframe workstation is a full Windows machine with an RTX GPU, and Revit runs exactly as it would on a local PC. Autodesk only lets you download the installer from your own account, so you install it and sign in with your own subscription. Each session starts from a clean machine, so software you install is removed when it ends, unless you choose a persistent workstation (available on selected GPUs), which keeps your own Windows disk between sessions.",
      },
      {
        q: "Does Coreframe provide a Revit licence?",
        a: "No. Autodesk licences are issued to a named user, so you bring your own and sign in during the session. We provide the machine and you provide the licence.",
      },
      {
        q: "Will my Revit files be there next time?",
        a: RESET_ANSWER,
      },
      {
        q: "Is there a cloud workstation for BIM?",
        a: "Yes. A Coreframe workstation is a full Windows desktop, so BIM tools such as Revit, Archicad and AutoCAD install and run as they do on a local PC, with your own licence. Large coordinated models get a dedicated RTX GPU and workstation RAM, and Enscape, Twinmotion or D5 Render can run on the same desktop for the visuals. You pay per minute, for the weeks a project needs it.",
      },
      {
        q: "How much does it cost to run Revit on Coreframe?",
        a: "You pay per minute of streaming time at the published GPU-hour rate. There's no setup fee and no monthly minimum, and we don't bill for provisioning time or failed connections.",
      },
    ],
    related: ["enscape-cloud-gpu", "cloud-rendering-for-architects", "3ds-max-cloud-workstation", "twinmotion-cloud-workstation", "sketchup-cloud-workstation", "autocad-cloud-workstation", "archicad-cloud-workstation", "dwg-check"],
  },

  {
    slug: "3ds-max-cloud-workstation",
    title: "3ds Max Cloud Workstation: GPU rendering by the hour",
    metaTitle: "3ds Max Cloud Workstation by the hour",
    // 19 Oct 2026: "3ds max cloud rendering (service)" and "cloud rendering
    // for 3ds max" (~64 impressions, no clicks) lead the title now. Was
    // "3ds Max Cloud Workstation & Rendering, RTX 5080 | Coreframe".
    absoluteTitle: "3ds Max Cloud Rendering on a GPU Workstation | Coreframe",
    callouts: [
      {
        h2: "3ds Max cloud rendering: workstation or render farm?",
        body: "A render farm takes a finished scene and renders its frames on many machines; you submit and wait. A cloud workstation is one machine you drive yourself: you model, light, tweak materials and render in the same session. For look development and stills, a workstation fits; for a long animation split across many machines, a farm does.",
        link: { href: "/cloud-workstation-vs-render-farm", label: "Cloud workstation vs render farm" },
      },
      {
        // AEO plan 1 Nov 2026, A11: "cloud desktop for 3ds max rendering", "3ds max cloud vdi provider".
        h2: "3ds Max cloud rendering and cloud desktop (VDI)",
        body: "A Coreframe workstation is a cloud desktop, the kind of thing IT teams call VDI: a full Windows desktop with a dedicated RTX GPU, streamed to your own PC through the Coreframe Cloud Connect app. 3ds Max, V-Ray and Vantage run on it with your own licences, you render on it directly, and billing is per minute. There is no VDI server for your IT team to build or run.",
        link: { href: "/virtual-workstation-vs-gpu-server", label: "Cloud virtual workstation vs a GPU server" },
      },
    ],
    teamPlansLink: true,
    lastUpdated: "28 December 2026",
    description:
      "3ds Max cloud rendering on a rented GPU workstation: V-Ray GPU and Chaos Vantage on a workstation-class RTX card, your own licence, billed per minute.",
    intro:
      "3ds Max with V-Ray or Corona is the classic case for renting a GPU, because the work comes in bursts. You need serious hardware for a few days before a deadline and almost none for the rest of the month.",
    problem:
      `Rendering ties up your workstation for hours, and the machine that would do it comfortably lands at about ${machineCost} and sits idle most of the year.`,
    why: [
      "V-Ray GPU and Chaos Vantage render on the graphics card, which is what this hardware is for. Corona is a CPU renderer, so read the note below before you assume it gets faster.",
      "Your own computer stays usable while the render runs on the rented machine.",
      "Rent for the deadline and stop paying once it ships.",
      "Scene files stay on persistent NAS storage between sessions.",
    ],
    licence: LICENCE_BYOL + " That covers 3ds Max itself and whichever renderer you sign in to with your Chaos account: V-Ray, Corona or Vantage.",
    sections: [
      {
        h2: "Which renderer you use changes the answer.",
        body: [
          "What we'd recommend for 3ds Max depends on what you render with. It's worth getting this right, because the wrong assumption costs you money.",
          `V-Ray GPU and Chaos Vantage do their work on the graphics card. Those are the cases a rented ${GPU_CLASS} is built for: VRAM is the ceiling on how much scene fits, and every Coreframe GPU has far more than the 6 to 8 GB in most laptops and entry desktops sold for design work. When a GPU render fails or forces you to cut texture resolution, VRAM is almost always why.`,
          `Corona is a CPU renderer. So is V-Ray's CPU engine, which many studios still use for final frames. A Coreframe node has a high-performance desktop CPU (the vCPU count is on the pricing page). That's a sensible CPU for driving a viewport and a GPU renderer, but it isn't a render node for CPU work. If your final frames come out of Corona, a rented workstation won't change that, and we'd rather tell you here than have you find out in your first session.`,
          "Most studios are somewhere in between. They model and light interactively on the GPU in Vantage or V-Ray GPU and keep CPU final frames wherever they already run. That works well, and it's easier if you plan for it from the start.",
        ],
      },
      {
        h2: "Why studios rent for 3ds Max specifically.",
        body: [
          `Archviz work in 3ds Max comes in bursts, which makes buying hardware a poor deal. There is a week before a client presentation when the machine cannot keep up, and three weeks afterwards when it idles. A workstation that renders comfortably lands at roughly ${machineCost}${usd ? "" : " in India"}, is bought once, and is still on the books whether or not the project that justified it goes ahead.`,
          "The second reason is that rendering takes the machine away from you. A local render ties up the computer you also model on, so the afternoon is spent waiting. Run it on a rented machine and you get the afternoon back, because your own computer stays free while the render runs somewhere else.",
          `The third is hiring. A studio taking on a remote 3ds Max artist otherwise has to ship them a workstation, buy a laptop that cannot really cope, or hope they own something adequate. A rented machine they reach from their own laptop is a monthly line item instead of ${machineCost} of hardware, and it stops cleanly if the arrangement does not.`,
        ],
      },
      {
        h2: "What the session is actually like.",
        body: [
          `You get a full Windows desktop (${NODE.os}). You install 3ds Max and your renderer with your own Autodesk and Chaos accounts, open your scene from persistent storage and get on with it. The viewport, material editor and render setup all work the same as on a machine under your desk.`,
          "The machine resets to a clean image when the session ends. That's how we can promise nothing from another studio's work is on it when you get it. Your scene files don't live on that machine. They sit on storage that persists between sessions, so a session you open on Friday picks up where Monday's stopped, with nothing copied around. On a committed monthly plan we build your applications into the baseline image on your nodes, so they are already there when you sign in.",
          "Billing runs per minute from when you connect. Preparing the machine and uploads are free. If you don't connect within 10 minutes of your workstation being ready, it shuts down and those 10 minutes are charged; if a connection fails on our side, nothing is charged.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I run 3ds Max and V-Ray on a rented cloud GPU?",
        a: "Yes. You get a full Windows desktop with an RTX GPU, and 3ds Max, V-Ray, Corona and Chaos Vantage all run normally. Autodesk and Chaos both need your own account to download, so you install them and sign in with your own licences. Each session starts from a clean machine, so software you install is removed when it ends, unless you choose a persistent workstation (available on selected GPUs), which keeps your own Windows disk between sessions.",
      },
      {
        q: "Is this a render farm?",
        a: "No. A render farm takes a submitted job and sends back frames. Coreframe gives you an interactive workstation you drive yourself, so you can set up the scene, tweak materials and render in the same session, just as you would locally.",
      },
      { q: "What happens to my scene files after the session?", a: RESET_ANSWER },
      {
        q: "Will Corona render faster on a Coreframe workstation?",
        a: `Probably not, and it's better to know that now. Corona is a CPU renderer, and a Coreframe node has a high-performance desktop CPU, not a render-node CPU. That's enough to drive the application and a GPU renderer, but it isn't a CPU render node, so if your final frames come out of Corona the machine won't change that. It helps with V-Ray GPU and Chaos Vantage, which render on the graphics card.`,
      },
      {
        q: "How much VRAM do I need for 3ds Max GPU rendering?",
        a: `VRAM sets a limit on what fits. Geometry, textures and lightmaps all have to fit on the card, and when they don't, a GPU render fails or you have to cut texture resolution. Every Coreframe GPU has far more than the 6 to 8 GB in many laptops and entry desktops sold for design work. We can't predict how your particular scene will behave, so open it in a session and watch the VRAM meter.`,
      },
      {
        // 28 Dec 2026 (GSC 90 days): "3ds max cloud rendering service" (32
        // impressions, 47), "3ds max workstation" (31, 25), no clicks.
        q: "Is there a 3ds Max cloud rendering service?",
        a: "There are two kinds. A render farm takes your finished 3ds Max scene through a plugin and renders the frames on many machines. A cloud workstation, which is what Coreframe rents, is a Windows desktop with an RTX GPU where you open 3ds Max yourself and render with V-Ray GPU or Chaos Vantage while your own computer stays free. Pick the farm for long animations and the workstation for stills, look development and client changes.",
      },
      {
        q: "What workstation do I need for 3ds Max?",
        a: "For modelling, a fast CPU and 32 GB of RAM or more. For V-Ray GPU or Chaos Vantage, a dedicated NVIDIA RTX card, with as much VRAM as you can get: heavy archviz scenes outgrow 8 GB. If you need that power only before deadlines, rent a cloud GPU workstation by the minute instead of buying one.",
      },
      {
        q: "Do I need to reinstall 3ds Max every session?",
        a: "On ad-hoc hourly sessions, yes, because the machine resets to a clean image each time and the setup time is billed like any other minute. On a committed monthly plan we build your applications into the baseline image on your nodes, so they are there when you sign in. If you tell us what you use before your first session, we install it beforehand so your first hours test your real workflow instead of paying for setup.",
      },
    ],
    related: ["architectural-visualization", "vray-cloud-rendering", "chaos-vantage-cloud-workstation", "cloud-workstation-vs-render-farm", "revit-cloud-workstation", "sketchup-cloud-workstation", "dwg-check"],
  },

  {
    slug: "sketchup-cloud-workstation",
    lastUpdated: "11 November 2026",
    title: "SketchUp Cloud Workstation with GPU rendering",
    metaTitle: "SketchUp Cloud Workstation, GPU rendering",
    description:
      "Run SketchUp Pro with Enscape, V-Ray or D5 Render on a rented Windows RTX workstation in India. Per-minute billing, bring your own licence.",
    intro:
      "SketchUp itself is light, but the renderer attached to it is heavy. Enscape, V-Ray and D5 all want a real GPU, and that's where a modelling laptop gives up.",
    problem:
      "SketchUp runs fine until you hit Render. Then the machine that models comfortably can't produce the walkthrough the client asked for.",
    why: [
      "Real-time rendering in Enscape or D5 at a frame rate that makes navigation usable.",
      "Model and render in one session, with no exporting between machines.",
      "Plugins behave as they do at home, because this is ordinary Windows and not a browser tool.",
    ],
    licence: LICENCE_BYOL + " SketchUp Pro signs in with your Trimble account.",
    faqs: [
      {
        q: "Can I use SketchUp with Enscape on a cloud GPU workstation?",
        a: "Yes. Install SketchUp Pro and Enscape during your session and sign in with your own licences. Because Enscape is a plugin, install its host application first.",
      },
      {
        q: "Is a cloud workstation fast enough for real-time rendering?",
        a: `Yes. The rendering happens on the workstation's GPU and only the resulting video comes back to you, streamed at ${NODE.stream} through the Coreframe Cloud Connect app. So what your own laptop can do makes almost no difference to the image. A steady connection matters more than a fast one, and latency matters more than bandwidth.`,
      },
      { q: "Do my models persist between sessions?", a: RESET_ANSWER },
    ],
    related: ["architectural-visualization", "enscape-cloud-gpu", "d5-render-cloud-workstation", "revit-cloud-workstation", "vray-cloud-rendering", "twinmotion-cloud-workstation", "dwg-check"],
  },

  /**
   * Enscape is deliberately absent from this list. It has a fuller page of its
   * own at /enscape-cloud-gpu, and running both split the ranking signal --
   * the short one indexed at position 39.9 while the good one was unknown to
   * Google. /software/enscape-cloud-workstation 301s there in next.config.ts,
   * so the `related` links below point at pages that still exist.
   */
  {
    slug: "blender-cloud-workstation",
    lastUpdated: "28 December 2026",
    title: "Blender Cloud Workstation: Cycles rendering on a rented RTX GPU",
    // 28 Dec 2026: "rent gpu for blender" (21 impressions, 6.9) is the buying
    // search, so the <title> says it.
    metaTitle: "Rent a GPU for Blender by the Minute",
    description:
      "Run Blender with Cycles GPU rendering on a rented RTX workstation in India, billed per minute. Blender is preinstalled, so no licence is needed.",
    intro:
      "Blender is free, so the GPU is the only thing between you and a fast Cycles render. You can rent one by the minute instead of buying it, and Blender is already installed on every Coreframe workstation.",
    problem:
      "Cycles renders take all night on your laptop, and you can't justify a GPU upgrade for occasional work.",
    why: [
      "Blender is preinstalled and ready, with nothing to license or configure.",
      "Cycles GPU rendering on an RTX card, with the VRAM that heavy scenes need.",
      "Keep working on your own machine while the render runs on the rented one.",
      "It's free and open source, so there's no licence to bring.",
    ],
    licence:
      "None needed. Blender is free and open source, and we install it on every workstation, so you can open it and start working.",
    faqs: [
      {
        q: "Is Blender preinstalled on Coreframe workstations?",
        a: "Yes. Blender is free and open source, so we install it on the standard image. It is ready the moment your desktop appears, with no licence or sign-in required.",
      },
      {
        q: "Can I use Cycles GPU rendering?",
        a: "Yes. The workstation has an NVIDIA RTX GPU with the Studio driver installed, so Cycles GPU rendering works out of the box.",
      },
      usd
        ? {
            q: "Do I get an invoice for Blender rendering time?",
            a: "Yes. You pay from a prepaid wallet in US dollars with no GST, billed per minute of streaming, and an invoice is issued automatically for every payment.",
          }
        : {
            // 12 Dec 2026 AEO check: "cloud GPU for Blender in rupees with GST invoice" did not name us.
            q: "Can I rent a cloud GPU for Blender in rupees with a GST invoice?",
            a: "Yes. You pay in rupees from a prepaid wallet, billed per minute of streaming, and every top-up gets a GST invoice automatically. Business accounts can add their GSTIN so it appears on the invoice.",
          },
      { q: "Where should I keep my .blend files?", a: RESET_ANSWER },
    ],
    related: ["video-animation-rendering", "cloud-workstation-vs-render-farm", "d5-render-cloud-workstation", "3ds-max-cloud-workstation", "twinmotion-cloud-workstation", "houdini-cloud-workstation", "cinema-4d-cloud-workstation"],
  },

  {
    slug: "twinmotion-cloud-workstation",
    title: "Twinmotion Cloud Workstation for architects",
    metaTitle: "Twinmotion Cloud Workstation, by the minute",
    // 19 Oct 2026: "twinmotion workstation" (29 impressions, no clicks) leads
    // the <title>. Was "Twinmotion Cloud Workstation, RTX 5080 | Coreframe Cloud".
    // 14 Dec 2026: "twinmotion workstation" fell from 13.2 to 19.3; the phrase leads again.
    absoluteTitle: "Twinmotion Workstation in the Cloud, by the Minute | Coreframe",
    description:
      "Rent a Twinmotion workstation by the minute: a workstation-class RTX GPU with Twinmotion preinstalled, streamed to your own computer.",
    intro:
      "A Twinmotion workstation in the cloud: Twinmotion is preinstalled on every Coreframe workstation, and its free tier covers most individual users. All you rent is the GPU workstation that makes it run properly, by the minute.",
    livePrice: "line",
    lastUpdated: "14 December 2026",
    problem:
      "Twinmotion looks great in demos and stutters on your own laptop, especially with vegetation and reflections turned up.",
    why: [
      "Preinstalled, so you can be rendering minutes after signing up.",
      "Datasmith imports from Revit, SketchUp, Rhino and Archicad.",
      "Real-time navigation at a presentable frame rate.",
      "The free tier covers most individual users, so there's often no software cost at all.",
    ],
    licence:
      "Twinmotion is preinstalled. Its free tier covers most individual users; if you have a paid seat, sign in with your Epic account.",
    faqs: [
      {
        q: "Is Twinmotion preinstalled on Coreframe?",
        a: "Yes, it is part of the standard image, so it is available as soon as your session starts. Sign in with your Epic account if you have a paid licence.",
      },
      {
        q: "Can I import a Revit model into Twinmotion on the workstation?",
        a: "Yes. Install Revit with your own Autodesk licence in the same session and use Datasmith to import, exactly as you would locally.",
      },
      {
        // 12 Dec 2026 AEO check: "Twinmotion on a cloud computer from a MacBook" named no provider.
        q: "Can I run Twinmotion from a MacBook?",
        a: "Yes. Twinmotion runs on the Windows workstation with its NVIDIA RTX GPU, where it is preinstalled; your MacBook only shows the stream through Coreframe Cloud Connect for macOS (Apple silicon or Intel). Nothing else is installed on the Mac.",
      },
      {
        q: "What workstation do I need for Twinmotion?",
        a: "A Windows machine with a dedicated graphics card, and as much video memory as your scenes need: vegetation, high-resolution textures and large imported models all have to fit in VRAM. Twinmotion's path tracer also needs a card with hardware ray tracing. Every Coreframe workstation has a dedicated NVIDIA RTX GPU with ray tracing and Twinmotion already installed.",
      },
      { q: "Do my Twinmotion projects persist?", a: RESET_ANSWER },
    ],
    sections: [
      {
        h2: "A Twinmotion workstation: what actually matters",
        body: [
          "Video memory first. Twinmotion keeps the whole scene on the graphics card, so a project with dense vegetation, 4K textures or a full Revit model runs out of VRAM long before it runs out of speed. When it does, the viewport stutters or the scene won't load.",
          "Ray tracing second. Twinmotion's path tracer, the mode that gives the most realistic stills and videos, needs a GPU with hardware ray tracing. A laptop with integrated graphics can open small scenes but can't use it.",
          "A Coreframe workstation covers both: a dedicated NVIDIA RTX card with ray tracing, a full Windows desktop, Twinmotion preinstalled and project files kept between sessions, billed by the minute.",
        ],
      },
    ],
    related: ["architectural-visualization", "unreal-engine-cloud-workstation", "blender-cloud-workstation", "revit-cloud-workstation", "archicad-cloud-workstation", "vray-cloud-rendering"],
  },

  {
    slug: "vray-cloud-rendering",
    lastUpdated: "11 November 2026",
    title: "V-Ray Cloud Rendering on a rented GPU workstation",
    metaTitle: "V-Ray Cloud Rendering on a rented RTX GPU",
    description:
      "Run Chaos V-Ray GPU rendering on a rented RTX workstation in India, billed per minute. Works with 3ds Max, SketchUp, Rhino and Revit. Bring your Chaos licence.",
    intro:
      `V-Ray GPU wants VRAM and CUDA cores. Owning them means a machine at about ${machineCost} sitting on the books all year for work that keeps it busy a few weeks of the year. Renting gets you the same card for just those weeks.`,
    problem:
      "V-Ray GPU renders outlast your working day on a card that was never meant for production rendering.",
    why: [
      "V-Ray GPU rendering on an RTX card with production-grade VRAM.",
      "Works with whichever host you use: 3ds Max, SketchUp, Rhino or Revit.",
      "Chaos Vantage in the same session for real-time look development.",
      "Your own machine stays free while the render runs.",
    ],
    licence: LICENCE_BYOL + " V-Ray signs in with your Chaos account or your own licence server.",
    faqs: [
      {
        q: "Can I run V-Ray GPU on a rented cloud workstation?",
        a: "Yes. Install V-Ray and its host application during the session and sign in with your Chaos licence. The workstation has an NVIDIA RTX GPU, which is what V-Ray GPU requires.",
      },
      {
        q: "Does Coreframe supply a V-Ray licence?",
        a: "No. V-Ray is licensed to you through your Chaos account or licence server, and that licence follows you onto the workstation.",
      },
      { q: "Is this the same as Chaos Cloud?", a: "No. Chaos Cloud is a render service you submit jobs to. Coreframe rents you an interactive workstation, so you set up and render in one place and can use any software you like on the same machine." },
    ],
    related: ["architectural-visualization", "3ds-max-cloud-workstation", "chaos-vantage-cloud-workstation", "sketchup-cloud-workstation", "rhino-cloud-workstation", "cinema-4d-cloud-workstation"],
  },

  {
    slug: "rhino-cloud-workstation",
    title: "Rhino Cloud Workstation: Rhino and Grasshopper on a rented GPU",
    metaTitle: "Rhino & Grasshopper Cloud Workstation",
    description:
      "Run Rhino with Grasshopper, V-Ray or Enscape on a rented RTX GPU workstation in India. Per-minute billing, your own Rhino licence.",
    intro:
      "Rhino models fine on modest hardware until the geometry gets heavy or you attach a renderer. A rented RTX workstation handles both, and you don't have to buy anything.",
    problem:
      "Heavy NURBS models and Grasshopper definitions bring your laptop to a halt, and the renderer needs a GPU you don't have.",
    why: [
      "Headroom for dense geometry and complex Grasshopper definitions.",
      "Attach V-Ray or Enscape in the same session for GPU rendering.",
      "Rent for one project instead of buying a machine you'll keep for years.",
    ],
    licence: LICENCE_BYOL + " Rhino uses your own licence key.",
    lastUpdated: "11 November 2026",
    /**
     * Grasshopper (owner, 19 Oct 2026, page 4 of "build pages 1-4"): a section
     * here, not a page of its own. This page is already "Rhino & Grasshopper
     * Cloud Workstation"; a separate Grasshopper page would have one fact of
     * its own (it ships with Rhino 8) and would compete with this one for the
     * same searches. Nothing claimed beyond what this page already says:
     * Rhino is bring-your-own-licence, and Grasshopper comes with it.
     */
    callouts: [
      {
        h2: "Grasshopper comes with Rhino 8.",
        body:
          "Grasshopper ships with Rhino 8, so there is nothing extra to license or buy from us: once Rhino is on the workstation under your own licence key, type Grasshopper at the command line and it opens, the same as at your desk. Coreframe supplies the machine, never the Rhino licence.",
      },
    ],
    sections: [
      {
        h2: "Running Grasshopper definitions on the workstation.",
        body: [
          `Grasshopper solves a definition on the CPU, so a heavy one works with the workstation's CPU and RAM. The GPU draws the Rhino viewport and runs the renderer you attach, such as V-Ray or Enscape, in the same session.`,
          "Keep your .gh definitions and the files they read in your project folder on persistent storage, so they are there the next time you launch.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Grasshopper included?",
        a: "Grasshopper ships with Rhino 8, so it comes with your own Rhino licence: there is nothing extra to buy from us or to install separately. Coreframe supplies the workstation, not the Rhino licence.",
      },
      {
        q: "Can I run Rhino and Grasshopper on a cloud workstation?",
        a: "Yes. It is a standard Windows desktop, and Rhino, Grasshopper and plugins run normally with your own licence. Each session starts from a clean machine, so software you install is removed when it ends, unless you choose a persistent workstation (available on selected GPUs), which keeps your own Windows disk between sessions."
      },
      { q: "Do my Rhino files persist between sessions?", a: RESET_ANSWER },
    ],
    related: ["vray-cloud-rendering", "chaos-vantage-cloud-workstation", "keyshot-cloud-workstation", "sketchup-cloud-workstation", "revit-cloud-workstation", "dwg-check"],
  },

  /**
   * Added 10 Oct 2026 for video editors, who are a real customer group with no
   * page: "after effects cloud render" and "premiere pro cloud editing" were
   * owned by render-farm blogs. Written to be honest about the two things that
   * decide whether this works for video -- getting footage onto the machine,
   * and judging colour through a compressed stream -- because a video editor
   * who discovers either in a paid session will not come back.
   * No render or export times anywhere: they depend on the project.
   */
  {
    slug: "after-effects-premiere-cloud-workstation",
    lastUpdated: "11 November 2026",
    title: "After Effects and Premiere Pro on a rented RTX workstation",
    metaTitle: "After Effects & Premiere Cloud Workstation",
    description:
      "Run Adobe After Effects and Premiere Pro on a Windows GPU workstation in India, billed per minute. Your own Adobe licence; files persist.",
    intro:
      `Coreframe rents a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU and workstation RAM, streamed to the laptop you already own and billed by the minute. After Effects and Premiere Pro run on it with your own Adobe account, so a heavy comp or an export runs there while your own machine stays free.`,
    problem:
      "After Effects previews crawl and Premiere exports tie up your laptop for the evening, and a machine that copes costs far more than the few weeks a year you really need it.",
    why: [
      "Both applications use the GPU for playback, effects and encoding, and a workstation-class RTX GPU has the VRAM for them to work in.",
      "Workstation RAM, which After Effects uses for RAM preview.",
      "Export and render on the rented machine while your own computer stays usable.",
      "Pay for the busy weeks only. Per-minute billing stops when you end the session.",
    ],
    // 21 Dec 2026 (owner; base image v9, 16 Dec): Adobe is installed on one-time
    // sessions and on own disks of 350 GB or more, not on a 200 GB own disk.
    licence:
      "Premiere Pro, After Effects and Media Encoder are installed on one-time sessions and on own disks of 350 GB or more (not on a 200 GB own disk). Sign in with your own Adobe account, so they run on your own subscription.",
    sections: [
      {
        h2: "Two things to check before you move a video project.",
        body: [
          "Footage has to reach the workstation first. Project files live on a persistent drive mapped into every session, and they get there over your own internet connection. That is easy for a motion-graphics project and slow for hundreds of gigabytes of camera originals, so work out how long your upload will take before you plan a deadline around it. Storage sizes are on the pricing page.",
          `You see the desktop through a compressed stream at up to ${NODE.stream}. It is fine for editing, timing and motion work. It is not a reference monitor, so judge final colour and fine grain on the exported file, which you download, not on the stream.`,
        ],
      },
      {
        h2: "Where it fits, and where it doesn't.",
        body: [
          "It fits motion graphics, short-form edits, After Effects comps that need more GPU or RAM than your laptop has, and exports you would rather not run on the machine you are working on.",
          "It is a single workstation that you drive yourself, not a render farm. If you need hundreds of After Effects frames spread across many machines at once, a render farm that supports After Effects is built for that. We would rather say so than sell you the wrong thing.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I run After Effects and Premiere Pro on a cloud PC in India?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, hosted in ${NODE.location}, and After Effects, Premiere Pro and Media Encoder run on it with your own Adobe account. You reach it through the Coreframe Cloud Connect app and it is billed per minute of streaming.`,
      },
      {
        q: "Does Coreframe provide an Adobe licence?",
        a: "No. Adobe licenses Creative Cloud to you, so you sign in with your own Adobe account. Coreframe supplies the machine, never the licence.",
      },
      {
        q: "How do I get my footage onto the workstation?",
        a: "Upload it to your persistent project drive, which is mapped into every session and stays between sessions. It travels over your own internet connection, so large camera originals take time. Plan the upload before the deadline, not during it.",
      },
      {
        q: "Can I colour grade over the stream?",
        a: `You can edit and grade, but the stream is compressed video at up to ${NODE.stream}, not a calibrated reference signal. Check final colour on the exported file after you download it.`,
      },
      { q: "What happens to my project files after a session?", a: RESET_ANSWER },
    ],
    related: ["video-animation-rendering", "cloud-workstation-vs-render-farm", "blender-cloud-workstation", "cinema-4d-cloud-workstation", "gpu-workstation-rental-india"],
  },

  {
    slug: "gpu-workstation-rental-india",
    title: "GPU Workstation Rental in India: per-minute RTX workstations",
    metaTitle: "Rent a GPU Workstation in India",
    absoluteTitle: "GPU on Rent in India, Workstations by the Minute | Coreframe",
    // 2 Dec 2026: the H1 carries the exact search "gpu on rent" (GSC: position 78, 22 for "rent gpu india").
    h1: "GPU on rent in India, billed by the minute",
    livePrice: "answer",
    lastUpdated: "28 December 2026",
    callouts: [
      {
        h2: "Running your own simulation software?",
        body: `Bring your own licence. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a ${GPU_CLASS} and workstation RAM, so you install your simulation package and run it the way you would on a machine under your desk.`,
      },
    ],
    description:
      usd
        // 12 Dec 2026: was "Billed in US dollars", which ChatGPT (crawling the
        // dollar build) showed to a reader in India asking where to rent in India.
        ? "GPU rental in India by the minute: a Windows RTX workstation for 3D rendering, CAD and simulation, streamed to your laptop. Hosted in India, files kept."
        : "GPU rental in India by the minute: a Windows RTX workstation for 3D rendering, CAD and simulation, streamed to your laptop. GST invoice, files kept.",
    intro:
      "Coreframe rents Windows GPU workstations, visualization workstations for rendering and design, by the minute from a Tier II data centre in India. You stream a real RTX desktop to the computer you already own and pay only for the minutes you use.",
    problem:
      usd
        ? `A workstation that would handle your rendering lands at about ${machineCost}, depreciates the day it arrives, and sits idle most of the week.`
        : `A workstation that would handle your rendering lands at about ${machineCost}, depreciates the day it arrives, and sits idle most of the week. An international cloud GPU bills in dollars and comes with the latency you'd expect from a server abroad.`,
    why: [
      usd
        ? "The machines are in India, so latency is low for users in and near India. Accounts billed outside India pay in US dollars, with no GST."
        : "The machines are in India, so latency is low for Indian users, and you pay in rupees with GST invoices.",
      "Per-minute billing starts when the stream does. Provisioning is free.",
      "Persistent NAS storage for project files between sessions.",
      "A full Windows desktop with Unreal Engine, D5 Render, Blender and Twinmotion already installed.",
      "No setup fee and no monthly minimum on pay-as-you-go.",
    ],
    licence:
      "Free software including Blender and Twinmotion is preinstalled. For commercial applications you bring your own licence: install them and sign in with your own subscription.",
    faqs: [
      {
        q: "Where can I rent a GPU workstation in India?",
        a: "Coreframe rents Windows RTX GPU workstations by the minute, hosted in India, for 3D rendering, CAD and simulation work. You stream the desktop to your own computer and pay only for streaming time.",
      },
      // The price question is appended by the page from the live rate card
      // ("How much does a Coreframe workstation cost?"), so no figure is typed here.
      {
        q: "Can I rent an RTX GPU in India by the hour?",
        a: `Yes. Every Coreframe workstation has one dedicated NVIDIA RTX GPU, running ${NODE.os} in ${NODE.location}; the GPUs on offer, with their VRAM, vCPU and RAM, are listed with their prices on the pricing page. You rent the whole machine, not a slice of the card, and billing is per minute of streaming rather than per whole hour.`,
      },
      {
        // "cloud gpu rental" and "cloud gpu india" (week report 16 Nov 2026,
        // new searches at about 28). No card names or prices typed here.
        q: "Is there cloud GPU rental in India?",
        a: "Yes. Cloud GPU rental means paying by the minute or hour for a GPU in a data centre instead of buying the card. Coreframe's cloud GPUs are hosted in a Tier II data centre in India, and each rental is a whole Windows desktop with one dedicated NVIDIA RTX GPU, streamed to your own computer. The cards on offer, with their VRAM and prices, are on the pricing page. If you need a Linux GPU server for AI training over SSH rather than a desktop, a GPU cloud built for AI fits that job better.",
      },
      {
        // 30 Nov 2026: "rent gpu" slid from 2 to 37 and many searches reaching
        // this page ask for AI cards (H200, MI300X, A30, T4). Say plainly who
        // this is for, so the page answers them instead of looking evasive.
        q: "Can I rent a GPU in India for 3D rendering instead of buying one?",
        a: "Yes. That is what Coreframe is for: you rent a whole Windows workstation with one dedicated NVIDIA RTX GPU, hosted in India, and stream it to the laptop you already own. Open D5 Render, Lumion, Enscape, Twinmotion, Blender or Unreal Engine on it, render, and stop paying when you end the session. Billing is per minute, with no monthly minimum.",
      },
      {
        // 12 Dec 2026 AEO check: "GPU on rent near Bangalore" answers listed only local hardware shops.
        q: "Is there a GPU on rent near Bangalore for 3D rendering?",
        a: "Yes, without collecting any hardware. Coreframe is a Bengaluru company, and you rent a whole Windows workstation with a dedicated NVIDIA RTX GPU, hosted in a Tier II data centre in India, streamed to the laptop you already own. Start it when you need it and stop paying when you end the session.",
      },
      {
        // 12 Dec 2026 AEO check: "cheapest way to rent an RTX 5080 by the hour" did not name us. No figure typed: the price is on the page from the rate card.
        q: "What is the cheapest way to rent an RTX 5080 by the hour?",
        a: "Rent it only for the minutes you use. On Coreframe the RTX 5080 comes as a whole Windows workstation with the card to yourself, billed per minute of streaming with no monthly minimum, so a short test costs a fraction of the hourly rate on the pricing page. If you need it most days, a pack of hours or a team plan lowers the hourly rate.",
      },
      {
        // 28 Dec 2026 (GSC 90 days): "a4000 gpu rental" (20 impressions, 12,
        // no clicks). The A4000 is not on the rate card today: say so.
        q: "Can I rent an RTX A4000 GPU?",
        a: "Not today. The A4000 is not among the cards Coreframe offers right now; the cards on offer, with their video memory and prices, are on the pricing page. Each comes as a whole Windows workstation with the card to yourself, billed per minute, with D5 Render, Twinmotion, Blender and Unreal Engine installed. If you picked the A4000 for its 16 GB of VRAM, compare by VRAM on the pricing page.",
      },
      {
        q: "Can I rent an H100, H200 or other AI training GPU here?",
        a: "No. Coreframe rents Windows desktop workstations with RTX graphics cards for design, rendering and simulation, not data-centre AI accelerators reached over SSH. For training large models on H100 or H200 cards, a GPU cloud built for AI is the right fit; for anything you'd do on a design workstation, this is.",
      },
      {
        // "visualization workstation" (week report 6 Nov 2026): 8 impressions at 25.
        q: "What is a visualization workstation, and can I rent one?",
        a: "A visualization workstation is a PC built for 3D rendering and design: a professional-class or high-end RTX GPU with plenty of video memory, a fast CPU and enough RAM for big scenes. Coreframe rents one as a cloud virtual workstation: a Windows desktop with an RTX GPU and D5 Render, Twinmotion and Blender installed, streamed to your laptop and billed per minute.",
      },
      {
        q: "Do I need to buy software licences too?",
        a: "Free software such as Blender and Twinmotion is preinstalled. For commercial applications you bring your own licence and sign in during the session, the same as you would on a new PC.",
      },
      {
        q: "Is my data safe on a rented workstation?",
        a: RESET_ANSWER,
      },
      usd
        ? {
            q: "Do I get an invoice?",
            a: "Yes. An invoice is issued automatically for every payment, in US dollars and with no GST (export of services). Business accounts can be billed monthly instead of prepaying.",
          }
        : {
            q: "Do I get a GST invoice?",
            a: "Yes. A GST invoice is issued automatically for every payment. Business accounts can add their GSTIN so it appears on the invoice, and can be billed monthly instead of prepaying.",
          },
    ],
    related: ["d5-render-vs-local-gpu", "coreframe-vs-irender", "cloud-workstation-vs-render-farm", "d5-render-cloud-workstation", "lumion-cloud-gpu", "blender-cloud-workstation"],
  },
  {
    // Added 18 Oct 2026 (SEO review, action 15). Unreal Engine is in the
    // standard image (owner confirmed 13 Oct 2026; lib/software-catalogue.ts).
    // No render-time or frame-rate claims: they depend on the project.
    slug: "unreal-engine-cloud-workstation",
    title: "Unreal Engine Cloud Workstation: preinstalled on a rented RTX GPU",
    metaTitle: "Unreal Engine Cloud Workstation, by the minute",
    // 22 Oct 2026: the suffix made the title 64 characters; 58 with the short brand.
    absoluteTitle: "Unreal Engine Cloud Workstation by the Minute | Coreframe",
    description:
      "Unreal Engine 5.8 with Quixel Bridge and MetaHuman Creator, preinstalled on a Windows GPU workstation in India and billed per minute. Sign in with your Epic account.",
    intro:
      `Unreal Engine 5.8 with Quixel Bridge and MetaHuman Creator is preinstalled on every Coreframe workstation. You sign in with your own Epic account, open your project from persistent storage and work on a ${GPU_CLASS}, billed by the minute.`,
    problem:
      "Unreal wants a strong GPU and a lot of VRAM, and the laptop you take to client meetings has neither.",
    why: [
      "Preinstalled: no multi-gigabyte engine download before you can start.",
      "Workstation-class VRAM for Nanite geometry, Lumen lighting and high-resolution textures.",
      "MetaHuman Creator is ready inside Unreal, with its Core Data installed: no extra download before you build a character.",
      "Datasmith imports from Revit and SketchUp, and Twinmotion is on the same machine.",
      "Project files stay on persistent NAS storage between sessions.",
      "Rent it for the weeks a project needs it and stop paying when it ships.",
    ],
    licence:
      "Unreal Engine is preinstalled. Sign in with your own Epic account; Epic's licence terms apply to your project exactly as they would on your own PC.",
    faqs: [
      {
        q: "Is Unreal Engine preinstalled on Coreframe?",
        a: "Yes. Unreal Engine 5.8 with Quixel Bridge is part of the standard image, so it is there when your session starts. Sign in with your own Epic account.",
      },
      {
        q: "Is MetaHuman Creator included?",
        a: "Yes. MetaHuman Creator and its Core Data are installed with Unreal Engine 5.8, so creating a MetaHuman Character opens the Creator without a separate download. Our MetaHuman Creator page explains how it works.",
      },
      {
        q: "Can I bring a Revit or SketchUp model into Unreal on the workstation?",
        a: "Yes, with Datasmith, as you would locally. Install Revit or SketchUp with your own licence in the same session if you need the source application too.",
      },
      {
        q: "How fast will my Unreal project run?",
        a: `We don't quote frame rates or render times, because they depend on your project and settings. The GPUs on offer, with their VRAM, vCPU and RAM, are on the pricing page. Open your heaviest level in a session and see.`,
      },
      { q: "Do my Unreal projects persist between sessions?", a: RESET_ANSWER },
    ],
    related: ["metahuman-creator-cloud-workstation", "video-animation-rendering", "twinmotion-cloud-workstation", "d5-render-cloud-workstation", "blender-cloud-workstation", "houdini-cloud-workstation"],
    lastUpdated: "26 December 2026",
  },
  {
    // Added 26 Dec 2026 (owner: promote MetaHuman). Base image v10 installs
    // Unreal Engine 5.8.4 through the Epic Games Launcher with the optional
    // "MetaHuman Creator Core Data" component, which a default Unreal install
    // leaves out (Epic: dev.epicgames.com/documentation/en-us/metahuman/
    // getting-started-with-metahuman-creator). Hardware figures are Epic's
    // (metahuman-hardware-requirements-in-unreal-engine, read 26 Dec 2026).
    // No render-time, frame-rate or "faster than" claims: none measured.
    slug: "metahuman-creator-cloud-workstation",
    title: "MetaHuman Creator on a cloud workstation: ready in Unreal, from any laptop or Mac",
    absoluteTitle: "MetaHuman Creator Cloud Workstation | Coreframe",
    h1: "Build MetaHumans from any laptop or Mac, with MetaHuman Creator already installed",
    description:
      "MetaHuman Creator with its Core Data, preinstalled in Unreal Engine 5.8 on a rented Windows GPU workstation. Open it from a laptop or Mac and pay per minute.",
    intro:
      `MetaHuman Creator, with the Core Data it needs, is installed in Unreal Engine 5.8 on every Coreframe workstation. Open Unreal, create a MetaHuman Character and the Creator opens: no extra download, no "Core Data is missing" warning. You work on a ${GPU_CLASS} in a data centre in India, streamed to the laptop or Mac you already own, and pay for the minutes you use.`,
    problem:
      "MetaHuman Creator wants a strong GPU, a lot of RAM and an extra engine download, and the laptop or MacBook you have is short on all three.",
    why: [
      "MetaHuman Creator Core Data is already installed. A default Unreal install leaves it out, and the Creator warns you until it is added.",
      "Every GPU we offer has more than the 8 GB of VRAM Epic recommends for MetaHuman Creator.",
      "Work from a Mac: the Connect app runs on Apple Silicon and opens the same Windows workstation.",
      "Quixel Bridge and Fab are in the same Unreal install for the rest of your scene.",
      "Characters and projects stay on your project drive between sessions, or on My disk with your whole Windows set-up.",
    ],
    licence:
      "MetaHuman Creator runs inside Unreal Engine, which is preinstalled. Sign in with your own Epic account; Epic's licence terms apply to your MetaHumans and your project exactly as they would on your own PC. We don't supply or resell Epic licences.",
    sections: [
      {
        h2: "Open MetaHuman Creator in three steps",
        body: [
          "1. Start a workstation from the Connect app on Windows or Mac, and open the Epic Games Launcher. Sign in with your own Epic account.",
          "2. Launch Unreal Engine 5.8 and open your project, or create a blank one. If the MetaHuman Creator plugin isn't enabled in that project yet, turn it on under Edit, Plugins.",
          "3. In the Content Browser, right-click and choose MetaHuman, then MetaHuman Character. Double-click it and the Creator opens with the Core Data already in place.",
        ],
      },
      {
        h2: "What Epic recommends, and what the workstation has",
        body: [
          "Epic's hardware page for MetaHuman Creator recommends at least 32 GB of RAM, at least 16 physical, high-performance CPU cores, and a GPU with 8 GB of VRAM. It adds that assembling characters with large textures, or in projects with Virtual Textures enabled, can use more than 32 GB.",
          `Our base workstation has an ${NODE.gpu} with ${NODE.vram}, ${NODE.ram} of RAM and an ${NODE.cpu} with 14 vCPU. The VRAM and RAM are above Epic's recommendation. The CPU has fewer cores than Epic's 16, so CPU-heavy steps take the time they take; we don't quote times for them because they depend on your character and settings.`,
          "Epic also notes that Macs with an M1 chip can't render hair strands in MetaHuman Creator. On the workstation the Creator runs on Windows, not on your Mac.",
        ],
      },
      {
        h2: "If you saw \"MetaHuman Creator Core Data is missing\"",
        body: [
          "That message means Unreal is installed without the optional Core Data component. On your own PC the fix is in the Epic Games Launcher: Library, the arrow next to your engine version, Options, tick MetaHuman Creator Core Data, then Apply. It is a large download, and it needs space on the engine's drive.",
          "On a Coreframe workstation it is already installed, so there is nothing to download before you start.",
        ],
      },
    ],
    callouts: [
      {
        h2: "Step-by-step fix for the Core Data error",
        body: "The full guide to the \"Core Data is missing\" warning, what causes it and how to install it on your own PC, or skip the download entirely.",
        link: { href: "/blog/metahuman-creator-core-data-missing", label: "Read the guide" },
      },
    ],
    faqs: [
      {
        q: "Is MetaHuman Creator preinstalled on Coreframe?",
        a: "Yes. MetaHuman Creator and its Core Data are installed with Unreal Engine 5.8 on every workstation. Sign in with your own Epic account, create a MetaHuman Character and the Creator opens without a separate download.",
      },
      {
        q: "Can I use MetaHuman Creator on a Mac?",
        a: "Yes, through the workstation. The Coreframe Cloud Connect app runs on Mac, including Apple Silicon, and opens a Windows workstation with an RTX card where MetaHuman Creator runs. Your Mac only shows the stream, so its own GPU and RAM don't limit the Creator.",
      },
      {
        q: "Why does MetaHuman Creator say the Core Data is missing?",
        a: "Because the optional MetaHuman Creator Core Data component wasn't installed with Unreal Engine. On your own PC, add it in the Epic Games Launcher under the engine version's Options. On a Coreframe workstation it's already installed.",
      },
      {
        q: "How much VRAM does MetaHuman Creator need?",
        a: "Epic recommends a GPU with 8 GB of VRAM, plus 32 GB of RAM and at least 16 physical CPU cores. Every GPU we offer has more than 8 GB of VRAM.",
      },
      {
        q: "Do I need my own Epic account?",
        a: "Yes. You sign in to the Epic Games Launcher with your own account, and Epic's licence terms apply to your characters and project exactly as on your own PC.",
      },
      {
        q: "Will my MetaHumans still be there next session?",
        a: "Save your Unreal project to your project drive (N:) and it is there every session. With My disk, your whole Windows disk, including Unreal's caches and your projects on C:, is kept between sessions.",
      },
    ],
    related: ["unreal-engine-cloud-workstation", "blender-cloud-workstation", "video-animation-rendering", "twinmotion-cloud-workstation"],
    lastUpdated: "26 December 2026",
  },

  /**
   * New pages, 11 Nov 2026 (owner approved the software landing pages): high-
   * intent applications the site had no page for. Every one is bring your own
   * licence: the session user installs software on a cloud workstation, and
   * the machine resets after the session unless the customer keeps a
   * persistent workstation (same wording as /virtual-workstation-vs-gpu-server).
   * Nothing here is claimed as preinstalled beyond D5 Render, Twinmotion,
   * Unreal Engine and Blender (golden image v5, owner 4 Nov 2026). No render
   * times or speed multiples: none are measured for these applications.
   * Corona has no page of its own on purpose: it is a CPU renderer and the
   * honest answer (3ds Max page) is that a GPU workstation will not speed it up.
   */
  {
    slug: "cinema-4d-cloud-workstation",
    title: "Cinema 4D Cloud Workstation: Redshift and Octane on a rented RTX GPU",
    metaTitle: "Cinema 4D Cloud Workstation, Redshift & Octane",
    absoluteTitle: "Cinema 4D Cloud Workstation, Redshift & Octane | Coreframe",
    lastUpdated: "11 November 2026",
    description:
      "Run Cinema 4D with Redshift or Octane on a rented Windows RTX workstation, billed per minute. Bring your Maxon or OTOY licence; files persist.",
    intro:
      `Cinema 4D models and animates on the CPU, but Redshift and Octane render on the graphics card, and that is where a laptop runs out. A Coreframe workstation is a full Windows desktop with a ${GPU_CLASS}, streamed to the computer you already own and billed by the minute.`,
    problem:
      "Redshift previews crawl on your laptop, a final sequence ties it up overnight, and the card that would fix it costs more than the few weeks a year you need it.",
    why: [
      "Redshift and Octane render on the GPU, which is what you are renting.",
      "Workstation VRAM for heavy textures, volumes and instanced scenes.",
      "Render on the rented machine while your own computer stays free.",
      "Pay for the busy weeks only; billing stops when you end the session.",
    ],
    licence: LICENCE_BYOL + " Cinema 4D and Redshift sign in with your Maxon account; Octane with your OTOY account.",
    faqs: [
      {
        q: "Can I run Cinema 4D on a cloud GPU workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, so Cinema 4D installs and runs as it does on a PC under your desk. You install it with your own Maxon account and stream the desktop through the Coreframe Cloud Connect app.`,
      },
      {
        q: "Does Redshift or Octane work on a Coreframe workstation?",
        a: "Yes. Both are GPU renderers built for NVIDIA cards, and every Coreframe workstation has a dedicated NVIDIA RTX GPU. Sign in to Redshift with your Maxon account and to Octane with your OTOY account.",
      },
      {
        q: "Does Coreframe provide a Cinema 4D licence?",
        a: "No. Maxon licences are issued to you, so you sign in with your own Maxon account. Coreframe supplies the machine, never the licence.",
      },
      {
        q: "Do I reinstall Cinema 4D every session?",
        a: "On hourly sessions, yes: each session starts from a clean machine and software you install is removed when it ends. A persistent workstation, available on selected GPUs, keeps your own Windows disk with Cinema 4D installed. Project files always stay on your project drive.",
      },
    ],
    related: ["blender-cloud-workstation", "after-effects-premiere-cloud-workstation", "houdini-cloud-workstation", "video-animation-rendering", "cloud-workstation-vs-render-farm"],
  },

  {
    slug: "houdini-cloud-workstation",
    title: "Houdini Cloud Workstation: Houdini and Karma on a rented RTX GPU",
    metaTitle: "Houdini Cloud Workstation, Karma XPU",
    absoluteTitle: "Houdini Cloud Workstation by the Minute | Coreframe",
    lastUpdated: "11 November 2026",
    description:
      "Run SideFX Houdini with Karma XPU or Redshift on a rented Windows RTX workstation, billed per minute. Your own SideFX licence; files persist.",
    intro:
      `Houdini on a rented Windows desktop with a ${GPU_CLASS} and workstation RAM. You bring your SideFX licence, open your .hip files from persistent storage and pay by the minute, so a heavy shot does not need a machine you own all year.`,
    problem:
      "A big simulation or a Karma render takes over the only machine you have, and a workstation that copes costs far more than the shots that need it.",
    why: [
      "Karma XPU and Redshift render on the GPU, with workstation-class VRAM.",
      "Workstation RAM for simulations and caches, listed with each card.",
      "Your own computer stays free while the shot runs on the rented one.",
      "Rent it for the shots that need it and stop paying when they are done.",
    ],
    licence: LICENCE_BYOL + " Houdini signs in with your SideFX account or your own licence server; Karma ships with Houdini.",
    sections: [
      {
        h2: "Where Houdini uses the GPU, and where it doesn't.",
        body: [
          "Most of Houdini's simulation work (FLIP, pyro, Vellum and RBD) runs on the CPU and needs system RAM for its caches. The GPU draws the viewport and runs Karma XPU, Redshift and the OpenCL parts of some solvers.",
          "So pick the card for your renderer's VRAM and check the workstation's vCPU and RAM, listed with each card, for your simulations. Write caches to your project drive so they are there next session.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I run Houdini on a cloud workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, and Houdini runs on it with your own SideFX licence. You reach it through the Coreframe Cloud Connect app and pay per minute.`,
      },
      {
        q: "Does Karma XPU work on a Coreframe workstation?",
        a: "Yes. Karma XPU uses the NVIDIA RTX GPU and the CPU together, and Karma comes with Houdini, so there is nothing extra to license.",
      },
      {
        q: "Will my Houdini simulations run faster?",
        a: "Only if your own machine is short of CPU cores or RAM. Most Houdini simulation runs on the CPU, so compare the vCPU and RAM listed with each card against what you have. We don't quote simulation times because they depend on the setup.",
      },
      {
        q: "Does Coreframe provide a Houdini licence?",
        a: "No. You sign in with your own SideFX account or point Houdini at your own licence server. Coreframe supplies the machine.",
      },
    ],
    related: ["cinema-4d-cloud-workstation", "blender-cloud-workstation", "unreal-engine-cloud-workstation", "video-animation-rendering", "cloud-workstation-vs-render-farm"],
  },

  {
    slug: "autocad-cloud-workstation",
    title: "AutoCAD Cloud Workstation: AutoCAD on a rented Windows PC",
    metaTitle: "AutoCAD Cloud Workstation by the minute",
    // 14 Dec 2026: new search "cloud workstation for autocad" (position 3.2 here).
    absoluteTitle: "Cloud Workstation for AutoCAD, by the Minute | Coreframe",
    lastUpdated: "14 December 2026",
    description:
      "Run Autodesk AutoCAD on a rented Windows GPU workstation, streamed to the laptop you own and billed per minute. Bring your Autodesk licence.",
    intro:
      `AutoCAD needs Windows and a capable machine, not necessarily one you own. A Coreframe workstation is a full Windows desktop with a ${GPU_CLASS}, streamed to the laptop you already have, billed by the minute. Install AutoCAD from your own Autodesk account and work as you would at your desk.`,
    problem:
      "You need AutoCAD today, on a laptop that is too slow for big drawings or not yours to install software on.",
    why: [
      "Full desktop AutoCAD with its add-ins, not a browser viewer.",
      "The same machine renders: Twinmotion and D5 Render are already installed.",
      "Drawings stay on your project drive between sessions.",
      "Pay by the minute for the weeks you need it.",
    ],
    licence: LICENCE_BYOL + " Install AutoCAD from your own Autodesk account at manage.autodesk.com, which is what ties the install to your seat.",
    faqs: [
      {
        q: "Can I run AutoCAD on a cloud workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}), so the Windows version of AutoCAD installs and runs as it does on a local PC. You install it from your own Autodesk account and reach the desktop through the Coreframe Cloud Connect app.`,
      },
      {
        q: "What is a good cloud workstation for AutoCAD?",
        a: "One that runs the full Windows version of AutoCAD with its add-ins, keeps your drawings between sessions and bills only the hours you use. A Coreframe workstation is a full Windows desktop with a dedicated RTX GPU, streamed to your laptop and billed per minute, and the same machine can render the model in Twinmotion or D5 Render, which are already installed.",
      },
      {
        q: "Can I run AutoCAD on a low-end laptop?",
        a: "Yes. AutoCAD runs on the workstation, and your laptop only shows the stream through the Coreframe Cloud Connect app for Windows or Mac, so a modest laptop with a steady connection is enough.",
      },
      {
        q: "Does Coreframe provide an AutoCAD licence?",
        a: "No. Autodesk licences are issued to a named user, so you sign in with your own. Coreframe supplies the machine, never the licence.",
      },
      {
        q: "Do I need a GPU for AutoCAD?",
        a: "Not much of one. AutoCAD runs mostly on the CPU, so the entry card on the price list is enough. A bigger GPU only matters if you render the model in Twinmotion or D5 on the same machine.",
      },
      {
        q: "Can I check a DWG without AutoCAD?",
        a: "Yes. Our free DWG checker reads dimensions from a drawing in the browser, with no AutoCAD seat and no sign-up.",
      },
    ],
    related: ["dwg-check", "revit-cloud-workstation", "archicad-cloud-workstation", "sketchup-cloud-workstation", "virtual-workstation-vs-gpu-server"],
  },

  {
    slug: "archicad-cloud-workstation",
    title: "Archicad Cloud Workstation: Archicad on a rented RTX GPU",
    metaTitle: "Archicad Cloud Workstation, by the minute",
    absoluteTitle: "Archicad Cloud Workstation by the Minute | Coreframe",
    lastUpdated: "11 November 2026",
    description:
      "Run Graphisoft Archicad on a rented Windows RTX workstation, billed per minute, with Twinmotion and D5 Render already installed. Bring your Archicad licence.",
    intro:
      `Archicad on a rented Windows desktop with a ${GPU_CLASS}, streamed to your own laptop and billed by the minute. Twinmotion and D5 Render are already on the machine, so the model and its visualisation sit in one session.`,
    problem:
      "The model is fine on your laptop until the 3D window gets heavy or you hand it to a renderer, and buying a workstation for the presentation weeks doesn't add up.",
    why: [
      "Twinmotion and D5 Render are preinstalled for the rendering side.",
      "A full Windows desktop, so Archicad add-ons install as at your desk.",
      "Model files stay on your project drive between sessions.",
      "Pay by the minute for the weeks a project needs it.",
    ],
    licence: LICENCE_BYOL + " Archicad needs your own Graphisoft licence; use one you can activate on a remote machine, because a USB protection key in your office does not reach it.",
    faqs: [
      {
        q: "Can I run Archicad on a cloud workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, and Archicad installs and runs on it with your own Graphisoft licence. You stream it through the Coreframe Cloud Connect app and pay per minute.`,
      },
      {
        q: "Which Archicad licence works on a remote workstation?",
        a: "One you can activate over the internet, such as a Graphisoft cloud licence signed in with your Graphisoft ID. A physical USB protection key plugged in at your office cannot reach a remote machine.",
      },
      {
        q: "Can I render an Archicad model in Twinmotion on the same machine?",
        a: "Yes. Twinmotion and D5 Render are preinstalled, so you can link or export from Archicad and render in the same session.",
      },
      {
        q: "Does Coreframe provide an Archicad licence?",
        a: "No. You bring your own Graphisoft licence. Coreframe supplies the machine.",
      },
    ],
    related: ["twinmotion-cloud-workstation", "d5-render-cloud-workstation", "enscape-cloud-gpu", "revit-cloud-workstation", "autocad-cloud-workstation", "architectural-visualization"],
  },

  {
    slug: "chaos-vantage-cloud-workstation",
    title: "Chaos Vantage Cloud Workstation: real-time ray tracing on a rented RTX GPU",
    metaTitle: "Chaos Vantage Cloud Workstation, RTX GPU",
    absoluteTitle: "Chaos Vantage on a Cloud GPU Workstation | Coreframe",
    lastUpdated: "11 November 2026",
    description:
      "Run Chaos Vantage on a rented Windows RTX workstation, billed per minute. Live link from 3ds Max, SketchUp, Rhino or Revit; bring your Chaos licence.",
    intro:
      `Chaos Vantage ray-traces the whole scene in real time on the graphics card, so VRAM decides what you can open. A Coreframe workstation gives you a ${GPU_CLASS} with workstation VRAM, streamed to your laptop and billed by the minute.`,
    problem:
      "Your archviz scene opens in Vantage on your laptop only after you strip it down, and the card that holds it whole costs more than the projects that need it.",
    why: [
      "Vantage needs a ray-tracing RTX GPU, and every card here has one.",
      "Workstation VRAM, so big scenes open without cutting textures.",
      "Live link from 3ds Max, SketchUp, Rhino or Revit on the same machine.",
      "Pay by the minute for the presentation weeks only.",
    ],
    licence: LICENCE_BYOL + " Vantage signs in with your Chaos account or your own licence server.",
    faqs: [
      {
        q: "Can I run Chaos Vantage on a cloud GPU?",
        a: `Yes, on an NVIDIA RTX card with a display driver, which every Coreframe workstation has. It is a full Windows desktop (${NODE.os}), so you install Vantage with your Chaos account and use it as you would locally, streamed through the Coreframe Cloud Connect app.`,
      },
      {
        q: "How much VRAM does Chaos Vantage need?",
        a: "The whole scene has to fit in VRAM: geometry, textures and lights. Many design laptops have 6 to 8 GB; every Coreframe card has more, and the larger cards on the price list hold more again. Open your scene in a session and watch the VRAM meter.",
      },
      {
        q: "Does the Vantage live link work on the workstation?",
        a: "Yes. Install the host (3ds Max, SketchUp, Rhino or Revit) with your own licence in the same session and the live link works as it does on your desk.",
      },
      {
        q: "Does Coreframe provide a Vantage licence?",
        a: "No. Vantage is licensed to you through your Chaos account or licence server. Coreframe supplies the machine.",
      },
    ],
    related: ["vray-cloud-rendering", "3ds-max-cloud-workstation", "sketchup-cloud-workstation", "rhino-cloud-workstation", "vram-for-architectural-rendering"],
  },

  {
    slug: "keyshot-cloud-workstation",
    title: "KeyShot Cloud Workstation: GPU rendering on a rented RTX card",
    metaTitle: "KeyShot Cloud Workstation, GPU rendering",
    absoluteTitle: "KeyShot Cloud GPU Workstation by the Minute | Coreframe",
    lastUpdated: "11 November 2026",
    description:
      "Run KeyShot in GPU mode on a rented Windows RTX workstation, billed per minute. Bring your KeyShot licence; product files persist between sessions.",
    intro:
      `KeyShot renders on the CPU or, in GPU mode, on an NVIDIA RTX card. A Coreframe workstation gives you a ${GPU_CLASS} on a full Windows desktop, streamed to your laptop and billed by the minute, so product shots and turntables do not tie up your own machine.`,
    problem:
      "A batch of product shots or a turntable animation ties up your laptop for hours, and a render workstation sits idle between launches.",
    why: [
      "KeyShot's GPU mode runs on the NVIDIA RTX card you rent.",
      "Workstation VRAM for big assemblies and high-resolution textures.",
      "Render on the rented machine while your own computer stays free.",
      "Pay for the launch weeks only.",
    ],
    licence: LICENCE_BYOL + " KeyShot activates with your own KeyShot licence.",
    faqs: [
      {
        q: "Can I run KeyShot on a cloud GPU workstation?",
        a: `Yes. A Coreframe workstation is a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, so KeyShot installs and runs in CPU or GPU mode. You activate your own KeyShot licence and stream the desktop through the Coreframe Cloud Connect app.`,
      },
      {
        q: "Does KeyShot GPU mode work on Coreframe?",
        a: "Yes. KeyShot's GPU mode needs an NVIDIA RTX card, and every Coreframe workstation has one. The scene has to fit in the card's VRAM, so pick a larger card for big assemblies.",
      },
      {
        q: "Does Coreframe provide a KeyShot licence?",
        a: "No. You bring your own KeyShot licence. Coreframe supplies the machine.",
      },
      {
        q: "Will my KeyShot files be there next time?",
        a: RESET_ANSWER,
      },
    ],
    related: ["rhino-cloud-workstation", "blender-cloud-workstation", "cinema-4d-cloud-workstation", "cloud-workstation-vs-render-farm"],
  },
  ];
}

export const SOFTWARE_PAGES: SoftwarePage[] = buildSoftwarePages("INR");
const SOFTWARE_PAGES_USD: SoftwarePage[] = buildSoftwarePages("USD");

export const SOFTWARE_PAGES_BY_SLUG: Record<string, SoftwarePage> = Object.fromEntries(
  SOFTWARE_PAGES.map((p) => [p.slug, p]),
);

const SOFTWARE_PAGES_BY_SLUG_USD: Record<string, SoftwarePage> = Object.fromEntries(
  SOFTWARE_PAGES_USD.map((p) => [p.slug, p]),
);

/** The page for `slug` in the visitor's display currency, or undefined. */
export function softwarePage(slug: string, cur: Currency): SoftwarePage | undefined {
  return (cur === "USD" ? SOFTWARE_PAGES_BY_SLUG_USD : SOFTWARE_PAGES_BY_SLUG)[slug];
}
